import { NextResponse } from 'next/server';
import {
  DossierRequestSchema,
  isOpenRouterConfigured,
  requestOpenRouterJson,
  sanitizePillars,
} from '@/lib/ai';
import { generateDossier } from '@/lib/heraldry/story';
import type {
  CoatOfArmsConfig,
  DossierColorMeaning,
  DossierData,
  DossierMottoPhilosophy,
  DossierSymbolDeepMeaning,
  SurveyAnswers,
} from '@/types/heraldry';

interface RawAiDossierPayload {
  symbolDeepMeanings?: unknown;
  colorMeanings?: unknown;
  mottoPhilosophy?: unknown;
}

const DUTCH_LEAK_PATTERNS: RegExp[] = [
  /\b(vruchtbaarheid|wijsheid|edelmoedigheid|standvastigheid|dienstbaarheid|verbondenheid|bescheidenheid|zuiverheid|oprechtheid|betrouwbaarheid|volharding|daadkracht|levenskracht|toekomstgerichtheid|waarheidsliefde|vredelievendheid|eigenzinnigheid)\b/i,
  /\b(schildveld|schildhoofd|hoofdfiguur|herautstuk|wapenspreuk|steekhelm|dekkleden|helmteken|kleurregel|kleurenregel|drieberg|korenschoof|burchttoren|bladerkroon)\b/i,
  /\b(hoop|harmonie|trouw|moed|groei|vrijheid|integriteit|sinopel|azuur|zilver|goud|keel|sabel|purper)\b/i,
  /\b(van goud|van zilver|in sinopel|in azuur|in keel|geknopt van)\b/i,
];

function hasDutchLeakInEnglish(text: string): boolean {
  return DUTCH_LEAK_PATTERNS.some((pattern) => pattern.test(text));
}

