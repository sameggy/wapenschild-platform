import { NextResponse } from 'next/server';
import {
  CLICHE_MOTTO_BLACKLIST,
  MottosRequestSchema,
  isClicheMotto,
  isOpenRouterConfigured,
  normalizeComparisonKey,
  requestOpenRouterJson,
  sanitizePillars,
} from '@/lib/ai';
import { analyzeSurnameEtymology } from '@/lib/heraldry/etymology';
import {
  synthesizePersonalMottos,
  type LocalizedMottoSuggestion,
} from '@/lib/heraldry/mottoSynthesizer';
import type { SurveyAnswers } from '@/types/heraldry';

interface RawAiMottoItem {
  id?: unknown;
  dutch?: unknown;
  english?: unknown;
  text?: unknown;
  latin?: unknown;
  rationale?: unknown;
  pillars?: unknown;
}

interface RawAiMottosPayload {
  mottos?: unknown;
}

function slugifyId(text: string, fallbackIndex: number): string {
  const slug = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `ai-motto-${fallbackIndex + 1}`;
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

  const parsed = MottosRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid mottos request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { answers, locale, excludeMottos, seed } = parsed.data;
  const typedAnswers = answers as Partial<SurveyAnswers>;

  const localMottos = synthesizePersonalMottos(typedAnswers, {
    count: 3,
    locale,
    excludeMottos,
    seed,
  });

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      mottos: localMottos,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const familyName = typedAnswers.familyName?.trim() || '';
  const etymology = familyName
    ? analyzeSurnameEtymology(familyName, locale)
    : null;
  const languageLabel = locale === 'en' ? 'English' : 'Dutch';

  const excludedNormalized = new Set(
    excludeMottos.map(normalizeComparisonKey).filter(Boolean)
  );

  const systemPrompt = [
    'You are a poet-heraldist crafting deeply personal, understated, literary European family mottos.',
    `Craft 3 completely original mottos whose primary voice is idiomatic ${languageLabel}, accompanied by both Dutch and English renderings plus an authentic classical Latin rendering, a concise rationale in ${languageLabel}, and a 3-pillar philosophical breakdown in ${languageLabel}.`,
    'STYLE RULES:',
    '- Quiet, timeless, human, poetic — never boastful, corporate, or cheesy.',
    '- 4 to 9 words per motto. Memorable on a heraldic ribbon or signet ring.',
    '- Weave subtle echoes of the family surname meaning, place of origin, craft/tradition, core values, and family story.',
    `- NEVER use clichés such as: ${CLICHE_MOTTO_BLACKLIST.slice(0, 10).join(', ')}.`,
    '- NEVER repeat or closely paraphrase any motto in the excluded list.',
    'Return strict JSON matching:',
    '{ "mottos": [{ "id": string, "dutch": string, "english": string, "latin": string, "rationale": string, "pillars": [{ "title": string, "description": string }, { "title": string, "description": string }, { "title": string, "description": string }] }] }',
  ].join('\n');

  const userLines = [
    `Locale: ${locale} (${languageLabel})`,
    `Family name: ${familyName || '(not provided)'}`,
    etymology
      ? `Surname linguistic meaning: "${etymology.literalMeaning}" (${etymology.originNote})`
      : null,
    typedAnswers.originPlace?.trim()
      ? `Origin place / region: ${typedAnswers.originPlace.trim()}`
      : null,
    typedAnswers.craftOrTradition?.trim()
      ? `Craft or family tradition: ${typedAnswers.craftOrTradition.trim()}`
      : null,
    typedAnswers.values && typedAnswers.values.length > 0
      ? `Core values: ${typedAnswers.values.join(', ')}`
      : null,
    typedAnswers.familyStory?.trim()
      ? `Family story: ${typedAnswers.familyStory.trim()}`
      : null,
    excludeMottos.length > 0
      ? `EXCLUDED mottos (do NOT repeat or paraphrase any of these): ${excludeMottos.join(' | ')}`
      : null,
    seed !== undefined ? `Creative variation seed: ${seed}` : null,
  ].filter(Boolean);

  // Only cache initial deterministic requests (no seed & no exclusions)
  const shouldCache = seed === undefined && excludeMottos.length === 0;
  const cacheKey = shouldCache
    ? `mottos:${locale}:${familyName.toLowerCase()}:${(typedAnswers.originPlace ?? '').toLowerCase()}:${(typedAnswers.craftOrTradition ?? '').toLowerCase()}:${(typedAnswers.values ?? []).join(',')}:${(typedAnswers.familyStory ?? '').slice(0, 80).toLowerCase()}`
    : undefined;

  const aiResult = await requestOpenRouterJson<RawAiMottosPayload>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userLines.join('\n') },
    ],
    temperature: seed !== undefined ? 0.85 : 0.7,
    maxTokens: 1300,
    cacheKey,
  });

  if (!aiResult.ok) {
    return NextResponse.json({
      mottos: localMottos,
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const rawList = Array.isArray(aiResult.data?.mottos)
    ? (aiResult.data.mottos as RawAiMottoItem[])
    : [];

  const accepted: LocalizedMottoSuggestion[] = [];
  const seenKeys = new Set<string>(excludedNormalized);

  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') continue;

    const rawDutch =
      typeof item.dutch === 'string' ? item.dutch.trim().slice(0, 120) : '';
    const rawEnglish =
      typeof item.english === 'string' ? item.english.trim().slice(0, 120) : '';
    const rawText =
      typeof item.text === 'string' ? item.text.trim().slice(0, 120) : '';
    const latin =
      typeof item.latin === 'string' ? item.latin.trim().slice(0, 120) : '';
    const rationale =
      typeof item.rationale === 'string'
        ? item.rationale.trim().slice(0, 320)
        : '';

    const primaryText =
      locale === 'en'
        ? rawEnglish || rawText || rawDutch
        : rawDutch || rawText || rawEnglish;
    const dutch = rawDutch || (locale === 'nl' ? primaryText : rawEnglish);
    const english = rawEnglish || (locale === 'en' ? primaryText : rawDutch);

    if (!primaryText || !latin || !rationale) continue;
    if (
      isClicheMotto(primaryText) ||
      isClicheMotto(latin) ||
      isClicheMotto(dutch) ||
      isClicheMotto(english)
    ) {
      continue;
    }

    const keys = [
      normalizeComparisonKey(primaryText),
      normalizeComparisonKey(dutch),
      normalizeComparisonKey(english),
      normalizeComparisonKey(latin),
    ].filter(Boolean);

    if (keys.some((k) => seenKeys.has(k))) continue;

    const pillars = sanitizePillars(item.pillars);
    if (pillars.length < 3) continue;

    keys.forEach((k) => seenKeys.add(k));
    accepted.push({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? slugifyId(item.id, i)
          : slugifyId(primaryText, i),
      dutch,
      english,
      text: primaryText,
      latin,
      rationale,
      pillars,
    });

    if (accepted.length === 3) break;
  }

  if (accepted.length === 0) {
    return NextResponse.json({
      mottos: localMottos,
      source: 'local' as const,
      fallbackReason: 'filtered_empty' as const,
    });
  }

  // Pad to 3 items from local engine if AI returned fewer than 3 unique valid items
  if (accepted.length < 3) {
    const padPool = synthesizePersonalMottos(typedAnswers, {
      count: 6,
      locale,
      excludeMottos: [
        ...excludeMottos,
        ...accepted.map((m) => m.dutch),
        ...accepted.map((m) => m.english),
      ],
      seed,
    });
    for (const candidate of padPool) {
      if (accepted.length >= 3) break;
      const k = normalizeComparisonKey(candidate.text);
      if (!seenKeys.has(k)) {
        seenKeys.add(k);
        accepted.push(candidate);
      }
    }
  }

  return NextResponse.json({
    mottos: accepted.slice(0, 3),
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
