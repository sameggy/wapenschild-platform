import { CHARGES, getCharge } from '@/data/charges';
import {
  DIVISIONS,
  ORDINARIES,
  SHIELD_SHAPES,
  getHeritage,
  getOrdinary,
  getRegion,
  getValue,
} from '@/data/surveyOptions';
import {
  COLOURS,
  METALS,
  getPreferredContrastTincture,
  getSecondaryMetal,
  getTincture,
  isColour,
  isMetal,
} from '@/data/tinctures';
import type {
  CantingMatch,
  ChargeId,
  ChargeLayout,
  CoatOfArmsConfig,
  ContextAnalysis,
  CrestProposal,
  DivisionId,
  EtymologyAnalysis,
  OrdinaryId,
  ShieldShape,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';
import { generateBlazon } from './blazon';
import { detectCantingArms } from './canting';
import { analyzePersonalContext } from './contextAnalyzer';
import { analyzeSurnameEtymology } from './etymology';
import { synthesizePersonalMottos } from './mottoSynthesizer';
import { autoFixContrast } from './rules';

export interface SynthesisResult {
  primary: CoatOfArmsConfig;
  proposals: CrestProposal[];
  cantingMatch: CantingMatch | null;
  etymology: EtymologyAnalysis;
  context: ContextAnalysis;
}

const CHIEF_FLANKING_POOL: ChargeId[] = [
  'peony',
  'rose',
  'star-8',
  'fleur-de-lis',
  'wheat',
  'anchor',
  'key',
  'book',
  'swan',
];

const CHIEF_CENTER_POOL: ChargeId[] = [
  'star-8',
  'crown',
  'fleur-de-lis',
  'key',
  'book',
  'rose',
  'peony',
  'anchor',
];

const TRIAD_FRIENDLY_CHARGES: ChargeId[] = [
  'key',
  'rose',
  'peony',
  'fleur-de-lis',
  'star-8',
  'wheat',
  'crown',
  'anchor',
  'swan',
];

function resolvePalette(
  answers: SurveyAnswers,
  etymology: EtymologyAnalysis,
  context: ContextAnalysis
): {
  primaryColour: TinctureId;
  primaryMetal: TinctureId;
  accentMetal: TinctureId;
} {
  const valueTinctures = (answers.values ?? []).map((v) => getValue(v).tincture);
  const valueColours = valueTinctures.filter((t) => isColour(t));
  const valueMetals = valueTinctures.filter((t) => isMetal(t));

  // Colour priority: exact surname etymology colour (when aligned or user picked only metals/azuur),
  // otherwise user's first colour value, otherwise context/region colour, otherwise classic cobalt azuur.
  let primaryColour: TinctureId;
  if (
    etymology.confidence === 'exact' &&
    etymology.suggestedTincture &&
    isColour(etymology.suggestedTincture) &&
    (valueColours.length === 0 || valueColours.includes(etymology.suggestedTincture))
  ) {
    primaryColour = etymology.suggestedTincture;
  } else if (valueColours[0]) {
    primaryColour = valueColours[0];
  } else if (
    etymology.suggestedTincture &&
    isColour(etymology.suggestedTincture)
  ) {
    primaryColour = etymology.suggestedTincture;
  } else if (
    context.suggestedFieldColor &&
    isColour(context.suggestedFieldColor)
  ) {
    primaryColour = context.suggestedFieldColor;
  } else if (answers.region) {
    const regionTincture = getRegion(answers.region).defaultTincture;
    primaryColour = isColour(regionTincture) ? regionTincture : 'azuur';
  } else {
    primaryColour = 'azuur';
  }

  // Metal priority: user's first metal value (e.g. dienstbaarheid/bescheidenheid -> zilver),
  // or harmonious default for the field colour (azuur/sinopel -> zilver, keel/sabel/purper -> goud).
  const primaryMetal: TinctureId =
    valueMetals[0] ?? getPreferredContrastTincture(primaryColour);

  const accentMetal: TinctureId = getSecondaryMetal(primaryMetal);

  return { primaryColour, primaryMetal, accentMetal };
}

function pickUniqueCharge(
  candidates: ChargeId[],
  exclude: ChargeId[],
  allowedPool: ChargeId[],
  fallback: ChargeId
): ChargeId {
  for (const candidate of candidates) {
    if (!exclude.includes(candidate) && allowedPool.includes(candidate)) {
      return candidate;
    }
  }
  for (const item of allowedPool) {
    if (!exclude.includes(item)) {
      return item;
    }
  }
  return fallback;
}

/**
 * Deterministically synthesizes a deeply reasoned primary CoatOfArmsConfig
 * plus 2 clean alternative interpretations (Klassiek & Sober, Schild met Herautstuk).
 * Every proposal is guaranteed to pass `validateCoatOfArms` with score 100.
 */
export function synthesizeFromSurvey(answers: SurveyAnswers): SynthesisResult {
  const familyName = answers.familyName.trim() || 'Uw Familie';
  const foundedYear = answers.foundedYear?.trim() || undefined;

  const etymology = analyzeSurnameEtymology(familyName);
  const context = analyzePersonalContext(answers);
  const cantingMatch = detectCantingArms(familyName);

  const { primaryColour, primaryMetal, accentMetal } = resolvePalette(
    answers,
    etymology,
    context
  );

  // Value-driven charge preferences
  const valueCharges: ChargeId[] = [];
  for (const valId of answers.values ?? []) {
    for (const c of getValue(valId).suggestedCharges) {
      if (!valueCharges.includes(c)) valueCharges.push(c);
    }
  }

  // Optional legacy heritage/region fallback
  const legacyHeritageCharge = answers.heritages?.[0]
    ? getHeritage(answers.heritages[0]).suggestedCharges[0]
    : undefined;
  const legacyRegionCharge = answers.region
    ? getRegion(answers.region).suggestedCharge
    : undefined;

  // Main charge: explicit user override > exact/root surname etymology > context primary > value primary > fallback
  const mainCharge: ChargeId =
    answers.preferredCharge ??
    (etymology.confidence !== 'inferred'
      ? etymology.suggestedCharge
      : context.suggestedSupportingCharges[0] ??
        valueCharges[0] ??
        legacyHeritageCharge ??
        legacyRegionCharge ??
        'star-8');

  // Flanking chief charge: prioritize care/story/context charges (e.g. peony for medicine/zorg), then values
  const flankingCandidates: ChargeId[] = [
    ...context.suggestedSupportingCharges,
    ...valueCharges,
    ...(answers.values?.includes('dienstbaarheid') ||
    answers.values?.includes('bescheidenheid')
      ? (['peony', 'rose'] as ChargeId[])
      : []),
    'peony',
    'rose',
    'star-8',
  ];

  const chiefFlankingCharge = pickUniqueCharge(
    flankingCandidates,
    [mainCharge],
    CHIEF_FLANKING_POOL,
    'peony'
  );

  // Center chief charge: prioritize beacon/wisdom/secondary context (e.g. star-8), distinct from main & flanking
  const centerCandidates: ChargeId[] = [
    ...(context.signals.some((s) => s.domain === 'wetenschap') ||
    answers.values?.includes('wijsheid')
      ? (['star-8', 'book'] as ChargeId[])
      : []),
    ...context.suggestedSupportingCharges.filter((c) => c !== chiefFlankingCharge),
    ...valueCharges.filter((c) => c !== chiefFlankingCharge),
    'star-8',
    'crown',
    'fleur-de-lis',
  ];

  const chiefCenterCharge = pickUniqueCharge(
    centerCandidates,
    [mainCharge, chiefFlankingCharge],
    CHIEF_CENTER_POOL,
    'star-8'
  );

  // Motto resolution: default Dutch on ribbon unless user explicitly opted into Latin
  const suggestedMottos = synthesizePersonalMottos(answers, etymology, context);
  const topMotto = suggestedMottos[0];
  const dutchMotto = answers.motto?.trim() || topMotto.dutch;
  const latinMotto =
    answers.mottoLatin?.trim() ||
    (answers.motto?.trim()
      ? undefined
      : topMotto.latin);
  const useLatinMotto = Boolean(answers.useLatinOnRibbon && latinMotto);
  const showMotto = dutchMotto.length > 0;

  const shieldShape: ShieldShape = answers.preferredShieldShape ?? 'french';
  const ornaments = answers.preferredOrnaments ?? 'full';

  // Ensure gold is used as warm accent for central beacon (like gold star-8 flanked by silver peonies)
  const centerMetal: TinctureId =
    primaryMetal === 'zilver' && chiefCenterCharge === 'star-8'
      ? 'goud'
      : accentMetal;

  // PROPOSAL 1 (PRIMARY): Context-driven Chief-Triad (or rich composition)
  // Always 3 tinctures max (primaryColour + primaryMetal + centerMetal), plain field, ordinary 'none' -> score 100!
  const primaryConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape,
    division: 'plain',
    fieldColor: primaryColour,
    ordinary: 'none',
    mainCharge,
    chargeColor: primaryMetal,
    chargeLayout: 'chief-triad',
    chiefCharge: chiefFlankingCharge,
    chiefChargeColor: primaryMetal,
    chiefCenterCharge,
    chiefCenterChargeColor: centerMetal,
    ornaments,
    crestCharge: chiefCenterCharge,
    motto: dutchMotto,
    mottoLatin: latinMotto,
    useLatinMotto,
    mottoTranslation: latinMotto ?? dutchMotto,
    showMotto,
  });

  // PROPOSAL 2: Klassiek & Sober (pure 2-tincture Flemish-Dutch restraint -> score 100!)
  const soberLayout: ChargeLayout =
    TRIAD_FRIENDLY_CHARGES.includes(mainCharge) && mainCharge !== 'triple-mount'
      ? 'three-2-1'
      : 'single';

  const soberConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape: shieldShape === 'lozenge' ? 'lozenge' : 'spanish',
    division: 'plain',
    fieldColor: primaryColour,
    ordinary: 'none',
    mainCharge,
    chargeColor: primaryMetal,
    chargeLayout: soberLayout,
    ornaments,
    crestCharge: mainCharge,
    motto: dutchMotto,
    mottoLatin: latinMotto,
    useLatinMotto,
    mottoTranslation: latinMotto ?? dutchMotto,
    showMotto,
  });

  // PROPOSAL 3: Schild met Herautstuk (architectural ordinary + main charge, max 3 tinctures -> score 100!)
  const chosenOrdinary: OrdinaryId =
    answers.preferredOrdinary && answers.preferredOrdinary !== 'none'
      ? answers.preferredOrdinary
      : etymology.suggestedOrdinary ??
        context.suggestedOrdinary ??
        (answers.region ? getRegion(answers.region).suggestedOrdinary : undefined) ??
        'chevron';

  const ordinaryLayout: ChargeLayout =
    chosenOrdinary === 'chief' ? 'with-ordinary' : 'in-chief-two';

  const ordinaryConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape: shieldShape === 'lozenge' ? 'lozenge' : 'spanish',
    division: 'plain',
    fieldColor: primaryColour,
    ordinary: chosenOrdinary,
    ordinaryColor: primaryMetal,
    mainCharge,
    chargeColor: primaryMetal,
    chargeLayout: ordinaryLayout,
    chiefCharge: chiefFlankingCharge,
    chiefChargeColor:
      chosenOrdinary === 'chief' ? primaryColour : centerMetal,
    ornaments,
    crestCharge: mainCharge,
    motto: dutchMotto,
    mottoLatin: latinMotto,
    useLatinMotto,
    mottoTranslation: latinMotto ?? dutchMotto,
    showMotto,
  });

  const mainInfo = getCharge(primaryConfig.mainCharge);
  const flankingInfo = getCharge(chiefFlankingCharge);
  const centerInfo = getCharge(chiefCenterCharge);
  const ordinaryInfo = getOrdinary(chosenOrdinary);
  const fieldInfo = getTincture(primaryConfig.fieldColor);

  const primaryReasoning =
    etymology.confidence !== 'inferred'
      ? `Gebouwd op de betekenis van ${familyName} ("${etymology.literalMeaning}") met ${mainInfo.article} ${mainInfo.name.toLowerCase()} in ${getTincture(primaryConfig.chargeColor).name.toLowerCase()} op ${fieldInfo.name.toLowerCase()}, bekroond door twee ${flankingInfo.pluralName.toLowerCase()} ter weerszijden van ${centerInfo.article} ${centerInfo.name.toLowerCase()} als echo van uw verhaal en kernwaarden.`
      : `Verbindt uw achtergrond en kernwaarden in een rustig ${fieldInfo.name.toLowerCase()} veld met ${mainInfo.article} ${mainInfo.name.toLowerCase()} als hoofdfiguur en een verfijnde schildhoofd-triade van ${flankingInfo.pluralName.toLowerCase()} en ${centerInfo.article} ${centerInfo.name.toLowerCase()}.`;

  const proposals: CrestProposal[] = [
    {
      id: 'voorstel',
      style: 'voorstel',
      isPrimary: true,
      title: 'Aanbevolen Familiewapen',
      subtitle:
        etymology.confidence !== 'inferred'
          ? `Sprekend op "${etymology.literalMeaning}" met uw persoonlijke symboliek`
          : 'Afgestemd op uw herkomst, traditie en kernwaarden',
      reasoning: primaryReasoning,
      config: primaryConfig,
      blazon: generateBlazon(primaryConfig),
      cantingMatch,
      etymology,
    },
    {
      id: 'klassiek',
      style: 'klassiek',
      isPrimary: false,
      title: 'Klassiek & Sober',
      subtitle: 'Tijdloze eenvoud in twee tincturen',
      reasoning: `Een terughoudende, klassieke Vlaams-Nederlandse uitvoering: enkel ${fieldInfo.name.toLowerCase()} en ${getTincture(soberConfig.chargeColor).name.toLowerCase()}, waardoor ${mainInfo.article} ${mainInfo.name.toLowerCase()} op elk formaat — van briefhoofd tot zegelring — direct herkenbaar blijft.`,
      config: soberConfig,
      blazon: generateBlazon(soberConfig),
      cantingMatch,
      etymology,
    },
    {
      id: 'herautstuk',
      style: 'herautstuk',
      isPrimary: false,
      title: 'Schild met Herautstuk',
      subtitle: `Klassieke structuur met ${ordinaryInfo.blazonNoun || 'herautstuk'}`,
      reasoning: `Versterkt het schild met ${ordinaryInfo.blazonNoun} (${ordinaryInfo.symbolism.charAt(0).toLowerCase()}${ordinaryInfo.symbolism.slice(1)}), in evenwicht met ${mainInfo.article} ${mainInfo.name.toLowerCase()} en begeleidende ${flankingInfo.pluralName.toLowerCase()}.`,
      config: ordinaryConfig,
      blazon: generateBlazon(ordinaryConfig),
      cantingMatch,
      etymology,
    },
  ];

  return {
    primary: primaryConfig,
    proposals,
    cantingMatch,
    etymology,
    context,
  };
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pickOne<T>(items: T[], rand: () => number): T {
  const index = Math.floor(rand() * items.length);
  return items[Math.max(0, Math.min(items.length - 1, index))];
}