function isSafeForLocale(text: string, locale: 'nl' | 'en'): boolean {
  if (locale !== 'en') return true;
  return !hasDutchLeakInEnglish(text);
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

  const parsed = DossierRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid dossier request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { config, answers, locale } = parsed.data;
  const typedConfig = config as CoatOfArmsConfig;
  const typedAnswers = answers as Partial<SurveyAnswers>;

  // Always build baseDossier in the requested locale so fallbacks & prompt specs match 100%
  const baseDossier = generateDossier(typedConfig, typedAnswers, { locale });

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      dossier: baseDossier,
      overrides: null,
      locale,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const languageLabel = locale === 'en' ? 'English' : 'Dutch';
  const forbiddenLanguage = locale === 'en' ? 'Dutch' : 'English';

  const symbolSpecs = baseDossier.symbolDeepMeanings.map((s) => ({
    chargeId: s.chargeId,
    title: s.title,
    subtitle: s.subtitle,
  }));
  const colorSpecs = baseDossier.colorMeanings.map((c) => ({
    tincture: c.tincture,
    name: c.name,
    role: c.role,
  }));

  const systemPrompt = [
    'You are the chief curator of a European Museum of Heraldry writing a bespoke family Armorial Dossier.',
    `STRICT LANGUAGE RULE: Write 100% in refined, dignified, editorial ${languageLabel} with ZERO ${forbiddenLanguage} words anywhere.`,
    `Every single string in your JSON — including symbolDeepMeanings[].title, symbolDeepMeanings[].subtitle, symbolDeepMeanings[].paragraphs, colorMeanings[].summary, ALL THREE bullet strings in colorMeanings[].virtues, mottoPhilosophy.intro, and ALL THREE mottoPhilosophy.pillars titles and descriptions — MUST be strictly in ${languageLabel}.`,
    locale === 'en'
      ? 'NEVER output Dutch virtue or heraldry words (such as Vruchtbaarheid, Hoop, Harmonie, Wijsheid, Edelmoedigheid, Standvastigheid, Trouw, Moed, Groei, Schildveld, Sinopel, Azuur, Goud, Zilver) — use classical English heraldic terms (Vert, Or, Azure, Argent, Gules, Sable, Purpure) and natural English prose.'
      : 'Gebruik uitsluitend natuurlijk, verzorgd Nederlands en klassieke Nederlandse heraldische termen (Sinopel, Azuur, Goud, Zilver, Keel, Sabel, Purper) zonder Engelse woorden.',
    'Explicitly weave the family’s origin place, craft or tradition, core values, and personal story into the symbolism paragraphs and motto philosophy.',
    'Return strict JSON with this exact shape:',
    '{',
    '  "symbolDeepMeanings": [{ "chargeId": string, "title": string, "subtitle": string, "paragraphs": [string, string] }],',
    '  "colorMeanings": [{ "tincture": string, "summary": string, "virtues": [string, string, string] }],',
    '  "mottoPhilosophy": { "intro": string, "pillars": [{ "title": string, "description": string }, { "title": string, "description": string }, { "title": string, "description": string }] }',
    '}',
    'Preserve the exact chargeId keys and exact tincture keys provided in the prompt (only those enum IDs stay unchanged; all human-facing text must be in ' +
      languageLabel +
      ').',
  ].join('\n');

  const userPrompt = JSON.stringify(
    {
      locale,
      outputLanguage: languageLabel,
      familyName: baseDossier.familyName,
      foundedYear: baseDossier.foundedYear,
      originPlace: typedAnswers.originPlace?.trim() || undefined,
      craftOrTradition: typedAnswers.craftOrTradition?.trim() || undefined,
      values: typedAnswers.values ?? [],
      customValues: typedAnswers.customValues ?? [],
      familyStory: typedAnswers.familyStory?.trim() || undefined,
      etymology: {
        literalMeaning: baseDossier.etymology.literalMeaning,
        originNote: baseDossier.etymology.originNote,
      },
      motto: {
        ribbon: baseDossier.mottoPhilosophy.displayOnRibbon,
        vernacular: baseDossier.mottoPhilosophy.dutch,
        latin: baseDossier.mottoPhilosophy.latin,
      },
      symbolsToEnrich: symbolSpecs,
      colorsToEnrich: colorSpecs,
    },
    null,
    2
  );

  const cacheKey = `dossier:v2:${locale}:${baseDossier.referenceId}:${(typedAnswers.originPlace ?? '').slice(0, 40)}:${(typedAnswers.craftOrTradition ?? '').slice(0, 40)}:${(typedAnswers.familyStory ?? '').slice(0, 60)}`;

  const aiResult = await requestOpenRouterJson<RawAiDossierPayload>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.55,
    maxTokens: 1800,
    cacheKey,
  });

  if (!aiResult.ok) {
    return NextResponse.json({
      dossier: baseDossier,
      overrides: null,
      locale,
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const raw = aiResult.data;

  // Safely merge enriched symbolDeepMeanings onto baseDossier entries with locale leak guard
  const rawSymbols = Array.isArray(raw.symbolDeepMeanings)
    ? (raw.symbolDeepMeanings as Array<Record<string, unknown>>)
    : [];
  const enrichedSymbols: DossierSymbolDeepMeaning[] =
    baseDossier.symbolDeepMeanings.map((baseItem) => {
      const match = rawSymbols.find((s) => s?.chargeId === baseItem.chargeId);
      if (!match) return baseItem;
      const paragraphs = Array.isArray(match.paragraphs)
        ? match.paragraphs
            .filter(
              (p): p is string =>
                typeof p === 'string' &&
                p.trim().length >= 20 &&
                isSafeForLocale(p, locale)
            )
            .map((p) => p.trim().slice(0, 650))
            .slice(0, 3)
        : [];
      const candidateTitle =
        typeof match.title === 'string' &&
        match.title.trim().length >= 2 &&
        isSafeForLocale(match.title, locale)
          ? match.title.trim().slice(0, 80)
          : baseItem.title;
      const candidateSubtitle =
        typeof match.subtitle === 'string' &&
        match.subtitle.trim().length >= 2 &&
        isSafeForLocale(match.subtitle, locale)
          ? match.subtitle.trim().slice(0, 120)
          : baseItem.subtitle;

      return {
        ...baseItem,
        title: candidateTitle,
        subtitle: candidateSubtitle,
        paragraphs: paragraphs.length > 0 ? paragraphs : baseItem.paragraphs,
      };
    });

  // Safely merge enriched colorMeanings onto baseDossier entries with locale leak guard
  const rawColors = Array.isArray(raw.colorMeanings)
    ? (raw.colorMeanings as Array<Record<string, unknown>>)
    : [];
  const enrichedColors: DossierColorMeaning[] = baseDossier.colorMeanings.map(
    (baseItem) => {
      const match = rawColors.find((c) => c?.tincture === baseItem.tincture);
      if (!match) return baseItem;
      const virtuesRaw = Array.isArray(match.virtues)
        ? match.virtues
            .filter(
              (v): v is string =>
                typeof v === 'string' &&
                v.trim().length >= 2 &&
                isSafeForLocale(v, locale)
            )
            .map((v) => v.trim().slice(0, 140))
        : [];
      const virtues: [string, string, string] =
        virtuesRaw.length >= 3
          ? [virtuesRaw[0], virtuesRaw[1], virtuesRaw[2]]
          : baseItem.virtues;
      const candidateSummary =
        typeof match.summary === 'string' &&
        match.summary.trim().length >= 20 &&
        isSafeForLocale(match.summary, locale)
          ? match.summary.trim().slice(0, 420)
          : baseItem.summary;

      return {
        ...baseItem,
        summary: candidateSummary,
        virtues,
      };
    }
  );

  // Safely merge enriched mottoPhilosophy with locale leak guard
  let enrichedMotto: DossierMottoPhilosophy = baseDossier.mottoPhilosophy;
  if (raw.mottoPhilosophy && typeof raw.mottoPhilosophy === 'object') {
    const mp = raw.mottoPhilosophy as Record<string, unknown>;
    const rawPillars = sanitizePillars(mp.pillars);
    const safePillars = rawPillars.filter(
      (p) => isSafeForLocale(p.title, locale) && isSafeForLocale(p.description, locale)
    );
    const candidateIntro =
      typeof mp.intro === 'string' &&
      mp.intro.trim().length >= 20 &&
      isSafeForLocale(mp.intro, locale)
        ? mp.intro.trim().slice(0, 400)
        : baseDossier.mottoPhilosophy.intro;

    enrichedMotto = {
      ...baseDossier.mottoPhilosophy,
      intro: candidateIntro,
      pillars:
        safePillars.length === 3
          ? safePillars
          : baseDossier.mottoPhilosophy.pillars,
    };
  }

  const overrides: Partial<DossierData> = {
    symbolDeepMeanings: enrichedSymbols,
    colorMeanings: enrichedColors,
    mottoPhilosophy: enrichedMotto,
  };

  const dossier: DossierData = {
    ...baseDossier,
    ...overrides,
  };

  return NextResponse.json({
    dossier,
    overrides,
    locale,
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
