import { CHARGES, getCharge } from '@/data/charges';
import {
  DIVISIONS,
  ORDINARIES,
  SHIELD_SHAPES,
  getHeritage,
  getMottosForValues,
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
  CrestProposal,
  DivisionId,
  OrdinaryId,
  ShieldShape,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';
import { generateBlazon } from './blazon';
import { detectCantingArms } from './canting';
import { autoFixContrast } from './rules';

export interface SynthesisResult {
  primary: CoatOfArmsConfig;
  proposals: CrestProposal[];
  cantingMatch: CantingMatch | null;
}

const TRIAD_FRIENDLY_CHARGES: ChargeId[] = [
  'key',
  'rose',
  'fleur-de-lis',
  'star-8',
  'wheat',
  'crown',
  'anchor',
  'swan',
];

function resolvePaletteFromSurvey(answers: SurveyAnswers): {
  primaryColour: TinctureId;
  secondaryColour: TinctureId;
  primaryMetal: TinctureId;
  secondaryMetal: TinctureId;
} {
  const region = getRegion(answers.region);
  const valueTinctures = answers.values.map((v) => getValue(v).tincture);

  const selectedColours = valueTinctures.filter((t) => isColour(t));
  const selectedMetals = valueTinctures.filter((t) => isMetal(t));

  const primaryColour: TinctureId =
    selectedColours[0] ??
    (isColour(region.defaultTincture) ? region.defaultTincture : 'azuur');

  const fallbackSecondaryColour: TinctureId =
    primaryColour === 'azuur' ? 'keel' : 'azuur';

  const secondaryColour: TinctureId =
    selectedColours[1] ??
    (isColour(region.defaultTincture) && region.defaultTincture !== primaryColour
      ? region.defaultTincture
      : fallbackSecondaryColour);

  const primaryMetal: TinctureId =
    selectedMetals[0] ?? getPreferredContrastTincture(primaryColour);

  const secondaryMetal: TinctureId = getSecondaryMetal(primaryMetal);

  return { primaryColour, secondaryColour, primaryMetal, secondaryMetal };
}

function pickAccompanyingCharge(
  mainCharge: ChargeId,
  answers: SurveyAnswers
): ChargeId {
  const primaryHeritage = answers.heritages[0]
    ? getHeritage(answers.heritages[0])
    : null;
  const secondaryHeritage = answers.heritages[1]
    ? getHeritage(answers.heritages[1])
    : null;

  const candidates: ChargeId[] = [
    ...(secondaryHeritage?.suggestedCharges ?? []),
    ...(primaryHeritage?.suggestedCharges ?? []),
    'star-8',
    'rose',
    'fleur-de-lis',
  ];

  const smallFriendly: ChargeId[] = [
    'star-8',
    'rose',
    'fleur-de-lis',
    'wheat',
    'key',
    'anchor',
    'crown',
    'swan',
  ];

  const preferredSmall = candidates.find(
    (c) => c !== mainCharge && smallFriendly.includes(c)
  );
  if (preferredSmall) return preferredSmall;

  return mainCharge === 'star-8' ? 'rose' : 'star-8';
}

/**
 * Deterministically synthesizes a Rule-of-Tincture-compliant primary CoatOfArmsConfig
 * plus 3 distinct curated proposals (Klassiek Traditioneel, Sprekend & Symbolisch, Statig & Volledig).
 */
export function synthesizeFromSurvey(answers: SurveyAnswers): SynthesisResult {
  const familyName = answers.familyName.trim() || 'Uw Familie';
  const foundedYear = answers.foundedYear.trim() || undefined;
  const cantingMatch = detectCantingArms(familyName);
  const region = getRegion(answers.region);
  const primaryHeritage = answers.heritages[0]
    ? getHeritage(answers.heritages[0])
    : null;

  const { primaryColour, secondaryColour, primaryMetal, secondaryMetal } =
    resolvePaletteFromSurvey(answers);

  const shieldShape: ShieldShape = answers.preferredShieldShape ?? 'spanish';
  const ornaments = answers.preferredOrnaments ?? 'full';

  const defaultMottoOption = getMottosForValues(answers.values)[0];
  const motto = answers.motto.trim() || defaultMottoOption.text;
  const mottoTranslation =
    answers.mottoTranslation.trim() ||
    (answers.motto.trim() ? answers.motto.trim() : defaultMottoOption.translation);
  const showMotto = motto.length > 0;

  // Determine main charge candidates
  const heritageCharge: ChargeId =
    primaryHeritage?.suggestedCharges[0] ?? region.suggestedCharge ?? 'lion';
  const classicCharge: ChargeId =
    answers.preferredCharge ?? cantingMatch?.suggestedCharge ?? heritageCharge;
  const cantingOrHeritageCharge: ChargeId =
    cantingMatch?.suggestedCharge ?? answers.preferredCharge ?? heritageCharge;

  const accompanyingCharge = pickAccompanyingCharge(
    cantingOrHeritageCharge,
    answers
  );

  // Proposal 1: Klassiek Traditioneel
  const classicLayout: ChargeLayout =
    !answers.preferredOrdinary || answers.preferredOrdinary === 'none'
      ? TRIAD_FRIENDLY_CHARGES.includes(classicCharge) && !cantingMatch
        ? 'three-2-1'
        : 'single'
      : 'single';

  const classicOrdinary: OrdinaryId = answers.preferredOrdinary ?? 'none';

  const classicConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape,
    division: 'plain',
    fieldColor: primaryColour,
    ordinary: classicOrdinary,
    ordinaryColor: classicOrdinary !== 'none' ? primaryMetal : undefined,
    mainCharge: classicCharge,
    chargeColor: primaryMetal,
    chargeLayout: classicLayout,
    ornaments,
    crestCharge: classicCharge,
    motto,
    mottoTranslation,
    showMotto,
  });

  // Proposal 2: Sprekend & Symbolisch
  const symbolicOrdinary: OrdinaryId =
    answers.preferredOrdinary && answers.preferredOrdinary !== 'none'
      ? answers.preferredOrdinary
      : cantingMatch?.suggestedOrdinary ??
        primaryHeritage?.suggestedOrdinary ??
        region.suggestedOrdinary ??
        'chevron';

  const symbolicField: TinctureId =
    cantingMatch?.suggestedTincture &&
    isColour(cantingMatch.suggestedTincture) &&
    answers.values.length === 0
      ? cantingMatch.suggestedTincture
      : primaryColour;

  const symbolicMetal: TinctureId =
    isMetal(primaryMetal)
      ? primaryMetal
      : getPreferredContrastTincture(symbolicField);

  const symbolicLayout: ChargeLayout =
    symbolicOrdinary === 'chief' ? 'with-ordinary' : 'in-chief-two';

  const symbolicConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape,
    division: 'plain',
    fieldColor: symbolicField,
    ordinary: symbolicOrdinary === 'none' ? 'chevron' : symbolicOrdinary,
    ordinaryColor: symbolicMetal,
    mainCharge: cantingOrHeritageCharge,
    chargeColor: symbolicMetal,
    chargeLayout: symbolicLayout,
    chiefCharge: accompanyingCharge,
    chiefChargeColor:
      symbolicOrdinary === 'chief' ? symbolicField : secondaryMetal,
    ornaments,
    crestCharge: cantingOrHeritageCharge,
    motto,
    mottoTranslation,
    showMotto,
  });

  // Proposal 3: Statig & Volledig (divided shield + full achievement)
  const statelyDivision: DivisionId =
    primaryHeritage?.suggestedDivision ??
    (answers.values.length >= 2 &&
    isColour(getValue(answers.values[0]).tincture) &&
    isColour(getValue(answers.values[1]).tincture)
      ? 'per-pale'
      : answers.region === 'internationaal'
        ? 'quarterly'
        : 'quarterly');

  const statelySecondary: TinctureId =
    statelyDivision === 'per-pale' && secondaryColour !== primaryColour
      ? secondaryColour
      : primaryMetal;

  const statelyChargeColor: TinctureId =
    isMetal(statelySecondary) ? secondaryMetal : primaryMetal;

  const statelyConfig = autoFixContrast({
    familyName,
    foundedYear,
    shieldShape: shieldShape === 'lozenge' ? 'lozenge' : 'french',
    division: statelyDivision,
    fieldColor: primaryColour,
    secondaryFieldColor: statelySecondary,
    ordinary: 'none',
    mainCharge: classicCharge,
    chargeColor: statelyChargeColor,
    chargeLayout: 'single',
    ornaments: 'full',
    crestCharge: accompanyingCharge,
    motto,
    mottoTranslation,
    showMotto,
  });

  const classicChargeInfo = getCharge(classicConfig.mainCharge);
  const symbolicChargeInfo = getCharge(symbolicConfig.mainCharge);

  const proposals: CrestProposal[] = [
    {
      id: 'klassiek',
      style: 'klassiek',
      title: 'Klassiek Traditioneel',
      subtitle: 'Tijdloze eenvoud & maximale herkenbaarheid',
      reasoning: `Een zuiver effen veld van ${getTincture(classicConfig.fieldColor).name} laat ${classicChargeInfo.article} ${classicChargeInfo.name.toLowerCase()} in ${getTincture(classicConfig.chargeColor).name} krachtig spreken — geheel in de geest van klassieke Vlaamse en Nederlandse wapenboeken.`,
      config: classicConfig,
      blazon: generateBlazon(classicConfig),
      cantingMatch: null,
    },
    {
      id: 'sprekend',
      style: 'sprekend',
      title: 'Sprekend & Symbolisch',
      subtitle: cantingMatch
        ? `Sprekende verwijzing naar "${cantingMatch.displayRoot}"`
        : 'Verhaalrijk met herautstuk & begeleidende figuren',
      reasoning: cantingMatch
        ? `${cantingMatch.explanation} Gecombineerd met een heraldisch herautstuk en begeleidende schildhoofdfiguren ontstaat een persoonlijk familieverhaal.`
        : `Verbindt uw streek (${region.label}) en familiegeschiedenis door ${symbolicChargeInfo.article} ${symbolicChargeInfo.name.toLowerCase()} te verweven met een kenmerkend herautstuk en begeleidende symbolen.`,
      config: symbolicConfig,
      blazon: generateBlazon(symbolicConfig),
      cantingMatch,
    },
    {
      id: 'statig',
      style: 'statig',
      title: 'Statig & Volledig',
      subtitle: 'Verdeeld wapenschild met volledig helmteken',
      reasoning:
        'Een statige schildverdeling verenigt meerdere familietradities en kernwaarden in één voornaam geheel, bekroond met steekhelm, wrong, dekkleden en helmteken.',
      config: statelyConfig,
      blazon: generateBlazon(statelyConfig),
      cantingMatch: null,
    },
  ];

  // Primary selection: spotlight Sprekend when a high-confidence canting match exists and user did not force another charge
  const primary =
    cantingMatch && !answers.preferredCharge
      ? symbolicConfig
      : classicConfig;

  return {
    primary,
    proposals,
    cantingMatch,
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

  // Pick a different primary field colour 80% of the time for genuine visual freshness
  const alternateColours = colourPool.filter((c) => c !== current.fieldColor);
  const fieldColor = pickOne(
    alternateColours.length > 0 ? alternateColours : colourPool,
    rand
  );

  // 65% plain field (most authentic), 35% divided field
  const division: DivisionId =
    rand() < 0.65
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

  // If divided, keep ordinary clean ('none') most of the time to prevent clutter
  const ordinary: OrdinaryId =
    division !== 'plain'
      ? 'none'
      : rand() < 0.35
        ? 'none'
        : pickOne(
            ordinaryPool.filter((o) => o !== 'none'),
            rand
          );

  const mainCharge =
    rand() < 0.55 ? current.mainCharge : pickOne(chargePool, rand);

  const chiefCharge = pickOne(
    (['star-8', 'rose', 'fleur-de-lis', 'wheat', 'crown'] as ChargeId[]).filter(
      (c) => c !== mainCharge
    ),
    rand
  );

  const layoutOptions: ChargeLayout[] =
    ordinary === 'chief'
      ? ['single', 'with-ordinary']
      : ordinary !== 'none'
        ? ['single', 'in-chief-two', 'with-ordinary']
        : ['single', 'three-2-1', 'in-chief-two'];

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
      (chargeLayout === 'with-ordinary' && ordinary === 'chief')
        ? chiefCharge
        : undefined,
    chiefChargeColor:
      ordinary === 'chief' ? fieldColor : secondaryMetal,
    ornaments: current.ornaments,
    crestCharge: mainCharge,
    motto: current.motto,
    mottoTranslation: current.mottoTranslation,
    showMotto: current.showMotto,
  };

  return autoFixContrast(candidate);
}