/**
 * Generates a fresh, harmonious variation of a coat of arms while preserving
 * family identity (name, year, motto) and strictly obeying the Rule of Tincture.
 */
export function generateHarmoniousVariation(
  current: CoatOfArmsConfig,
  seed?: number
): CoatOfArmsConfig {
  const rand =
    seed !== undefined
      ? seededRandom(seed)
      : () => Math.random();

  const colourPool = COLOURS.map((c) => c.id);
  const metalPool = METALS.map((m) => m.id);
  const divisionPool: DivisionId[] = DIVISIONS.map((d) => d.id);
  const ordinaryPool: OrdinaryId[] = ORDINARIES.map((o) => o.id);
  const shapePool: ShieldShape[] = SHIELD_SHAPES.map((s) => s.id).filter(
    (s) => s !== 'lozenge'
  );
  const chargePool: ChargeId[] = CHARGES.map((c) => c.id);

  const alternateColours = colourPool.filter((c) => c !== current.fieldColor);
  const fieldColor = pickOne(
    alternateColours.length > 0 ? alternateColours : colourPool,
    rand
  );

  const division: DivisionId =
    rand() < 0.72
      ? 'plain'
      : pickOne(
          divisionPool.filter((d) => d !== 'plain'),
          rand
        );

  const primaryMetal = pickOne(metalPool, rand);
  const secondaryMetal = getSecondaryMetal(primaryMetal);

  const secondaryFieldColor: TinctureId | undefined =
    division === 'plain'
      ? undefined
      : rand() < 0.5
        ? primaryMetal
        : pickOne(
            colourPool.filter((c) => c !== fieldColor),
            rand
          );

  const ordinary: OrdinaryId =
    division !== 'plain'
      ? 'none'
      : rand() < 0.45
        ? 'none'
        : pickOne(
            ordinaryPool.filter((o) => o !== 'none'),
            rand
          );

  const mainCharge =
    rand() < 0.55 ? current.mainCharge : pickOne(chargePool, rand);

  const chiefCharge = pickOne(
    CHIEF_FLANKING_POOL.filter((c) => c !== mainCharge),
    rand
  );
  const chiefCenterCharge = pickOne(
    CHIEF_CENTER_POOL.filter((c) => c !== mainCharge && c !== chiefCharge),
    rand
  );

  const layoutOptions: ChargeLayout[] =
    ordinary === 'chief'
      ? ['single', 'with-ordinary']
      : ordinary !== 'none'
        ? ['single', 'in-chief-two', 'with-ordinary']
        : ['single', 'three-2-1', 'in-chief-two', 'chief-triad'];

  const chargeLayout = pickOne(layoutOptions, rand);
  const shieldShape = pickOne(shapePool, rand);

  const candidate: CoatOfArmsConfig = {
    familyName: current.familyName,
    foundedYear: current.foundedYear,
    shieldShape,
    division,
    fieldColor,
    secondaryFieldColor,
    ordinary,
    ordinaryColor: ordinary !== 'none' ? primaryMetal : undefined,
    mainCharge,
    chargeColor:
      ordinary !== 'none' &&
      ordinary !== 'chief' &&
      chargeLayout === 'with-ordinary'
        ? fieldColor
        : division !== 'plain' && secondaryFieldColor === primaryMetal
          ? secondaryMetal
          : primaryMetal,
    chargeLayout,
    chiefCharge:
      chargeLayout === 'in-chief-two' ||
      chargeLayout === 'chief-triad' ||
      (chargeLayout === 'with-ordinary' && ordinary === 'chief')
        ? chiefCharge
        : undefined,
    chiefChargeColor:
      ordinary === 'chief'
        ? fieldColor
        : chargeLayout === 'chief-triad'
          ? primaryMetal
          : secondaryMetal,
    chiefCenterCharge:
      chargeLayout === 'chief-triad' ? chiefCenterCharge : undefined,
    chiefCenterChargeColor:
      chargeLayout === 'chief-triad' ? secondaryMetal : undefined,
    ornaments: current.ornaments,
    crestCharge:
      chargeLayout === 'chief-triad' ? chiefCenterCharge : mainCharge,
    motto: current.motto,
    mottoLatin: current.mottoLatin,
    useLatinMotto: current.useLatinMotto,
    mottoTranslation: current.mottoTranslation,
    showMotto: current.showMotto,
  };

  return autoFixContrast(candidate);
}
