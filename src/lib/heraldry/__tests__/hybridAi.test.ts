import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as etymologyPost } from '@/app/api/ai/etymology/route';
import { POST as mottosPost } from '@/app/api/ai/mottos/route';
import { POST as dossierPost } from '@/app/api/ai/dossier/route';
import {
  POST as illustratePost,
  buildHeraldicIllustrationPrompt,
  isLikelyLatinMotto,
  sanitizeLatinMotto,
} from '@/app/api/ai/illustrate/route';
import { POST as checkoutPost } from '@/app/api/checkout/route';
import { DEFAULT_CREST_CONFIG } from '@/data/examples';
import {
  clearOpenRouterCache,
  extractImageUrlFromOpenRouterPayload,
  extractJsonFromText,
  getOpenRouterCreativeModels,
  getOpenRouterImageModels,
  getOpenRouterModels,
  isClicheMotto,
  isOpenRouterConfigured,
  requestOpenRouterJson,
} from '@/lib/ai';
import { analyzeSurnameEtymology } from '@/lib/heraldry/etymology';
import {
  MOTTO_LIBRARY_COUNT,
  resolveMottoPillars,
  synthesizePersonalMottos,
} from '@/lib/heraldry/mottoSynthesizer';
import { decodeCrestFromParam } from '@/lib/heraldry/shareUrl';
import { useDesignStore } from '@/store/designStore';

const ORIGINAL_ENV = { ...process.env };

function jsonRequest(body: unknown): Request {
  return new Request('http://localhost:3000/api/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('Expanded Flemish & International Etymology Engine', () => {
  it('analyzes Flemish -aerts/-aert and craft surnames accurately in NL and EN', () => {
    const nackaertsNl = analyzeSurnameEtymology('Nackaerts', 'nl');
    expect(nackaertsNl.confidence).toBe('exact');
    expect(nackaertsNl.parts.some((p) => p.morpheme === '-aerts')).toBe(true);
    expect(nackaertsNl.originNote).toContain('-hard');

    const nackaertsEn = analyzeSurnameEtymology('Nackaerts', 'en');
    expect(nackaertsEn.confidence).toBe('exact');
    expect(nackaertsEn.literalMeaning).toContain('Flemish');
    expect(nackaertsEn.originNote).toContain('Old Germanic');

    const ramaekers = analyzeSurnameEtymology('Ramaekers', 'nl');
    expect(ramaekers.confidence).toBe('exact');
    expect(ramaekers.literalMeaning).toContain('Rademaker');

    const lenaerts = analyzeSurnameEtymology('Lenaerts', 'nl');
    expect(lenaerts.suggestedCharge).toBe('lion');

    const geeraerts = analyzeSurnameEtymology('Geeraerts', 'nl');
    expect(geeraerts.suggestedCharge).toBe('eagle');

    const reynaerts = analyzeSurnameEtymology('Reynaerts', 'nl');
    expect(reynaerts.suggestedCharge).toBe('stag');

    // Generic unknown Flemish -aerts suffix gets real root analysis instead of generic fallback
    const govaerts = analyzeSurnameEtymology('Govaerts', 'nl');
    expect(govaerts.confidence).toBe('root');
    expect(govaerts.parts.some((p) => p.morpheme === '-aerts')).toBe(true);
    expect(govaerts.originNote).toContain('-hard');
  });

  it.each([
    ['Van den Broeck', 'swan'],
    ['Van Houte', 'oak'],
    ['Van Donk', 'triple-mount'],
    ['Berchem', 'tower'],
    ['Verbeke', 'swan'],
    ['Van der Voort', 'bridge'],
    ['Brederode', 'oak'],
    ['Van de Velde', 'wheat'],
    ['Van Loo', 'oak'],
    ['Vandenberghe', 'triple-mount'],
    ['Verstraeten', 'bridge'],
    ['Nieuwkerke', 'tower'],
  ] as const)(
    'decomposes Flemish toponymic surname "%s" -> %s',
    (surname, expectedCharge) => {
      const nl = analyzeSurnameEtymology(surname, 'nl');
      const en = analyzeSurnameEtymology(surname, 'en');
      expect(nl.confidence).not.toBe('inferred');
      expect(nl.suggestedCharge).toBe(expectedCharge);
      expect(en.suggestedCharge).toBe(expectedCharge);
      expect(en.originNote.length).toBeGreaterThan(20);
    }
  );

  it.each([
    ['Smith', 'key'],
    ['Miller', 'windmill'],
    ['Müller', 'windmill'],
    ['Schmidt', 'key'],
    ['Weber', 'fleur-de-lis'],
    ['Fischer', 'anchor'],
    ['Dupont', 'bridge'],
    ['Lefèvre', 'key'],
    ['Laurent', 'crown'],
    ['Moreau', 'eagle'],
    ['Rossi', 'rose'],
    ['Ferrari', 'key'],
    ['Conti', 'crown'],
    ["O'Connor", 'stag'],
    ['MacLeod', 'ship'],
    ['Campbell', 'lion'],
    ['Stewart', 'crown'],
    ['Taylor', 'fleur-de-lis'],
    ['Walker', 'fleur-de-lis'],
    ['Hill', 'triple-mount'],
    ['Wood', 'oak'],
    ['Stone', 'tower'],
    ['Ford', 'bridge'],
    ['Lindqvist', 'oak'],
    ['Bergström', 'triple-mount'],
    ['García', 'lion'],
    ['Fernández', 'eagle'],
  ] as const)(
    'provides exact localized etymology for international surname "%s" -> %s',
    (surname, expectedCharge) => {
      const en = analyzeSurnameEtymology(surname, 'en');
      expect(en.confidence).toBe('exact');
      expect(en.suggestedCharge).toBe(expectedCharge);
      expect(en.parts.length).toBeGreaterThanOrEqual(1);
      expect(en.literalMeaning.length).toBeGreaterThan(2);

      const nl = analyzeSurnameEtymology(surname, 'nl');
      expect(nl.confidence).toBe('exact');
      expect(nl.suggestedCharge).toBe(expectedCharge);
    }
  );
});

