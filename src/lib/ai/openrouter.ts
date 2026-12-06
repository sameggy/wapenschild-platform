const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_IMAGES_API_URL = 'https://openrouter.ai/api/v1/images/generations';
const DEFAULT_OPENROUTER_MODEL = 'google/gemini-3.5-flash-lite';
const FALLBACK_OPENROUTER_MODELS = [
  'google/gemini-3.5-flash-lite',
  'google/gemini-3.1-flash-lite',
  'google/gemini-2.5-flash-lite',
  'openai/gpt-4o-mini',
];
const DEFAULT_OPENROUTER_CREATIVE_MODEL = 'anthropic/claude-sonnet-4.6';
const FALLBACK_OPENROUTER_CREATIVE_MODELS = [
  'anthropic/claude-sonnet-4.6',
  'anthropic/claude-sonnet-4.5',
  'openai/gpt-4.1',
  'google/gemini-2.5-pro-preview',
];
const DEFAULT_OPENROUTER_IMAGE_MODEL = 'openai/gpt-image-2.6-flare';
const FALLBACK_OPENROUTER_IMAGE_MODELS = [
  'openai/gpt-image-2.6-sunburst',
  'openai/gpt-image-2',
  'google/gemini-3.1-flash-image',
  'google/gemini-3-pro-image',
];
const DEFAULT_SITE_URL = 'https://armorial.vercel.app';
const DEFAULT_TIMEOUT_MS = 14_000;
const DEFAULT_IMAGE_TIMEOUT_MS = 38_000;
const MAX_CACHE_ENTRIES = 200;
const MAX_IMAGE_CACHE_ENTRIES = 24;
const DEFAULT_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterJsonRequest {
  messages: OpenRouterMessage[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  cacheKey?: string;
  cacheTtlMs?: number;
  model?: string;
  models?: string[];
}

export type OpenRouterFailureReason =
  | 'unconfigured'
  | 'timeout'
  | 'http_error'
  | 'invalid_json'
  | 'network_error';

export type OpenRouterJsonResult<T> =
  | {
      ok: true;
      data: T;
      cached: boolean;
      model: string;
    }
  | {
      ok: false;
      reason: OpenRouterFailureReason;
      status?: number;
    };

interface CacheEntry {
  value: unknown;
  expiresAt: number;
  model: string;
}

const responseCache = new Map<string, CacheEntry>();
const imageCache = new Map<string, { imageUrl: string; model: string; expiresAt: number }>();

function getApiKey(): string {
  return (process.env.OPENROUTER_API_KEY ?? '').trim();
}

export function getOpenRouterModel(override?: string): string {
  const chosen = override?.trim() || process.env.OPENROUTER_MODEL?.trim();
  return chosen || DEFAULT_OPENROUTER_MODEL;
}

export function getOpenRouterModels(override?: string): string[] {
  const primary = getOpenRouterModel(override);
  const models = [primary];
  for (const fallback of FALLBACK_OPENROUTER_MODELS) {
    if (!models.includes(fallback)) {
      models.push(fallback);
    }
  }
  return models;
}

export function getOpenRouterCreativeModels(override?: string): string[] {
  const primary =
    override?.trim() ||
    process.env.OPENROUTER_CREATIVE_MODEL?.trim() ||
    DEFAULT_OPENROUTER_CREATIVE_MODEL;
  const models = [primary];
  for (const fallback of FALLBACK_OPENROUTER_CREATIVE_MODELS) {
    if (!models.includes(fallback)) {
      models.push(fallback);
    }
  }
  for (const generalFallback of getOpenRouterModels()) {
    if (!models.includes(generalFallback)) {
      models.push(generalFallback);
    }
  }
  return models;
}

export function getOpenRouterImageModels(): string[] {
  const primary =
    process.env.OPENROUTER_IMAGE_MODEL?.trim() || DEFAULT_OPENROUTER_IMAGE_MODEL;
  const models = [primary];
  for (const fallback of FALLBACK_OPENROUTER_IMAGE_MODELS) {
    if (!models.includes(fallback)) {
      models.push(fallback);
    }
  }
  return models;
}

/**
 * Returns true when OPENROUTER_API_KEY is configured on the server.
 * Never exposes or logs the key value.
 */
export function isOpenRouterConfigured(): boolean {
  return getApiKey().length > 0;
}

export function clearOpenRouterCache(): void {
  responseCache.clear();
  imageCache.clear();
}

export function getOpenRouterCacheSize(): number {
  return responseCache.size;
}

function getCached<T>(key: string): { value: T; model: string } | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  // Refresh LRU recency
  responseCache.delete(key);
  responseCache.set(key, entry);
  return { value: entry.value as T, model: entry.model };
}

