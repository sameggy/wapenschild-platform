import { NextResponse } from 'next/server';
import {
  CLICHE_MOTTO_BLACKLIST,
  MottosRequestSchema,
  getOpenRouterCreativeModels,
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
import type { SurveyAnswers, ValueId } from '@/types/heraldry';

const VALUE_LABELS: Record<ValueId, { nl: string; en: string }> = {
  dienstbaarheid: { nl: 'Dienstbaarheid', en: 'Service' },
  standvastigheid: { nl: 'Standvastigheid', en: 'Steadfastness' },
  wijsheid: { nl: 'Wijsheid', en: 'Wisdom' },
  bescheidenheid: { nl: 'Bescheidenheid', en: 'Humility' },
  verbondenheid: { nl: 'Verbondenheid', en: 'Fellowship' },
  moed: { nl: 'Moed', en: 'Courage' },
  creativiteit: { nl: 'Creativiteit', en: 'Creativity' },
  vrijheid: { nl: 'Vrijheid', en: 'Freedom' },
  integriteit: { nl: 'Integriteit', en: 'Integrity' },
};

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

  const formattedValues = [
    ...(typedAnswers.values ?? []).map(
      (v) => VALUE_LABELS[v]?.[locale] ?? v
    ),
    ...(typedAnswers.customValues ?? [])
      .map((v) => v.trim())
      .filter(Boolean),
  ];

  const systemPrompt = [
    'You are an acclaimed European aphorist and poet-heraldist composing deeply personal, understated, literary family mottos.',
    `Compose exactly 3 completely original mottos whose primary voice is native, idiomatic ${languageLabel}. For each motto, write natural, idiomatic renderings in BOTH Dutch and English (never stiff word-for-word translations), an authentic Classical Latin motto (2 to 4 words, grammatically sound), a crisp 1-sentence rationale in ${languageLabel}, and 3 concise philosophical pillars in ${languageLabel}.`,
    '',
    'GOLD-STANDARD TONE BENCHMARK (match this quiet warmth, restraint, and timelessness — never copy verbatim):',
    '- "By lifting others, we rise" / "Door anderen op te tillen, stijgen wij" (Levando Alios Ascendimus)',
    '- "What we share endures" / "Wat we delen, blijft"',
    '- "Quiet strength, open hands" / "Stille kracht, open handen"',
    '- "True to our word" / "Trouw aan ons woord"',
    '- "Quiet in strength" / "Stil en standvastig"',
    '- "Further together" / "Samen verder"',
    '',
    'THREE STRICTLY DISTINCT REGISTERS (output in this exact order; NEVER write 3 variations of the same metaphor or reuse key nouns/verbs across mottos):',
    '1. Human & Philosophical (strictly 4–7 words): A timeless, dignified, warm life-stance rooted in the family values and story — elevated yet plainspoken, never casual slang or literal occupational puns.',
    '2. Laconic Signet-Ring Maxim (strictly 2–4 words): Ultra-crisp, dignified, lapidary — effortless to engrave on a gold signet ring or wax seal.',
    '3. Subtly Poetic (strictly 3–6 words): A light, restrained image of dawn, tide, horizon, timber, stillness, or enduring form — dignified and understated, never heavy-handed or repetitive.',
    '',
    'LANGUAGE CRAFT:',
    '- Dutch ("dutch") must read as authentic, musical Low Countries Dutch suitable for linen stationery or a signet ring — never stiff calques or odd prepositional translations (e.g., avoid awkward phrases like "ver in de lucht" or "ver in licht").',
    '- English ("english") must read as restrained, idiomatic European literary English — never casual filler ("make of things"), corporate slogans, or epic fantasy.',
    '- Latin ("latin") must be 2 to 4 words of impeccable, classical Latin (standard vocabulary, proper declensions and verb forms) matching the motto meaning cleanly.',
    '',
    'STRICT BANS (instant rejection if violated):',
    '- NEVER use literal occupational/trade clichés, workshop props, combat tropes, or cheesy fantasy prose. Banned words & tropes: forge, forged, forging, hammer, anvil, iron, steel, heat, flame, fire, sparks, sweat, grind, manual labor, bends, stubborn, blades, sword, shield, conquer, warrior, relentless, fearless, path of their own, blaze a trail, smeden, gesmeed, hamer, aambeeld, ijzer, staal, hitte, vuur, vonken, zweet, hard werken, buigen, koppig, zwaard, schild, veroveren, strijder, eigen pad.',
    '- Distill any surname meaning, craft, or trade into its quiet human virtue (patience, precision, imagination, clarity, endurance, stewardship) — never its physical tools or workshop heat.',
    `- NEVER use stock Latin or heraldic clichés: ${CLICHE_MOTTO_BLACKLIST.join(', ')}.`,
    '- NEVER repeat or closely paraphrase any motto in the excluded list.',
    '',
    'RATIONALE & PILLAR RULES:',
    `- Rationale: EXACTLY ONE crisp editorial sentence in ${languageLabel} (10 to 18 words max; strictly under 20 words). Direct, refined, zero AI fluff. NEVER begin with "Rooted in...", "Drawing from...", "Inspired by...", "This motto speaks to...", "Geworteld in...", "Geïnspireerd door...", or "Deze spreuk...".`,
    `- Pillars: 3 concise pillars in ${languageLabel}, each with a 1–3 word title and one clear sentence (10–20 words).`,
    '',
    'Return ONLY strict JSON matching:',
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
    formattedValues.length > 0
      ? `Core values: ${formattedValues.join(', ')}`
      : null,
    typedAnswers.familyStory?.trim()
      ? `Family story: ${typedAnswers.familyStory.trim()}`
      : null,
    excludeMottos.length > 0
      ? `EXCLUDED mottos (do NOT repeat or paraphrase any of these): ${excludeMottos.join(' | ')}`
      : null,
    seed !== undefined ? `Creative variation seed: ${seed}` : null,
  ].filter(Boolean);

  // Only cache initial deterministic requests (initial load seed 0 or omitted, and no exclusions)
  const isRefreshSeed = seed !== undefined && seed > 0;
  const shouldCache = !isRefreshSeed && excludeMottos.length === 0;
  const cacheKey = shouldCache
    ? `mottos:v2:${locale}:${familyName.toLowerCase()}:${(typedAnswers.originPlace ?? '').toLowerCase()}:${(typedAnswers.craftOrTradition ?? '').toLowerCase()}:${formattedValues.join(',').toLowerCase()}:${(typedAnswers.familyStory ?? '').slice(0, 80).toLowerCase()}`
    : undefined;

  const aiResult = await requestOpenRouterJson<RawAiMottosPayload>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userLines.join('\n') },
    ],
    models: getOpenRouterCreativeModels(),
    temperature: isRefreshSeed ? 0.85 : 0.7,
    maxTokens: 1600,
    timeoutMs: 26_000,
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