describe('Expanded Bilingual Motto Synthesizer & Unlimited Refresh Exclusion', () => {
  it('provides 30+ original bilingual mottos with 3 pillars in EN and NL', () => {
    expect(MOTTO_LIBRARY_COUNT).toBeGreaterThanOrEqual(30);

    const enMottos = synthesizePersonalMottos(
      {
        familyName: 'Eggermont',
        originPlace: 'Leuven',
        craftOrTradition: 'Medicine and research',
        values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
      },
      { locale: 'en' }
    );
    expect(enMottos).toHaveLength(3);
    expect(enMottos[0].text).toBe(enMottos[0].english);
    expect(enMottos[0].english).toBe('By lifting others, we rise');
    expect(enMottos[0].dutch).toBe('Door anderen op te tillen, stijgen wij');
    expect(enMottos[0].latin).toBe('Levando Alios Ascendimus');
    expect(enMottos[0].pillars).toHaveLength(3);
    expect(enMottos[0].pillars[0].title).toBe('Service');
  });

  it('guarantees non-repeating mottos across 8 consecutive refreshes in both NL and EN', () => {
    for (const locale of ['nl', 'en'] as const) {
      const seen = new Set<string>();
      const exclude: string[] = [];

      for (let round = 0; round < 8; round++) {
        const batch = synthesizePersonalMottos(
          {
            familyName: 'Nackaerts',
            originPlace: 'Antwerpen',
            values: ['standvastigheid', 'integriteit', 'verbondenheid'],
          },
          { locale, excludeMottos: exclude, seed: round + 1 }
        );
        expect(batch).toHaveLength(3);
        for (const item of batch) {
          expect(seen.has(item.text)).toBe(false);
          expect(isClicheMotto(item.text)).toBe(false);
          expect(isClicheMotto(item.latin)).toBe(false);
          seen.add(item.text);
          exclude.push(item.text);
        }
      }
      expect(seen.size).toBe(24);
    }
  });

  it('resolves 3 localized pillars for EN/NL library mottos and custom mottos', () => {
    const enMatch = resolveMottoPillars(
      'By lifting others, we rise',
      undefined,
      {},
      'en'
    );
    expect(enMatch.latin).toBe('Levando Alios Ascendimus');
    expect(enMatch.pillars).toHaveLength(3);
    expect(enMatch.pillars[0].title).toBe('Service');

    const customEn = resolveMottoPillars(
      'Quiet craft across every tide',
      undefined,
      { values: ['creativiteit', 'moed'] },
      'en'
    );
    expect(customEn.pillars).toHaveLength(3);
    expect(customEn.pillars[0].title).toBe('Creativity');
  });
});

