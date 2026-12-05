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

  const baseDossier = generateDossier(typedConfig, typedAnswers);

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      dossier: baseDossier,
      overrides: null,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const languageLabel = locale === 'en' ? 'English' : 'Dutch';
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
    `Write entirely in refined, dignified, editorial ${languageLabel} — calm, scholarly, and personal (never marketing fluff or generic clichés).`,
    'Explicitly weave the family’s origin place, craft or tradition, core values, and personal story into the symbolism paragraphs and motto philosophy.',
    'Return strict JSON with this exact shape:',
    '{',
    '  "symbolDeepMeanings": [{ "chargeId": string, "title": string, "subtitle": string, "paragraphs": [string, string] }],',
    '  "colorMeanings": [{ "tincture": string, "summary": string, "virtues": [string, string, string] }],',
    '  "mottoPhilosophy": { "intro": string, "pillars": [{ "title": string, "description": string }, { "title": string, "description": string }, { "title": string, "description": string }] }',
    '}',
    'Preserve the exact chargeId values and exact tincture values provided in the prompt.',
  ].join('\n');

  const userPrompt = JSON.stringify(
    {
      locale,
      familyName: baseDossier.familyName,
      foundedYear: baseDossier.foundedYear,
      originPlace: typedAnswers.originPlace?.trim() || undefined,
      craftOrTradition: typedAnswers.craftOrTradition?.trim() || undefined,
      values: typedAnswers.values ?? [],
      familyStory: typedAnswers.familyStory?.trim() || undefined,
      etymology: {
        literalMeaning: baseDossier.etymology.literalMeaning,
        originNote: baseDossier.etymology.originNote,
      },
      motto: {
        ribbon: baseDossier.mottoPhilosophy.displayOnRibbon,
        dutch: baseDossier.mottoPhilosophy.dutch,
        latin: baseDossier.mottoPhilosophy.latin,
      },
      symbolsToEnrich: symbolSpecs,
      colorsToEnrich: colorSpecs,
    },
    null,
    2
  );

  const cacheKey = `dossier:${locale}:${baseDossier.referenceId}:${(typedAnswers.originPlace ?? '').slice(0, 40)}:${(typedAnswers.craftOrTradition ?? '').slice(0, 40)}:${(typedAnswers.familyStory ?? '').slice(0, 60)}`;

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
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const raw = aiResult.data;

  // Safely merge enriched symbolDeepMeanings onto baseDossier entries
  const rawSymbols = Array.isArray(raw.symbolDeepMeanings)
    ? (raw.symbolDeepMeanings as Array<Record<string, unknown>>)
    : [];
  const enrichedSymbols: DossierSymbolDeepMeaning[] =
    baseDossier.symbolDeepMeanings.map((baseItem) => {
      const match = rawSymbols.find((s) => s?.chargeId === baseItem.chargeId);
      if (!match) return baseItem;
      const paragraphs = Array.isArray(match.paragraphs)
        ? match.paragraphs
            .filter((p): p is string => typeof p === 'string' && p.trim().length >= 20)
            .map((p) => p.trim().slice(0, 650))
            .slice(0, 3)
        : [];
      return {
        ...baseItem,
        title:
          typeof match.title === 'string' && match.title.trim().length >= 2
            ? match.title.trim().slice(0, 80)
            : baseItem.title,
        subtitle:
          typeof match.subtitle === 'string' && match.subtitle.trim().length >= 2
            ? match.subtitle.trim().slice(0, 120)
            : baseItem.subtitle,
        paragraphs: paragraphs.length > 0 ? paragraphs : baseItem.paragraphs,
      };
    });

  // Safely merge enriched colorMeanings onto baseDossier entries
  const rawColors = Array.isArray(raw.colorMeanings)
    ? (raw.colorMeanings as Array<Record<string, unknown>>)
    : [];
  const enrichedColors: DossierColorMeaning[] = baseDossier.colorMeanings.map(
    (baseItem) => {
      const match = rawColors.find((c) => c?.tincture === baseItem.tincture);
      if (!match) return baseItem;
      const virtuesRaw = Array.isArray(match.virtues)
        ? match.virtues
            .filter((v): v is string => typeof v === 'string' && v.trim().length >= 2)
            .map((v) => v.trim().slice(0, 140))
        : [];
      const virtues: [string, string, string] =
        virtuesRaw.length >= 3
          ? [virtuesRaw[0], virtuesRaw[1], virtuesRaw[2]]
          : baseItem.virtues;
      return {
        ...baseItem,
        summary:
          typeof match.summary === 'string' && match.summary.trim().length >= 20
            ? match.summary.trim().slice(0, 420)
            : baseItem.summary,
        virtues,
      };
    }
  );

  // Safely merge enriched mottoPhilosophy
  let enrichedMotto: DossierMottoPhilosophy = baseDossier.mottoPhilosophy;
  if (raw.mottoPhilosophy && typeof raw.mottoPhilosophy === 'object') {
    const mp = raw.mottoPhilosophy as Record<string, unknown>;
    const pillars = sanitizePillars(mp.pillars);
    enrichedMotto = {
      ...baseDossier.mottoPhilosophy,
      intro:
        typeof mp.intro === 'string' && mp.intro.trim().length >= 20
          ? mp.intro.trim().slice(0, 400)
          : baseDossier.mottoPhilosophy.intro,
      pillars:
        pillars.length === 3 ? pillars : baseDossier.mottoPhilosophy.pillars,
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
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
