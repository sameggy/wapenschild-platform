import { NextResponse } from 'next/server';
import {
  CANONICAL_CHARGE_IDS,
  CANONICAL_ORDINARY_IDS,
  CANONICAL_TINCTURE_IDS,
  EtymologyRequestSchema,
  isOpenRouterConfigured,
  isValidChargeId,
  isValidOrdinaryId,
  isValidTinctureId,
  requestOpenRouterJson,
  sanitizeMorphemes,
} from '@/lib/ai';
import { analyzeSurnameEtymology, normalizeSurname } from '@/lib/heraldry/etymology';
import type { EtymologyAnalysis } from '@/types/heraldry';

interface RawAiEtymology {
  literalMeaning?: unknown;
  originNote?: unknown;
  parts?: unknown;
  suggestedCharge?: unknown;
  suggestedOrdinary?: unknown;
  suggestedTincture?: unknown;
  confidence?: unknown;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = EtymologyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid etymology request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { familyName, locale, forceAi } = parsed.data;
  const localAnalysis = analyzeSurnameEtymology(familyName, locale);

  // Fast 0ms path for exact local Dutch/Flemish matches unless AI enrichment is explicitly forced
  if (localAnalysis.confidence === 'exact' && !forceAi && locale === 'nl') {
    return NextResponse.json({
      analysis: localAnalysis,
      source: 'local' as const,
    });
  }

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      analysis: localAnalysis,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const normalized = normalizeSurname(familyName);
  const languageLabel = locale === 'en' ? 'English' : 'Dutch';
  const systemPrompt = [
    'You are an authoritative European onomastician and classical heraldic scholar (specialising in Flemish, Dutch, and international surnames).',
    `Respond strictly in ${languageLabel} with valid JSON and no extra commentary.`,
    'Be historically honest: if a surname is a patronymic, toponymic, or uncertain root, state that accurately rather than inventing folklore.',
    `suggestedCharge MUST be exactly one of: ${CANONICAL_CHARGE_IDS.join(', ')}.`,
    `suggestedTincture MUST be exactly one of: ${CANONICAL_TINCTURE_IDS.join(', ')}.`,
    `suggestedOrdinary (optional) MUST be one of: ${CANONICAL_ORDINARY_IDS.join(', ')}.`,
    'JSON schema:',
    '{ "literalMeaning": string, "originNote": string (2 scholarly sentences, concise), "parts": [{ "morpheme": string, "meaning": string }], "suggestedCharge": ChargeId, "suggestedTincture": TinctureId, "suggestedOrdinary"?: OrdinaryId, "confidence": "exact" | "root" | "inferred" }',
  ].join('\n');

  const userPrompt = [
    `Surname: "${familyName}"`,
    `Target language: ${languageLabel} (${locale})`,
    `Local baseline hint (you may refine or replace if more historically accurate): "${localAnalysis.literalMeaning}" — ${localAnalysis.originNote}`,
  ].join('\n');

  const aiResult = await requestOpenRouterJson<RawAiEtymology>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.25,
    maxTokens: 550,
    cacheKey: forceAi ? undefined : `etymology:${locale}:${normalized}`,
  });

  if (!aiResult.ok) {
    return NextResponse.json({
      analysis: localAnalysis,
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const raw = aiResult.data;
  const literalMeaning =
    typeof raw.literalMeaning === 'string' && raw.literalMeaning.trim().length >= 2
      ? raw.literalMeaning.trim().slice(0, 120)
      : localAnalysis.literalMeaning;
  const originNote =
    typeof raw.originNote === 'string' && raw.originNote.trim().length >= 20
      ? raw.originNote.trim().slice(0, 520)
      : localAnalysis.originNote;
  const parts = sanitizeMorphemes(raw.parts);
  const suggestedCharge = isValidChargeId(raw.suggestedCharge)
    ? raw.suggestedCharge
    : localAnalysis.suggestedCharge;
  const suggestedTincture = isValidTinctureId(raw.suggestedTincture)
    ? raw.suggestedTincture
    : localAnalysis.suggestedTincture;
  const suggestedOrdinary = isValidOrdinaryId(raw.suggestedOrdinary)
    ? raw.suggestedOrdinary
    : localAnalysis.suggestedOrdinary;
  const confidence: EtymologyAnalysis['confidence'] =
    raw.confidence === 'exact' ||
    raw.confidence === 'root' ||
    raw.confidence === 'inferred'
      ? raw.confidence
      : localAnalysis.confidence;

  const analysis: EtymologyAnalysis = {
    surname: familyName.trim(),
    normalized,
    literalMeaning,
    originNote,
    parts: parts.length > 0 ? parts : localAnalysis.parts,
    suggestedCharge,
    suggestedOrdinary:
      suggestedOrdinary && suggestedOrdinary !== 'none'
        ? suggestedOrdinary
        : undefined,
    suggestedTincture,
    confidence,
    locale,
  };

  return NextResponse.json({
    analysis,
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