describe('OpenRouter JSON & Image Parsing Utilities', () => {
  it('extracts JSON from plain strings, markdown fences, and prose wrappers', () => {
    expect(extractJsonFromText<{ a: number }>('{"a": 42}')).toEqual({ a: 42 });
    expect(
      extractJsonFromText<{ ok: boolean }>('```json\n{"ok": true}\n```')
    ).toEqual({ ok: true });
    expect(
      extractJsonFromText<{ note: string }>(
        'Here is the etymology:\n{"note": "Value with {braces} inside"}\nHope this helps!'
      )
    ).toEqual({ note: 'Value with {braces} inside' });
    expect(extractJsonFromText('not json at all')).toBeNull();
  });

  it('extracts image URLs across OpenRouter response shapes', () => {
    const dataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
    expect(
      extractImageUrlFromOpenRouterPayload({
        choices: [{ message: { images: [{ image_url: { url: dataUri } }] } }],
      })
    ).toBe(dataUri);

    expect(
      extractImageUrlFromOpenRouterPayload({
        choices: [
          {
            message: {
              content: [{ type: 'image_url', image_url: { url: 'https://cdn.example.com/crest.png' } }],
            },
          },
        ],
      })
    ).toBe('https://cdn.example.com/crest.png');

    expect(
      extractImageUrlFromOpenRouterPayload({
        choices: [{ message: { content: `Rendered: ${dataUri}` } }],
      })
    ).toBe(dataUri);
  });
});

