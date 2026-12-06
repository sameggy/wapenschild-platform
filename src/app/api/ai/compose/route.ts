import { NextResponse } from 'next/server';
import { DEFAULT_SURVEY_ANSWERS } from '@/data/examples';
import {
  isOpenRouterConfigured,
  requestOpenRouterJson,
} from '@/lib/ai/openrouter';
import {
  CANONICAL_CHARGE_IDS,
  CANONICAL_CHARGE_LAYOUTS,
  CANONICAL_DIVISION_IDS,
  CANONICAL_ORDINARY_IDS,
  CANONICAL_SHIELD_SHAPES,
  CANONICAL_TINCTURE_IDS,
  ComposeRequestSchema,
  isValidChargeId,
  isValidChargeLayout,
  isValidDivisionId,
  isValidOrdinaryId,
  isValidOrnamentStyle,
  isValidShieldShape,
  isValidTinctureId,
} from '@/lib/ai/validation';
import { generateBlazon } from '@/lib/heraldry/blazon';
import { validateCoatOfArms } from '@/lib/heraldry/rules';
import {
  ensurePerfectProposalConfig,
  isMountainContext,
  synthesizeFromSurvey,
} from '@/lib/heraldry/synthesizer';
import type {
  ChargeId,
  ChargeLayout,
  CoatOfArmsConfig,
  CrestProposal,
  DivisionId,
  EtymologyAnalysis,
  OrdinaryId,
  OrnamentStyle,
  ShieldShape,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';

interface RawAiProposal {
  id?: unknown;
  title?: unknown;
  subtitle?: unknown;
  reasoning?: unknown;
  shieldShape?: unknown;
  division?: unknown;
  fieldColor?: unknown;
  secondaryFieldColor?: unknown;
  ordinary?: unknown;
  ordinaryColor?: unknown;
  mainCharge?: unknown;
  chargeColor?: unknown;
  chargeLayout?: unknown;
  chiefCharge?: unknown;
  chiefChargeColor?: unknown;
  chiefCenterCharge?: unknown;
  chiefCenterChargeColor?: unknown;
  ornaments?: unknown;
  crestCharge?: unknown;
}

interface RawAiComposePayload {
  proposals?: unknown;
}

const CANONICAL_PROPOSAL_SLOTS: Array<{
  id: 'voorstel' | 'klassiek' | 'herautstuk';
  style: CrestProposal['style'];
}> = [
  { id: 'voorstel', style: 'voorstel' },
  { id: 'klassiek', style: 'klassiek' },
  { id: 'herautstuk', style: 'herautstuk' },
];

function buildFullSurveyAnswers(
  partial: Record<string, unknown>
): SurveyAnswers {
  const raw = partial as Partial<SurveyAnswers>;
  const customValues = Array.isArray(raw.customValues)
    ? raw.customValues
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .map((v) => v.trim().slice(0, 60))
        .slice(0, 6)
    : undefined;

  return {
    ...DEFAULT_SURVEY_ANSWERS,
    ...raw,
    familyName: typeof raw.familyName === 'string' ? raw.familyName : '',
    originPlace: typeof raw.originPlace === 'string' ? raw.originPlace : '',
    craftOrTradition:
      typeof raw.craftOrTradition === 'string' ? raw.craftOrTradition : '',
    foundedYear: typeof raw.foundedYear === 'string' ? raw.foundedYear : '',
    values:
      Array.isArray(raw.values) && raw.values.length > 0
        ? raw.values.slice(0, 3)
        : [...DEFAULT_SURVEY_ANSWERS.values],
    customValues,
    familyStory: typeof raw.familyStory === 'string' ? raw.familyStory : '',
    motto: typeof raw.motto === 'string' ? raw.motto : '',
    mottoLatin: typeof raw.mottoLatin === 'string' ? raw.mottoLatin : '',
    useLatinOnRibbon: Boolean(raw.useLatinOnRibbon),
  };
}

function sanitizeCharge(
  raw: unknown,
  fallback: ChargeId,
  mountainAllowed: boolean
): ChargeId {
  if (isValidChargeId(raw)) {
    if (raw === 'triple-mount' && !mountainAllowed) {
      return fallback === 'triple-mount' ? 'oak' : fallback;
    }
    return raw;
  }
  return fallback === 'triple-mount' && !mountainAllowed ? 'oak' : fallback;
}

function sanitizeOptionalCharge(
  raw: unknown,
  fallback: ChargeId | undefined,
  mountainAllowed: boolean
): ChargeId | undefined {
  if (raw === undefined || raw === null || raw === '') return fallback;
  if (isValidChargeId(raw)) {
    if (raw === 'triple-mount' && !mountainAllowed) {
      return fallback && fallback !== 'triple-mount' ? fallback : undefined;
    }
    return raw;
  }
  return fallback && (mountainAllowed || fallback !== 'triple-mount')
    ? fallback
    : undefined;
}

function sanitizeAiProposal(
  raw: RawAiProposal,
  index: number,
  fallbackProposal: CrestProposal,
  mountainAllowed: boolean,
  locale: 'nl' | 'en'
): CrestProposal | null {
  if (!raw || typeof raw !== 'object') return null;

  const slot = CANONICAL_PROPOSAL_SLOTS[index] ?? CANONICAL_PROPOSAL_SLOTS[0];
  const baseCfg = fallbackProposal.config;

  const shieldShape: ShieldShape = isValidShieldShape(raw.shieldShape)
    ? raw.shieldShape
    : baseCfg.shieldShape;

  const division: DivisionId = isValidDivisionId(raw.division)
    ? raw.division
    : baseCfg.division;

  const fieldColor: TinctureId = isValidTinctureId(raw.fieldColor)
    ? raw.fieldColor
    : baseCfg.fieldColor;

  const secondaryFieldColor: TinctureId | undefined =
    division !== 'plain'
      ? isValidTinctureId(raw.secondaryFieldColor)
        ? raw.secondaryFieldColor
        : baseCfg.secondaryFieldColor
      : undefined;

  const ordinary: OrdinaryId = isValidOrdinaryId(raw.ordinary)
    ? raw.ordinary
    : baseCfg.ordinary;

  const ordinaryColor: TinctureId | undefined =
    ordinary !== 'none'
      ? isValidTinctureId(raw.ordinaryColor)
        ? raw.ordinaryColor
        : baseCfg.ordinaryColor
      : undefined;

  const mainCharge = sanitizeCharge(
    raw.mainCharge,
    baseCfg.mainCharge,
    mountainAllowed
  );

  const chargeColor: TinctureId = isValidTinctureId(raw.chargeColor)
    ? raw.chargeColor
    : baseCfg.chargeColor;

  let chargeLayout: ChargeLayout = isValidChargeLayout(raw.chargeLayout)
    ? raw.chargeLayout
    : baseCfg.chargeLayout;

  // Guard against cloning chief-triad + triple-mount for non-mountain families
  if (!mountainAllowed && chargeLayout === 'chief-triad' && index === 0) {
    chargeLayout = ordinary !== 'none' ? 'in-chief-two' : 'single';
  }

  const needsChief =
    chargeLayout === 'in-chief-two' ||
    chargeLayout === 'chief-triad' ||
    (chargeLayout === 'with-ordinary' && ordinary === 'chief');

  const chiefCharge = needsChief
    ? sanitizeOptionalCharge(
        raw.chiefCharge,
        baseCfg.chiefCharge ?? (mainCharge === 'rose' ? 'star-8' : 'rose'),
        mountainAllowed
      )
    : undefined;

  const chiefChargeColor: TinctureId | undefined = needsChief
    ? isValidTinctureId(raw.chiefChargeColor)
      ? raw.chiefChargeColor
      : baseCfg.chiefChargeColor ?? chargeColor
    : undefined;

  const chiefCenterCharge =
    chargeLayout === 'chief-triad'
      ? sanitizeOptionalCharge(
          raw.chiefCenterCharge,
          baseCfg.chiefCenterCharge ?? 'star-8',
          mountainAllowed
        )
      : undefined;

  const chiefCenterChargeColor: TinctureId | undefined =
    chargeLayout === 'chief-triad'
      ? isValidTinctureId(raw.chiefCenterChargeColor)
        ? raw.chiefCenterChargeColor
        : baseCfg.chiefCenterChargeColor ?? chargeColor
      : undefined;

  const ornaments: OrnamentStyle = isValidOrnamentStyle(raw.ornaments)
    ? raw.ornaments
    : baseCfg.ornaments;

  const crestCharge = sanitizeCharge(
    raw.crestCharge,
    mainCharge,
    mountainAllowed
  );

  const candidate: CoatOfArmsConfig = {
    familyName: baseCfg.familyName,
    foundedYear: baseCfg.foundedYear,
    shieldShape,
    division,
    fieldColor,
    secondaryFieldColor,
    ordinary,
    ordinaryColor,
    mainCharge,
    chargeColor,
    chargeLayout,
    chiefCharge,
    chiefChargeColor,
    chiefCenterCharge,
    chiefCenterChargeColor,
    ornaments,
    crestCharge,
    motto: baseCfg.motto,
    mottoLatin: baseCfg.mottoLatin,
    useLatinMotto: baseCfg.useLatinMotto,
    mottoTranslation: baseCfg.mottoTranslation,
    showMotto: baseCfg.showMotto,
  };

  const perfectConfig = ensurePerfectProposalConfig(candidate);
  const validation = validateCoatOfArms(perfectConfig);
  if (!validation.isValid || validation.score < 100) {
    return null;
  }

  const title =
    typeof raw.title === 'string' && raw.title.trim().length >= 3
      ? raw.title.trim().slice(0, 72)
      : fallbackProposal.title;
  const subtitle =
    typeof raw.subtitle === 'string' && raw.subtitle.trim().length >= 5
      ? raw.subtitle.trim().slice(0, 140)
      : fallbackProposal.subtitle;
  const reasoning =
    typeof raw.reasoning === 'string' && raw.reasoning.trim().length >= 20
      ? raw.reasoning.trim().slice(0, 420)
      : fallbackProposal.reasoning;

  return {
    id: slot.id,
    style: slot.style,
    isPrimary: index === 0,
    title,
    subtitle,
    reasoning,
    config: perfectConfig,
    blazon: generateBlazon(perfectConfig, locale),
    cantingMatch: fallbackProposal.cantingMatch,
    etymology: fallbackProposal.etymology,
  };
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

  const parsed = ComposeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid compose request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { answers: rawAnswers, aiEtymology: rawEtymology, locale, seed } =
    parsed.data;
  const fullAnswers = buildFullSurveyAnswers(rawAnswers);
  const typedEtymology =
    rawEtymology &&
    typeof rawEtymology.literalMeaning === 'string' &&
    typeof rawEtymology.originNote === 'string' &&
    isValidChargeId(rawEtymology.suggestedCharge)
      ? ({
          surname: rawEtymology.surname ?? fullAnswers.familyName,
          normalized: rawEtymology.normalized ?? '',
          literalMeaning: rawEtymology.literalMeaning,
          originNote: rawEtymology.originNote,
          parts: rawEtymology.parts ?? [],
          suggestedCharge: rawEtymology.suggestedCharge,
          suggestedOrdinary:
            rawEtymology.suggestedOrdinary &&
            rawEtymology.suggestedOrdinary !== 'none'
              ? rawEtymology.suggestedOrdinary
              : undefined,
          suggestedTincture: rawEtymology.suggestedTincture,
          confidence: rawEtymology.confidence ?? 'root',
          locale: rawEtymology.locale,
        } satisfies EtymologyAnalysis)
      : null;

  const localSynthesis = synthesizeFromSurvey(fullAnswers, {
    aiEtymology: typedEtymology,
    locale,
  });

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      proposals: localSynthesis.proposals,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const familyName = fullAnswers.familyName.trim() || 'Family';
  const originPlace = fullAnswers.originPlace.trim();
  const craftOrTradition = fullAnswers.craftOrTradition.trim();
  const mountainAllowed = isMountainContext(
    familyName,
    originPlace,
    localSynthesis.etymology,
    fullAnswers
  );

  const languageLabel = locale === 'en' ? 'English' : 'Dutch';
  const allowedCharges = mountainAllowed
    ? CANONICAL_CHARGE_IDS
    : CANONICAL_CHARGE_IDS.filter((c) => c !== 'triple-mount');

  const systemPrompt = [
    'You are an authoritative European Heraldic Master (Vlaamse Heraldische Raad, CBG, College of Arms) designing 3 genuinely distinct, bespoke family coats of arms.',
    `Write all titles, subtitles, and reasoning strictly in refined, dignified ${languageLabel}.`,
    '',
    'CRITICAL ANTI-CLONING RULES:',
    '- NEVER clone a default template of blue (azuur) + silver triple-mount + chief-triad + gold star-8!',
    mountainAllowed
      ? '- This family genuinely has mountain/hill heritage, so "triple-mount" is permitted if fitting.'
      : '- FORBIDDEN CHARGE: Do NOT use "triple-mount" anywhere (mainCharge, chiefCharge, chiefCenterCharge, or crestCharge). This family does NOT have mountain/hill origins.',
    '- Use authentic Flemish/Dutch/European heraldic variety across ALL 7 tinctures:',
    '  * sinopel (green) + goud/zilver for flat polders, West-Flanders/Westhoek/Lo-Reninge, agriculture, forests, nature',
    '  * keel (red) + goud/zilver for craft, builders, historic Flemish/Dutch cities, courage',
    '  * sabel (black) + goud/zilver for architecture, stone, earth, law, steadfast integrity',
    '  * azuur (blue) + zilver/goud for coast, rivers, maritime trade, scholarship, medicine',
    '  * purper (purple) + goud/zilver for arts, music, literature, diplomacy, dignity',
    '- Encourage structural diversity across the 3 proposals:',
    '  * Proposal 1 (id: "voorstel"): Flagship bespoke design rooted in their surname meaning, place/region, craft, and values.',
    '  * Proposal 2 (id: "klassiek"): Visually distinct classical or divided-field alternative (use a DIFFERENT fieldColor OR a division like per-fess/per-pale/quarterly/per-chevron, and a DIFFERENT layout).',
    '  * Proposal 3 (id: "herautstuk"): Distinct architectural ordinary alternative (use an ordinary like fess-wavy for polders/rivers/coast, chevron for builders/homesteads, chief for cities, pale/bend/cross — DIFFERENT palette or ordinary from Proposal 1 & 2).',
    '- crestCharge MUST echo this family’s own mainCharge or secondary charge (NOT hardcoded "star-8").',
    '- Obey the Rule of Tincture (never metal on metal, never colour on colour), use AT MOST 3 tinctures per shield, and NEVER combine a divided field (division != "plain") with both an ordinary and a multi-charge layout.',
    '',
    'STRICT ALLOWED ENUMS:',
    `- shieldShape: ${CANONICAL_SHIELD_SHAPES.join(', ')} (vary across spanish, french, english)`,
    `- division: ${CANONICAL_DIVISION_IDS.join(', ')}`,
    `- fieldColor / secondaryFieldColor / ordinaryColor / chargeColor / chiefChargeColor / chiefCenterChargeColor: ${CANONICAL_TINCTURE_IDS.join(', ')}`,
    `- ordinary: ${CANONICAL_ORDINARY_IDS.join(', ')}`,
    `- mainCharge / chiefCharge / chiefCenterCharge / crestCharge: ${allowedCharges.join(', ')}`,
    `- chargeLayout: ${CANONICAL_CHARGE_LAYOUTS.join(', ')}`,
    '- ornaments: "full" (default) | "helmet" | "none"',
    '',
    'Return strict JSON:',
    '{ "proposals": [ { "id": "voorstel"|"klassiek"|"herautstuk", "title": string, "subtitle": string, "reasoning": string (2 concise sentences explaining WHY these exact tinctures, divisions/ordinaries, and charges fit THIS family), "shieldShape": ShieldShape, "division": DivisionId, "fieldColor": TinctureId, "secondaryFieldColor"?: TinctureId, "ordinary": OrdinaryId, "ordinaryColor"?: TinctureId, "mainCharge": ChargeId, "chargeColor": TinctureId, "chargeLayout": ChargeLayout, "chiefCharge"?: ChargeId, "chiefChargeColor"?: TinctureId, "chiefCenterCharge"?: ChargeId, "chiefCenterChargeColor"?: TinctureId, "ornaments": "full", "crestCharge": ChargeId } ] }',
  ].join('\n');

  const userPrompt = JSON.stringify(
    {
      locale,
      familyName,
      originPlace: originPlace || undefined,
      craftOrTradition: craftOrTradition || undefined,
      foundedYear: fullAnswers.foundedYear?.trim() || undefined,
      values: fullAnswers.values,
      customValues: fullAnswers.customValues?.length
        ? fullAnswers.customValues
        : undefined,
      familyStory: fullAnswers.familyStory?.trim() || undefined,
      etymology: {
        literalMeaning: localSynthesis.etymology.literalMeaning,
        originNote: localSynthesis.etymology.originNote,
        confidence: localSynthesis.etymology.confidence,
        suggestedCharge: localSynthesis.etymology.suggestedCharge,
      },
      seed,
    },
    null,
    2
  );

  const cacheKey =
    seed === undefined
      ? `compose:${locale}:${localSynthesis.etymology.normalized}:${originPlace.toLowerCase()}:${craftOrTradition.toLowerCase()}:${fullAnswers.values.join(',')}:${(fullAnswers.customValues ?? []).join(',').toLowerCase()}:${fullAnswers.familyStory.slice(0, 60).toLowerCase()}`
      : undefined;

  const aiResult = await requestOpenRouterJson<RawAiComposePayload>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: seed !== undefined ? 0.8 : 0.65,
    maxTokens: 2000,
    cacheKey,
  });

  if (!aiResult.ok) {
    return NextResponse.json({
      proposals: localSynthesis.proposals,
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const rawList = Array.isArray(aiResult.data?.proposals)
    ? (aiResult.data.proposals as RawAiProposal[])
    : [];

  const sanitized: CrestProposal[] = [];
  for (let i = 0; i < 3; i++) {
    const rawItem = rawList[i];
    const localFallback = localSynthesis.proposals[i];
    if (!rawItem || !localFallback) continue;
    const clean = sanitizeAiProposal(
      rawItem,
      i,
      localFallback,
      mountainAllowed,
      locale
    );
    if (clean) {
      sanitized.push(clean);
    }
  }

  if (sanitized.length === 0) {
    return NextResponse.json({
      proposals: localSynthesis.proposals,
      source: 'local' as const,
      fallbackReason: 'filtered_empty' as const,
    });
  }

  // Pad to 3 proposals using localSynthesis if OpenRouter returned fewer than 3 valid items
  const finalProposals: CrestProposal[] = CANONICAL_PROPOSAL_SLOTS.map(
    (slot, idx) => {
      const found = sanitized[idx];
      if (found) {
        return {
          ...found,
          id: slot.id,
          style: slot.style,
          isPrimary: idx === 0,
        };
      }
      return localSynthesis.proposals[idx];
    }
  );

  return NextResponse.json({
    proposals: finalProposals,
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