function setCached(
  key: string,
  value: unknown,
  model: string,
  ttlMs: number
): void {
  const now = Date.now();
  // Prune expired entries first if near capacity
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    for (const [k, entry] of responseCache.entries()) {
      if (now > entry.expiresAt) {
        responseCache.delete(k);
      }
    }
  }
  // Evict oldest entries if still at capacity
  while (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey === undefined) break;
    responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    value,
    model,
    expiresAt: now + ttlMs,
  });
}

/**
 * Scans for the first balanced JSON object or array inside arbitrary text,
 * properly respecting string literals and backslash escapes.
 */
function findBalancedJsonSlice(text: string): string | null {
  const firstObj = text.indexOf('{');
  const firstArr = text.indexOf('[');
  let start = -1;
  if (firstObj !== -1 && firstArr !== -1) {
    start = Math.min(firstObj, firstArr);
  } else {
    start = firstObj !== -1 ? firstObj : firstArr;
  }
  if (start === -1) return null;

  const openChar = text[start];
  const closeChar = openChar === '{' ? '}' : ']';

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

/**
 * Robustly extracts and parses a JSON object/array from LLM text output,
 * handling plain JSON, markdown code fences (```json ... ```), and surrounding prose.
 */
export function extractJsonFromText<T = unknown>(raw: string): T | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;

  // 1. Direct parse
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Continue to fence / balanced extraction
  }

  // 2. Markdown code fence extraction (```json ... ``` or ``` ... ```)
  const fenceRegex = /```(?:json|JSON)?\s*([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(trimmed)) !== null) {
    const candidate = match[1]?.trim();
    if (!candidate) continue;
    try {
      return JSON.parse(candidate) as T;
    } catch {
      const sliced = findBalancedJsonSlice(candidate);
      if (sliced) {
        try {
          return JSON.parse(sliced) as T;
        } catch {
          // Try next fence
        }
      }
    }
  }

  // 3. Balanced outermost object/array slice from raw text
  const sliced = findBalancedJsonSlice(trimmed);
  if (sliced) {
    try {
      return JSON.parse(sliced) as T;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Calls OpenRouter's OpenAI-compatible Chat Completions endpoint using native fetch,
 * enforcing a strict AbortController timeout (14s default), in-memory TTL caching (max 200),
 * and safe JSON extraction without ever throwing or leaking credentials.
 */
export async function requestOpenRouterJson<T = unknown>(
  req: OpenRouterJsonRequest
): Promise<OpenRouterJsonResult<T>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return { ok: false, reason: 'unconfigured' };
  }

  const explicitModels = Array.isArray(req.models)
    ? Array.from(new Set(req.models.map((m) => m.trim()).filter(Boolean)))
    : [];
  const models =
    explicitModels.length > 0 ? explicitModels : getOpenRouterModels(req.model);

  if (req.cacheKey) {
    const cached = getCached<T>(req.cacheKey);
    if (cached) {
      return {
        ok: true,
        data: cached.value,
        cached: true,
        model: cached.model,
      };
    }
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  const effectiveMaxTokens = Math.max(req.maxTokens ?? 3000, 3000);
  const totalTimeoutMs = req.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const deadline = Date.now() + totalTimeoutMs;
  let lastFailure: Extract<OpenRouterJsonResult<T>, { ok: false }> = {
    ok: false,
    reason: 'http_error',
  };

  for (const model of models) {
    const remainingBeforeModel = deadline - Date.now();
    if (remainingBeforeModel <= 250) {
      return { ok: false, reason: 'timeout' };
    }

    const sendRequest = async (
      includeResponseFormat: boolean
    ): Promise<Response> => {
      const controller = new AbortController();
      const attemptTimeout = Math.max(deadline - Date.now(), 250);
      const timer = setTimeout(() => controller.abort(), attemptTimeout);

      const payloadBody: Record<string, unknown> = {
        model,
        messages: req.messages,
        temperature: req.temperature ?? 0.5,
        max_tokens: effectiveMaxTokens,
      };
      if (includeResponseFormat) {
        payloadBody.response_format = { type: 'json_object' };
      }

      try {
        return await fetch(OPENROUTER_API_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': siteUrl,
            'X-Title': 'Armorial',
          },
          body: JSON.stringify(payloadBody),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
    };

    try {
      let response = await sendRequest(true);

      // Some OpenRouter providers reject response_format: { type: 'json_object' } with HTTP 400
      if (!response.ok && response.status === 400 && deadline - Date.now() > 250) {
        response = await sendRequest(false);
      }

      if (!response.ok) {
        lastFailure = {
          ok: false,
          reason: 'http_error',
          status: response.status,
        };
        if (response.status === 401 || response.status === 403) {
          return lastFailure;
        }
        continue;
      }

      const payload = (await response.json().catch(() => null)) as {
        choices?: Array<{
          message?: {
            content?: string | Array<{ type?: string; text?: string }>;
          };
        }>;
      } | null;

      const rawContent = payload?.choices?.[0]?.message?.content;
      const textContent =
        typeof rawContent === 'string'
          ? rawContent
          : Array.isArray(rawContent)
            ? rawContent
                .map((part) => (typeof part?.text === 'string' ? part.text : ''))
                .join('\n')
            : '';

      const parsed = extractJsonFromText<T>(textContent);
      if (parsed === null || typeof parsed !== 'object') {
        lastFailure = { ok: false, reason: 'invalid_json' };
        continue;
      }

      if (req.cacheKey) {
        setCached(
          req.cacheKey,
          parsed,
          model,
          req.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS
        );
      }

      return {
        ok: true,
        data: parsed,
        cached: false,
        model,
      };
    } catch (err) {
      if (
        err instanceof Error &&
        (err.name === 'AbortError' || err.message.toLowerCase().includes('abort'))
      ) {
        return { ok: false, reason: 'timeout' };
      }
      return { ok: false, reason: 'network_error' };
    }
  }

  return lastFailure;
}

export interface OpenRouterImageResult {
  ok: boolean;
  imageUrl: string | null;
  model?: string;
  cached?: boolean;
  error?: string;
}

function isUsableImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

/**
 * Extracts a data URI or HTTPS image URL from OpenRouter chat completion responses
 * supporting `choices[0].message.images`, multimodal `content` arrays, and inline markdown/data URIs.
 */
export function extractImageUrlFromOpenRouterPayload(
  payload: unknown
): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as Record<string, unknown>;
  // 0. OpenAI Images API-style `data: [{ url | b64_json }]` shape (defensive)
  if (Array.isArray(root.data)) {
    for (const item of root.data) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (isUsableImageUrl(rec.url)) return rec.url.trim();
      if (typeof rec.b64_json === 'string' && rec.b64_json.length > 32) {
        return `data:image/png;base64,${rec.b64_json}`;
      }
    }
  }

  const choices = Array.isArray(root.choices) ? root.choices : [];
  const firstChoice = choices[0] as Record<string, unknown> | undefined;
  const message = firstChoice?.message as Record<string, unknown> | undefined;
  if (!message) return null;

  // 1. Standard OpenRouter image output: choices[0].message.images[]
  if (Array.isArray(message.images)) {
    for (const img of message.images) {
      if (isUsableImageUrl(img)) return img.trim();
      if (img && typeof img === 'object') {
        const rec = img as Record<string, unknown>;
        if (isUsableImageUrl(rec.url)) return rec.url.trim();
        if (rec.image_url && typeof rec.image_url === 'object') {
          const nested = (rec.image_url as Record<string, unknown>).url;
          if (isUsableImageUrl(nested)) return nested.trim();
        }
        if (isUsableImageUrl(rec.image_url)) return rec.image_url.trim();
        if (typeof rec.b64_json === 'string' && rec.b64_json.length > 32) {
          return `data:image/png;base64,${rec.b64_json}`;
        }
      }
    }
  }

  // 2. Multimodal content array parts
  if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (!part || typeof part !== 'object') continue;
      const rec = part as Record<string, unknown>;
      if (rec.image_url && typeof rec.image_url === 'object') {
        const nested = (rec.image_url as Record<string, unknown>).url;
        if (isUsableImageUrl(nested)) return nested.trim();
      }
      if (isUsableImageUrl(rec.image_url)) return rec.image_url.trim();
      if (isUsableImageUrl(rec.url)) return rec.url.trim();
      if (typeof rec.b64_json === 'string' && rec.b64_json.length > 32) {
        return `data:image/png;base64,${rec.b64_json}`;
      }
      if (rec.inline_data && typeof rec.inline_data === 'object') {
        const inline = rec.inline_data as Record<string, unknown>;
        if (typeof inline.data === 'string' && inline.data.length > 32) {
          const mime =
            typeof inline.mime_type === 'string' ? inline.mime_type : 'image/png';
          return `data:${mime};base64,${inline.data}`;
        }
      }
    }
  }

  // 3. Inline data URI inside text content
  if (typeof message.content === 'string') {
    const dataUriMatch = message.content.match(
      /data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+/
    );
    if (dataUriMatch) return dataUriMatch[0];
  }

  return null;
}

function usesDedicatedImagesEndpoint(model: string): boolean {
  return model.startsWith('openai/gpt-image-');
}

/**
 * Generates a heraldic illustration via OpenRouter, prioritizing OpenAI image models
 * (`openai/gpt-image-2.6-sunburst` via `/api/v1/images/generations`, with fallbacks
 * across `/api/v1/chat/completions` multimodal image models), optional reference image
 * input with graceful text-only fallback, and bounded in-memory caching.
 */
export async function requestOpenRouterImage(options: {
  prompt: string;
  referenceImageDataUrl?: string;
  cacheKey?: string;
  timeoutMs?: number;
}): Promise<OpenRouterImageResult> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      ok: false,
      imageUrl: null,
      error: 'OpenRouter API key is not configured.',
    };
  }

  if (options.cacheKey) {
    const cached = imageCache.get(options.cacheKey);
    if (cached) {
      if (Date.now() <= cached.expiresAt) {
        return {
          ok: true,
          imageUrl: cached.imageUrl,
          model: cached.model,
          cached: true,
        };
      }
      imageCache.delete(options.cacheKey);
    }
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  const models = getOpenRouterImageModels();
  const validReferenceImage =
    typeof options.referenceImageDataUrl === 'string' &&
    options.referenceImageDataUrl.trim().startsWith('data:image/')
      ? options.referenceImageDataUrl.trim()
      : undefined;
  let lastError = 'Image generation failed.';

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': siteUrl,
    'X-Title': 'Armorial',
  };

  const sendDedicatedImageAttempt = async (
    model: string,
    includeReference: boolean,
    signal: AbortSignal
  ): Promise<{ response: Response; payload: unknown }> => {
    const body: Record<string, unknown> = {
      model,
      prompt: options.prompt,
      size: '1024x1536',
    };
    if (includeReference && validReferenceImage) {
      body.image = validReferenceImage;
    }

    const response = await fetch(OPENROUTER_IMAGES_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal,
    });

    const payload = await response.json().catch(() => null);
    return { response, payload };
  };

  const sendChatImageAttempt = async (
    model: string,
    modalities: string[],
    includeReference: boolean,
    signal: AbortSignal
  ): Promise<{ response: Response; payload: unknown }> => {
    const userContent =
      includeReference && validReferenceImage
        ? [
            { type: 'text', text: options.prompt },
            { type: 'image_url', image_url: { url: validReferenceImage } },
          ]
        : options.prompt;

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        modalities,
        messages: [
          {
            role: 'user',
            content: userContent,
          },
        ],
      }),
      signal,
    });

    const payload = await response.json().catch(() => null);
    return { response, payload };
  };

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? DEFAULT_IMAGE_TIMEOUT_MS
    );

    try {
      let response: Response;
      let payload: unknown;

      if (usesDedicatedImagesEndpoint(model)) {
        ({ response, payload } = await sendDedicatedImageAttempt(
          model,
          Boolean(validReferenceImage),
          controller.signal
        ));

        // Gracefully retry text-only if the Images endpoint rejects inline reference image
        if (
          !response.ok &&
          validReferenceImage &&
          (response.status === 400 || response.status === 422)
        ) {
          ({ response, payload } = await sendDedicatedImageAttempt(
            model,
            false,
            controller.signal
          ));
        }
      } else {
        ({ response, payload } = await sendChatImageAttempt(
          model,
          ['image', 'text'],
          Boolean(validReferenceImage),
          controller.signal
        ));

        // If multimodal reference image input is rejected by provider, retry text-only on same model
        if (
          !response.ok &&
          validReferenceImage &&
          (response.status === 400 || response.status === 422)
        ) {
          ({ response, payload } = await sendChatImageAttempt(
            model,
            ['image', 'text'],
            false,
            controller.signal
          ));
        }
      }

      if (!response.ok) {
        const apiMessage =
          payload &&
          typeof payload === 'object' &&
          'error' in payload &&
          payload.error &&
          typeof payload.error === 'object' &&
          'message' in payload.error &&
          typeof payload.error.message === 'string'
            ? payload.error.message
            : `Image provider returned HTTP ${response.status}.`;
        lastError = apiMessage;
        continue;
      }

      const imageUrl = extractImageUrlFromOpenRouterPayload(payload);
      if (imageUrl) {
        if (options.cacheKey) {
          while (imageCache.size >= MAX_IMAGE_CACHE_ENTRIES) {
            const oldest = imageCache.keys().next().value;
            if (oldest === undefined) break;
            imageCache.delete(oldest);
          }
          imageCache.set(options.cacheKey, {
            imageUrl,
            model,
            expiresAt: Date.now() + DEFAULT_CACHE_TTL_MS,
          });
        }
        return {
          ok: true,
          imageUrl,
          model,
          cached: false,
        };
      }

      lastError = 'No image was returned by the model.';
    } catch (err) {
      if (
        err instanceof Error &&
        (err.name === 'AbortError' || err.message.toLowerCase().includes('abort'))
      ) {
        lastError = 'Illustration generation timed out.';
      } else {
        lastError = 'Network error while generating illustration.';
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    ok: false,
    imageUrl: null,
    error: lastError,
  };
}