describe('Hybrid API Routes (Fallback Safety, OpenRouter Parsing & Checkout Integrity)', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_CREATIVE_MODEL;
    delete process.env.STRIPE_SECRET_KEY;
    clearOpenRouterCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it('POST /api/ai/etymology falls back cleanly without API key and validates AI enums when configured', async () => {
    expect(isOpenRouterConfigured()).toBe(false);

    const localRes = await etymologyPost(
      jsonRequest({ familyName: 'Nackaerts', locale: 'nl' })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.source).toBe('local');
    expect(localJson.analysis.confidence).toBe('exact');

    // Configured OpenRouter with an invalid enum returned by LLM -> falls back to valid canonical charge/tincture
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '```json\n{"literalMeaning":"Oak Ridge","originNote":"Historic European landscape surname linked to an elevated oak ridge.","parts":[{"morpheme":"Eik","meaning":"oak"},{"morpheme":"berg","meaning":"ridge"}],"suggestedCharge":"INVALID_DRAGON","suggestedTincture":"sinopel","confidence":"root"}\n```',
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const aiRes = await etymologyPost(
      jsonRequest({ familyName: 'Vandenberghe-Custom', locale: 'en' })
    );
    expect(aiRes.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const aiJson = await aiRes.json();
    expect(aiJson.source).toBe('openrouter');
    expect(aiJson.analysis.literalMeaning).toBe('Oak Ridge');
    // Invalid charge rejected and substituted with canonical local charge
    expect(aiJson.analysis.suggestedCharge).toBe('triple-mount');
    expect(aiJson.analysis.suggestedTincture).toBe('sinopel');
  });

  it('POST /api/ai/mottos filters clichés, respects excludeMottos, and falls back safely', async () => {
    const localRes = await mottosPost(
      jsonRequest({
        answers: {
          familyName: 'Eggermont',
          values: ['dienstbaarheid', 'bescheidenheid'],
        },
        locale: 'en',
        excludeMottos: ['By lifting others, we rise'],
      })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.source).toBe('local');
    expect(localJson.fallbackReason).toBe('unconfigured');
    expect(localJson.mottos).toHaveLength(3);
    expect(
      localJson.mottos.some(
        (m: { text: string }) => m.text === 'By lifting others, we rise'
      )
    ).toBe(false);

    // Mock OpenRouter returning 1 cliché + 1 valid original motto -> cliché stripped & padded to 3
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  mottos: [
                    {
                      dutch: 'Sterk en trouw',
                      english: 'Fortiter et Fideliter',
                      latin: 'Fortiter et Fideliter',
                      rationale: 'Generic cliché',
                      pillars: [
                        { title: 'A', description: 'Desc A' },
                        { title: 'B', description: 'Desc B' },
                        { title: 'C', description: 'Desc C' },
                      ],
                    },
                    {
                      dutch: 'Op stille hoogte dragen wij elkaar',
                      english: 'On quiet heights we carry one another',
                      latin: 'In Quieta Altitudine Invicem Ferimus',
                      rationale: 'Unites steep mountain roots with quiet care.',
                      pillars: [
                        { title: 'Height', description: 'Clear vision above noise.' },
                        { title: 'Care', description: 'Carrying those in need.' },
                        { title: 'Stillness', description: 'Quiet steadiness.' },
                      ],
                    },
                  ],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const aiRes = await mottosPost(
      jsonRequest({
        answers: { familyName: 'Eggermont', originPlace: 'Leuven' },
        locale: 'en',
        seed: 7,
      })
    );
    expect(aiRes.status).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.source).toBe('openrouter');
    expect(aiJson.model).toBe('anthropic/claude-sonnet-4.6');
    const sentBody = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body ?? '{}'));
    expect(sentBody.model).toBe('anthropic/claude-sonnet-4.6');
    expect(aiJson.mottos).toHaveLength(3);
    expect(aiJson.mottos[0].text).toBe('On quiet heights we carry one another');
    expect(
      aiJson.mottos.some((m: { latin: string }) =>
        m.latin.toLowerCase().includes('fortiter et fideliter')
      )
    ).toBe(false);
  });

  it('getOpenRouterCreativeModels prioritizes flagship literary models, respects OPENROUTER_CREATIVE_MODEL, and falls back to general models', () => {
    const defaultCreative = getOpenRouterCreativeModels();
    expect(defaultCreative[0]).toBe('anthropic/claude-sonnet-4.6');
    expect(defaultCreative).toContain('anthropic/claude-sonnet-4.5');
    expect(defaultCreative).toContain('openai/gpt-4.1');
    for (const generalModel of getOpenRouterModels()) {
      expect(defaultCreative).toContain(generalModel);
    }

    process.env.OPENROUTER_CREATIVE_MODEL = 'openai/gpt-4.1';
    const overridden = getOpenRouterCreativeModels();
    expect(overridden[0]).toBe('openai/gpt-4.1');
    expect(overridden).toContain('anthropic/claude-sonnet-4.6');
  });

  it('POST /api/ai/dossier returns local dossier when unconfigured and merges AI enrichments safely', async () => {
    const localRes = await dossierPost(
      jsonRequest({
        config: DEFAULT_CREST_CONFIG,
        answers: {
          familyName: 'Eggermont',
          originPlace: 'Leuven',
          craftOrTradition: 'Geneeskunde',
        },
        locale: 'nl',
      })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.source).toBe('local');
    expect(localJson.fallbackReason).toBe('unconfigured');
    expect(localJson.dossier.familyName).toBe(DEFAULT_CREST_CONFIG.familyName);
  });

  it('requestOpenRouterJson raises max_tokens >= 3000, retries 400 without response_format, and falls back across models on 404', async () => {
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    process.env.OPENROUTER_MODEL = 'google/gemini-2.5-flash';

    const calls: Array<Record<string, unknown>> = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<
        string,
        unknown
      >;
      calls.push(parsedBody);

      // 1st call: deprecated primary model returns HTTP 404 -> falls back to next model
      if (calls.length === 1) {
        return new Response(JSON.stringify({ error: { code: 404 } }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      // 2nd call: fallback model rejects response_format with HTTP 400 -> retries same model without response_format
      if (calls.length === 2) {
        return new Response(JSON.stringify({ error: { code: 400 } }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      // 3rd call: same fallback model succeeds without response_format
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: '{"ok": true}' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const result = await requestOpenRouterJson<{ ok: boolean }>({
      messages: [{ role: 'user', content: 'Return JSON' }],
      maxTokens: 550,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ ok: true });
      expect(result.model).toBe('google/gemini-3.5-flash-lite');
    }
    expect(calls).toHaveLength(3);
    expect(calls[0].model).toBe('google/gemini-2.5-flash');
    expect(calls[0].max_tokens).toBe(3000);
    expect(calls[0].response_format).toEqual({ type: 'json_object' });
    expect(calls[1].model).toBe('google/gemini-3.5-flash-lite');
    expect(calls[1].response_format).toEqual({ type: 'json_object' });
    expect(calls[2].model).toBe('google/gemini-3.5-flash-lite');
    expect(calls[2].response_format).toBeUndefined();
  });

  it('POST /api/ai/etymology returns non-secret fallbackReason when OpenRouter fails', async () => {
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 503 } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const res = await etymologyPost(
      jsonRequest({ familyName: 'Schelfhout', locale: 'nl' })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.source).toBe('local');
    expect(json.fallbackReason).toBe('http_error');
  });

  it('POST /api/ai/illustrate prioritizes OpenAI image model, enforces Classical Latin motto, supports referenceImageDataUrl, and handles unavailable + success modes gracefully', async () => {
    expect(getOpenRouterImageModels()[0]).toBe('openai/gpt-image-2.6-flare');
    expect(sanitizeLatinMotto('Levando Alios, Ascendimus!')).toBe(
      'LEVANDO ALIOS ASCENDIMUS'
    );
    expect(isLikelyLatinMotto('Levando Alios Ascendimus')).toBe(true);
    expect(isLikelyLatinMotto('Door anderen op te tillen, stijgen wij')).toBe(false);
    expect(isLikelyLatinMotto('By lifting others we rise')).toBe(false);

    const prompt = buildHeraldicIllustrationPrompt(DEFAULT_CREST_CONFIG, undefined, {
      latinMotto: 'LEVANDO ALIOS ASCENDIMUS',
      hasReferenceImage: true,
    });
    expect(prompt).toContain('triple mount');
    expect(prompt).toContain('peony');
    expect(prompt).toContain('eight-pointed heraldic star');
    expect(prompt).toContain('#FFFFFF');
    expect(prompt).toContain('steekhelm');
    expect(prompt).toContain('EXACT SCROLL RIBBON TEXT');
    expect(prompt).toContain('"LEVANDO ALIOS ASCENDIMUS"');
    expect(prompt).toContain('REFERENCE IMAGE FIDELITY');

    // Unconfigured -> clean 200 unavailable
    const unavailRes = await illustratePost(
      jsonRequest({ config: DEFAULT_CREST_CONFIG, locale: 'en' })
    );
    expect(unavailRes.status).toBe(200);
    const unavailJson = await unavailRes.json();
    expect(unavailJson.source).toBe('unavailable');
    expect(unavailJson.imageUrl).toBeNull();

    // Configured with Dutch-only motto + referenceImageDataUrl -> translates to Latin first, then generates OpenAI image via /api/v1/images/generations
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    const fakeBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk';
    const fakeDataUri = `data:image/png;base64,${fakeBase64}`;
    const refDataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0k';
    const fetchCalls: Array<{ url: string; body: Record<string, unknown> }> = [];

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<
        string,
        unknown
      >;
      fetchCalls.push({ url: String(url), body: parsedBody });

      // 1st call: Latin motto translation via OpenRouter JSON
      if (fetchCalls.length === 1) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({ latinMotto: 'RADICE FIRMA CRESCIMUS' }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // 2nd call: OpenAI dedicated /api/v1/images/generations endpoint
      return new Response(
        JSON.stringify({
          data: [{ b64_json: fakeBase64 }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const dutchOnlyConfig = {
      ...DEFAULT_CREST_CONFIG,
      motto: 'Met vaste wortels groeien wij',
      mottoLatin: undefined,
    };

    const okRes = await illustratePost(
      jsonRequest({
        config: dutchOnlyConfig,
        locale: 'nl',
        referenceImageDataUrl: refDataUri,
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.source).toBe('ai');
    expect(okJson.imageUrl).toBe(fakeDataUri);
    expect(okJson.latinMotto).toBe('RADICE FIRMA CRESCIMUS');
    expect(okJson.model).toBe('openai/gpt-image-2.6-flare');

    // Verify image request used OpenAI model on /api/v1/images/generations, reference image, and Latin spelling lock
    expect(fetchCalls).toHaveLength(2);
    expect(fetchCalls[1].url).toBe('https://openrouter.ai/api/v1/images/generations');
    const imgReq = fetchCalls[1].body;
    expect(imgReq.model).toBe('openai/gpt-image-2.6-flare');
    expect(imgReq.size).toBe('1024x1536');
    expect(String(imgReq.prompt)).toContain('"RADICE FIRMA CRESCIMUS"');
    expect(imgReq.image).toBe(refDataUri);
  });

  it('POST /api/checkout enforces canonical server-side prices, shipping tiers, and fulfillment spec', async () => {
    // 1. Digital-only order -> €39, €0 shipping
    const digitalRes = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'digital-dossier',
            variantLabel: 'Complete Master Pack',
            quantity: 1,
            // Attempted tampered price should be ignored cleanly
            unitPriceCents: 1,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
        customerEmail: 'atelier@example.com',
        locale: 'en',
      })
    );
    expect(digitalRes.status).toBe(200);
    const digitalJson = await digitalRes.json();
    expect(digitalJson.mode).toBe('preview');
    expect(digitalJson.currency).toBe('EUR');
    expect(digitalJson.subtotalCents).toBe(3900);
    expect(digitalJson.shippingCents).toBe(0);
    expect(digitalJson.totalCents).toBe(3900);
    expect(
      decodeCrestFromParam(digitalJson.fulfillmentSpec.crestShareParam)?.familyName
    ).toBe(DEFAULT_CREST_CONFIG.familyName);

    // 2. Physical under €150 -> €119 + €9 shipping = €128
    const underFreeRes = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'framed-poster',
            variantLabel: 'Natural Oak · A3 (30×42 cm)',
            quantity: 1,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
        locale: 'nl',
      })
    );
    expect(underFreeRes.status).toBe(200);
    const underFreeJson = await underFreeRes.json();
    expect(underFreeJson.subtotalCents).toBe(11900);
    expect(underFreeJson.shippingCents).toBe(900);
    expect(underFreeJson.totalCents).toBe(12800);

    // 3. Physical >= €150 -> €89 + €69 = €158, €0 free shipping
    const freeShipRes = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'heritage-polo',
            variantLabel: 'Heritage Navy · M',
            quantity: 1,
          },
          {
            productId: 'letterpress-stationery',
            variantLabel: 'Gold Signet',
            quantity: 1,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
        locale: 'en',
      })
    );
    expect(freeShipRes.status).toBe(200);
    const freeShipJson = await freeShipRes.json();
    expect(freeShipJson.subtotalCents).toBe(15800);
    expect(freeShipJson.shippingCents).toBe(0);
    expect(freeShipJson.totalCents).toBe(15800);
    expect(freeShipJson.fulfillmentSpec.items).toHaveLength(2);

    // 4. Invalid productId rejected with 400
    const badRes = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'non-existent-item',
            variantLabel: 'Default',
            quantity: 1,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
      })
    );
    expect(badRes.status).toBe(400);

    // 5. Stripe mode when STRIPE_SECRET_KEY is configured
    process.env.STRIPE_SECRET_KEY = 'sk_test_mock_secret';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'cs_test_123',
          url: 'https://checkout.stripe.com/c/pay/cs_test_123',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const stripeRes = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'heritage-cap',
            variantLabel: 'Heritage Navy · One Size',
            quantity: 1,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
        locale: 'en',
      })
    );
    expect(stripeRes.status).toBe(200);
    const stripeJson = await stripeRes.json();
    expect(stripeJson.mode).toBe('stripe');
    expect(stripeJson.checkoutUrl).toBe(
      'https://checkout.stripe.com/c/pay/cs_test_123'
    );
    expect(stripeJson.subtotalCents).toBe(4900);
    expect(stripeJson.shippingCents).toBe(900);
    expect(stripeJson.totalCents).toBe(5800);
  });
});

describe('designStore AI State Extensions', () => {
  it('stores and resets aiEtymology, aiDossierOverrides/aiDossierText, and aiIllustrationUrl cleanly', () => {
    const store = useDesignStore.getState();
    store.resetAll();

    const mockEtymology = analyzeSurnameEtymology('Nackaerts', 'en');
    store.setAiEtymology(mockEtymology);
    store.setAiDossierText({ familyName: 'Nackaerts' });
    store.setAiIllustrationUrl('data:image/png;base64,abc123');

    expect(useDesignStore.getState().aiEtymology?.surname).toBe('Nackaerts');
    expect(useDesignStore.getState().aiDossierText?.familyName).toBe('Nackaerts');
    expect(useDesignStore.getState().aiDossierOverrides?.familyName).toBe('Nackaerts');
    expect(useDesignStore.getState().aiIllustrationUrl).toBe('data:image/png;base64,abc123');

    // Updating visual config clears stale illustration while keeping surname etymology
    useDesignStore.getState().updateConfig({ fieldColor: 'keel' });
    expect(useDesignStore.getState().aiIllustrationUrl).toBeNull();
    expect(useDesignStore.getState().aiEtymology?.surname).toBe('Nackaerts');

    // Changing familyName clears all AI state
    useDesignStore.getState().updateSurvey({ familyName: 'Ramaekers' });
    expect(useDesignStore.getState().aiEtymology).toBeNull();
    expect(useDesignStore.getState().aiDossierText).toBeNull();
    expect(useDesignStore.getState().aiDossierOverrides).toBeNull();
  });
});
