import { CHARGES, getCharge } from '@/data/charges';
import {
  DIVISIONS,
  ORDINARIES,
  SHIELD_SHAPES,
  getDivision,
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
import { analyzeSurnameEtymology, normalizeSurname } from './etymology';
import { synthesizePersonalMottos } from './mottoSynthesizer';
import { autoFixContrast, validateCoatOfArms } from './rules';

export interface SynthesizeOptions {
  aiEtymology?: EtymologyAnalysis | null;
  locale?: 'nl' | 'en';
}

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

const NON_MOUNT_FALLBACK_CHARGES: ChargeId[] = [
  'oak',
  'lion',
  'wheat',
  'tower',
  'eagle',
  'bridge',
  'swan',
  'stag',
  'key',
  'windmill',
  'anchor',
  'rose',
  'fleur-de-lis',
  'book',
];

const DIVERSE_COLOURS: TinctureId[] = [
  'sinopel',
  'keel',
  'sabel',
  'azuur',
  'purper',
];

const DIVERSE_DIVISIONS: DivisionId[] = [
  'per-pale',
  'per-fess',
  'per-chevron',
  'quarterly',
  'per-bend',
];

const DIVERSE_ORDINARIES: OrdinaryId[] = [
  'chevron',
  'fess-wavy',
  'fess',
  'chief',
  'pale',
  'bend',
  'cross',
];

const DIVERSE_SHIELD_SHAPES: ShieldShape[] = ['spanish', 'french', 'english'];

interface RegionalCue {
  id: string;
  pattern: RegExp;
  fieldColor: TinctureId;
  secondaryColor: TinctureId;
  charges: ChargeId[];
  ordinary: OrdinaryId;
  division: DivisionId;
  shieldShape: ShieldShape;
}

const REGIONAL_AND_CRAFT_CUES: RegionalCue[] = [
  {
    // Flat West-Flemish / Dutch polders, Westhoek, Lo-Reninge, IJzer valley
    id: 'polders-westhoek',
    pattern:
      /lo-?reninge|westhoek|diksmuide|veurne|ieper|poperinge|ijzer|polder|waterland|beemster|flevoland|noordoostpolder|krimpenerwaard|alblasserwaard|zeeuws-vlaanderen/i,
    fieldColor: 'sinopel',
    secondaryColor: 'azuur',
    charges: ['windmill', 'wheat', 'oak', 'bridge'],
    ordinary: 'fess-wavy',
    division: 'per-fess',
    shieldShape: 'spanish',
  },
  {
    // Agriculture, forests, nature, rural regions (Kempen, Veluwe, Hageland, Waasland, Haspengouw, Drenthe)
    id: 'natuur-landbouw',
    pattern:
      /landbouw|akker|boerderij|hoeve|weide|natuur|\bbos\b|woud|kempen|veluwe|hageland|haspengouw|waasland|meetjesland|drenthe|achterhoek|betuwe|tuin|kweker|oogst|ecolog|platteland|buitenleven|boomgaard|koren/i,
    fieldColor: 'sinopel',
    secondaryColor: 'sabel',
    charges: ['oak', 'wheat', 'stag', 'windmill'],
    ordinary: 'chevron',
    division: 'per-chevron',
    shieldShape: 'spanish',
  },
  {
    // Historic Flemish/Dutch craft, building, guild cities
    id: 'ambacht-steden',
    pattern:
      /brugge|gent|kortrijk|roeselare|mechelen|brussel|aalst|oudenaarde|leiden|haarlem|utrecht|delft|maastricht|bouw|timmer|smid|smeed|bakker|brouwer|molen|ambacht|vakman|werkplaats|restaurat|maker|handelsstad|gilde/i,
    fieldColor: 'keel',
    secondaryColor: 'sabel',
    charges: ['tower', 'lion', 'windmill', 'key', 'bridge'],
    ordinary: 'chevron',
    division: 'per-pale',
    shieldShape: 'spanish',
  },
  {
    // Architecture, stone, earth, law, integrity, mining, engineering
    id: 'architectuur-recht',
    pattern:
      /architect|steen|ijzer|staal|limburg|hasselt|genk|advocaat|rechter|notaris|jurid|\brecht\b|bestuur|construct|ingenieur|fundament|mijn/i,
    fieldColor: 'sabel',
    secondaryColor: 'keel',
    charges: ['tower', 'key', 'lion', 'crown', 'oak'],
    ordinary: 'pale',
    division: 'quarterly',
    shieldShape: 'english',
  },
  {
    // Arts, music, literature, culture, diplomacy
    id: 'kunst-cultuur',
    pattern:
      /kunst|muziek|schilder|schrijv|literatuur|theater|zang|koor|piano|viool|po[eë]zie|cultuur|ontwerp|fotograf|diplomat|erfgoed|kroniek|atelier/i,
    fieldColor: 'purper',
    secondaryColor: 'azuur',
    charges: ['swan', 'rose', 'fleur-de-lis', 'book'],
    ordinary: 'bend',
    division: 'per-bend',
    shieldShape: 'french',
  },
  {
    // Maritime, coast, rivers, trade
    id: 'kust-water',
    pattern:
      /\bzee\b|kust|haven|oostende|knokke|blankenberge|nieuwpoort|zeeland|friesland|rotterdam|amsterdam|antwerpen|schelde|maas|\brijn\b|waal|ijssel|maritiem|scheep|schip|varen|zeil|visser|waterbouw|rivier/i,
    fieldColor: 'azuur',
    secondaryColor: 'sinopel',
    charges: ['ship', 'anchor', 'bridge', 'swan'],
    ordinary: 'fess-wavy',
    division: 'per-fess',
    shieldShape: 'french',
  },
  {
    // Medicine, care, academia, science
    id: 'zorg-wetenschap',
    pattern:
      /geneeskund|dokter|\barts\b|\bzorg|ziekenhuis|gasthuis|verpleeg|apothee|medisch|wetenschap|onderzoek|onderwijs|universiteit|leuven|docent|leraar|professor|studie|kennis/i,
    fieldColor: 'azuur',
    secondaryColor: 'purper',
    charges: ['peony', 'star-8', 'book', 'key'],
    ordinary: 'pale',
    division: 'per-pale',
    shieldShape: 'french',
  },
];

const CUSTOM_VALUE_HINTS: Array<{
  pattern: RegExp;
  charge: ChargeId;
  tincture: TinctureId;
}> = [
  { pattern: /natuur|aarde|groen|bos|groei|land|polder|akker|oogst/i, charge: 'oak', tincture: 'sinopel' },
  { pattern: /moed|kracht|durf|vuur|passie|bescherm|strijd/i, charge: 'lion', tincture: 'keel' },
  { pattern: /ambacht|bouwen|werk|hand|vlijt|maken|steen|huis/i, charge: 'tower', tincture: 'sabel' },
  { pattern: /water|zee|reiz|avontuur|koers|horizon|vrij/i, charge: 'ship', tincture: 'azuur' },
  { pattern: /kunst|muziek|schoonheid|verbeeld|po[eë]zie|harmonie/i, charge: 'swan', tincture: 'purper' },
  { pattern: /zorg|liefde|warmte|gastvrij|gezin|thuis|hart|samen/i, charge: 'peony', tincture: 'keel' },
  { pattern: /kennis|wijs|studie|leer|onderzoek|recht|eerlijk|waarheid/i, charge: 'book', tincture: 'azuur' },
  { pattern: /trouw|anker|hoop|rust|geduld|vertrouw|woord/i, charge: 'anchor', tincture: 'sabel' },
  { pattern: /brug|verbind|gemeenschap|vriendschap|open/i, charge: 'bridge', tincture: 'sinopel' },
  { pattern: /bloem|roos|vrede|hoop|zacht/i, charge: 'rose', tincture: 'keel' },
];

const MOUNTAIN_PLACE_REGEX =
  /\b(heuvels?|heuvelland|vlaamse ardennen|ardennen|alpen|alps|pyrenee[eë]n|voerstreek|eifel|vogezen|bergland|gebergte|montagne|mountains?|dolomiet|dolomites|highlands)\b/i;

/**
 * Deterministic 32-bit FNV-1a hash for stable, varied heraldic choices per family.
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * True ONLY when the family surname, explicit preference, or landscape actually involves mountains/hills.
 * Flat polder villages like Lo-Reninge or non-mountain surnames must NEVER get `triple-mount`.
 */
export function isMountainContext(
  familyName: string,
  originPlace: string,
  etymology: EtymologyAnalysis,
  answers?: Partial<SurveyAnswers>
): boolean {
  if (answers?.preferredCharge === 'triple-mount') return true;
  if (answers?.region === 'heuvels') return true;
  if (
    etymology.confidence !== 'inferred' &&
    etymology.suggestedCharge === 'triple-mount'
  ) {
    return true;
  }
  if (MOUNTAIN_PLACE_REGEX.test(originPlace)) {
    return true;
  }
  const normalized = normalizeSurname(familyName);
  if (/(berg|mont|heuvel|donk|hill|alp)/i.test(normalized)) {
    return true;
  }
  return false;
}

function matchRegionalCues(answers: SurveyAnswers): RegionalCue[] {
  const customText = (answers.customValues ?? []).join(' ');
  const place = answers.originPlace?.trim() ?? '';
  const craft = answers.craftOrTradition?.trim() ?? '';
  const story = answers.familyStory?.trim() ?? '';

  const scored: Array<{ cue: RegionalCue; score: number }> = [];
  for (const cue of REGIONAL_AND_CRAFT_CUES) {
    let score = 0;
    if (place && cue.pattern.test(place)) score += 4;
    if (craft && cue.pattern.test(craft)) score += 3;
    if (customText && cue.pattern.test(customText)) score += 2.5;
    if (story && cue.pattern.test(story)) score += 1.5;
    if (score > 0) {
      scored.push({ cue, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.cue);
}

function extractCustomValueSignals(customValues?: string[]): {
  charges: ChargeId[];
  colours: TinctureId[];
} {
  const charges: ChargeId[] = [];
  const colours: TinctureId[] = [];
  for (const raw of customValues ?? []) {
    const val = raw.trim();
    if (!val) continue;
    for (const hint of CUSTOM_VALUE_HINTS) {
      if (hint.pattern.test(val)) {
        if (!charges.includes(hint.charge)) charges.push(hint.charge);
        if (isColour(hint.tincture) && !colours.includes(hint.tincture)) {
          colours.push(hint.tincture);
        }
      }
    }
  }
  return { charges, colours };
}

function resolveEffectiveEtymology(
  familyName: string,
  locale: 'nl' | 'en',
  aiEtymology?: EtymologyAnalysis | null
): EtymologyAnalysis {
  const local = analyzeSurnameEtymology(familyName, locale);
  if (!aiEtymology) return local;

  const aiNorm =
    aiEtymology.normalized?.trim().toLowerCase() ||
    normalizeSurname(aiEtymology.surname || '');
  const matchesFamily = Boolean(aiNorm && aiNorm === local.normalized);
  const matchesLocale =
    !aiEtymology.locale || aiEtymology.locale === locale;

  if (matchesFamily && matchesLocale) {
    return aiEtymology;
  }
  return local;
}

function resolvePalette(
  answers: SurveyAnswers,
  etymology: EtymologyAnalysis,
  context: ContextAnalysis,
  regionalCues: RegionalCue[],
  customSignals: { charges: ChargeId[]; colours: TinctureId[] },
  seed: number
): {
  primaryColour: TinctureId;
  secondaryColour: TinctureId;
  primaryMetal: TinctureId;
  accentMetal: TinctureId;
} {
  const valueTinctures = (answers.values ?? []).map((v) => getValue(v).tincture);
  const valueColours = valueTinctures.filter((t) => isColour(t));
  const valueMetals = valueTinctures.filter((t) => isMetal(t));
  const distinctiveValueColours = valueColours.filter((c) => c !== 'azuur');

  // Colour priority:
  // 1. Exact/root surname etymology colour (NEVER inferred, because inferred defaults to azuur!)
  // 2. Strong regional/place/craft cue colour (e.g. Lo-Reninge/Westhoek -> sinopel, Brugge/craft -> keel)
  // 3. Distinctive non-azuur user value colour (keel/sinopel/sabel/purper) or custom value colour
  // 4. Personal context analyzer field color
  // 5. Legacy region defaultTincture
  // 6. Deterministic surname-seeded colour across all 5 heraldic colours (never hardcoded azuur!)
  let primaryColour: TinctureId;
  if (
    etymology.confidence !== 'inferred' &&
    etymology.suggestedTincture &&
    isColour(etymology.suggestedTincture)
  ) {
    primaryColour = etymology.suggestedTincture;
  } else if (regionalCues[0]) {
    primaryColour = regionalCues[0].fieldColor;
  } else if (customSignals.colours[0]) {
    primaryColour = customSignals.colours[0];
  } else if (distinctiveValueColours[0]) {
    primaryColour = distinctiveValueColours[0];
  } else if (
    context.suggestedFieldColor &&
    isColour(context.suggestedFieldColor)
  ) {
    primaryColour = context.suggestedFieldColor;
  } else if (answers.region) {
    const regionTincture = getRegion(answers.region).defaultTincture;
    primaryColour = isColour(regionTincture) ? regionTincture : DIVERSE_COLOURS[seed % DIVERSE_COLOURS.length];
  } else {
    // Even if user kept default ['standvastigheid', 'verbondenheid'] (both azuur in surveyOptions),
    // seed across all 5 heraldic colours so different surnames look genuinely distinct!
    primaryColour = DIVERSE_COLOURS[seed % DIVERSE_COLOURS.length];
  }

  // Pick a secondary complementary colour for alternative proposals & divided shields
  const secondaryCandidates: TinctureId[] = [
    regionalCues[0]?.secondaryColor,
    regionalCues[1]?.fieldColor,
    distinctiveValueColours.find((c) => c !== primaryColour),
    customSignals.colours.find((c) => c !== primaryColour),
    context.signals[1]?.suggestedTincture,
    ...DIVERSE_COLOURS.slice(seed % DIVERSE_COLOURS.length),
    ...DIVERSE_COLOURS,
  ].filter((c): c is TinctureId => Boolean(c && isColour(c) && c !== primaryColour));

  const secondaryColour: TinctureId = secondaryCandidates[0] ?? (primaryColour === 'keel' ? 'sabel' : 'keel');

  // Metal priority: explicit metal value (dienstbaarheid/bescheidenheid -> zilver, wijsheid -> goud),
  // otherwise harmonious contrast (sinopel can pair with goud or zilver; keel/sabel/purper -> goud; azuur -> zilver/goud).
  let primaryMetal: TinctureId;
  if (valueMetals[0]) {
    primaryMetal = valueMetals[0];
  } else if (primaryColour === 'sinopel') {
    primaryMetal = seed % 2 === 0 ? 'goud' : 'zilver';
  } else {
    primaryMetal = getPreferredContrastTincture(primaryColour);
  }

  const accentMetal: TinctureId = getSecondaryMetal(primaryMetal);

  return { primaryColour, secondaryColour, primaryMetal, accentMetal };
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
 * Guarantees a CoatOfArmsConfig passes `validateCoatOfArms` with score 100 (zero errors, zero warnings).
 * Enforces Rule of Tincture, <= 3 tinctures, and avoids busy divided+ordinary+multi-charge combinations.
 */
export function ensurePerfectProposalConfig(
  candidate: CoatOfArmsConfig
): CoatOfArmsConfig {
  const working: CoatOfArmsConfig = { ...candidate };

  // Avoid busy composition warning (divided + ordinary + multi-charge)
  if (
    working.division !== 'plain' &&
    working.ordinary !== 'none' &&
    (working.chargeLayout === 'in-chief-two' ||
      working.chargeLayout === 'three-2-1' ||
      working.chargeLayout === 'chief-triad')
  ) {
    working.ordinary = 'none';
    working.ordinaryColor = undefined;
  }

  let fixed = autoFixContrast(working);
  let check = validateCoatOfArms(fixed);

  if (check.score === 100) {
    return fixed;
  }

  // If >3 tinctures warning, harmonize secondary colors onto existing contrasting tincture
  const harmonized: CoatOfArmsConfig = { ...fixed };
  if (harmonized.ordinary !== 'none' && harmonized.ordinary !== 'chief') {
    if (harmonized.chargeLayout !== 'with-ordinary') {
      harmonized.ordinaryColor = harmonized.chargeColor;
    }
  }
  if (
    harmonized.chargeLayout === 'in-chief-two' &&
    harmonized.ordinary !== 'chief'
  ) {
    harmonized.chiefChargeColor = harmonized.chargeColor;
  }
  if (harmonized.chargeLayout === 'chief-triad') {
    harmonized.chiefChargeColor = harmonized.chargeColor;
    if (harmonized.division !== 'plain') {
      harmonized.chiefCenterChargeColor = harmonized.chargeColor;
    }
  }
  if (harmonized.ordinary === 'chief') {
    harmonized.chiefChargeColor = harmonized.fieldColor;
  }

  fixed = autoFixContrast(harmonized);
  check = validateCoatOfArms(fixed);
  if (check.score === 100) {
    return fixed;
  }

  // Final safeguard: drop division if division + ordinary/chief still exceeds 3 tinctures
  const simplified: CoatOfArmsConfig = {
    ...fixed,
    division: 'plain',
    secondaryFieldColor: undefined,
  };
  if (simplified.ordinary !== 'none' && simplified.ordinary !== 'chief') {
    simplified.ordinaryColor =
      simplified.chargeLayout === 'with-ordinary'
        ? getPreferredContrastTincture(simplified.fieldColor)
        : simplified.chargeColor;
  }
  if (simplified.chargeLayout === 'in-chief-two' && simplified.ordinary !== 'chief') {
    simplified.chiefChargeColor = simplified.chargeColor;
  }
  if (simplified.chargeLayout === 'chief-triad') {
    simplified.chiefChargeColor = simplified.chargeColor;
  }
  return autoFixContrast(simplified);
}

/**
 * Deterministically synthesizes 3 genuinely distinct, deeply reasoned CoatOfArmsConfigs
 * tailored to surname etymology (including optional AI etymology), origin place, craft,
 * core values, and custom values.
 * Every proposal is guaranteed to pass `validateCoatOfArms` with score 100.
 */
export function synthesizeFromSurvey(
  answers: SurveyAnswers,
  options?: SynthesizeOptions
): SynthesisResult {
  const locale = options?.locale ?? 'nl';
  const familyName = (answers.familyName ?? '').trim() || (locale === 'en' ? 'Your Family' : 'Uw Familie');
  const originPlace = answers.originPlace?.trim() ?? '';
  const craftOrTradition = answers.craftOrTradition?.trim() ?? '';
  const foundedYear = answers.foundedYear?.trim() || undefined;

  const etymology = resolveEffectiveEtymology(
    familyName,
    locale,
    options?.aiEtymology
  );
  const context = analyzePersonalContext(answers);
  const cantingMatch = detectCantingArms(familyName);
  const regionalCues = matchRegionalCues(answers);
  const customSignals = extractCustomValueSignals(answers.customValues);

  const seed = hashString(
    `${etymology.normalized}|${originPlace.toLowerCase()}|${craftOrTradition.toLowerCase()}|${(answers.customValues ?? []).join(',').toLowerCase()}`
  );

  const mountainAllowed = isMountainContext(
    familyName,
    originPlace,
    etymology,
    answers
  );

  const { primaryColour, secondaryColour, primaryMetal, accentMetal } =
    resolvePalette(
      answers,
      etymology,
      context,
      regionalCues,
      customSignals,
      seed
    );

  // Value-driven charge preferences (rotated deterministically by surname seed so not everyone picks index 0!)
  const valueCharges: ChargeId[] = [];
  const rawValues = answers.values ?? [];
  for (let i = 0; i < rawValues.length; i++) {
    const suggested = getValue(rawValues[i]).suggestedCharges;
    const offset = (seed + i) % suggested.length;
    for (let j = 0; j < suggested.length; j++) {
      const c = suggested[(offset + j) % suggested.length];
      if (!mountainAllowed && c === 'triple-mount') continue;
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

  // Regional & context charges (filtered against triple-mount unless mountainAllowed)
  const regionalCharges = regionalCues
    .flatMap((c) => c.charges)
    .filter((c) => mountainAllowed || c !== 'triple-mount');

  const contextCharges = context.suggestedSupportingCharges.filter(
    (c) => mountainAllowed || c !== 'triple-mount'
  );

  // Main charge priority:
  // 1. Explicit user override
  // 2. Exact/root surname etymology (including AI etymology!)
  // 3. Regional/place/craft cue charge (picked deterministically across top cues)
  // 4. Custom values signal charge
  // 5. Personal context charge
  // 6. Value-driven charge
  // 7. Legacy heritage/region charge
  // 8. Surname-seeded non-mount fallback (never triple-mount, never always star-8)
  const etymologyCharge =
    etymology.confidence !== 'inferred' &&
    (mountainAllowed || etymology.suggestedCharge !== 'triple-mount')
      ? etymology.suggestedCharge
      : undefined;

  const pickedRegionalCharge =
    regionalCharges.length > 0
      ? regionalCharges[seed % Math.min(regionalCharges.length, 3)]
      : undefined;

  const mainCharge: ChargeId =
    answers.preferredCharge ??
    etymologyCharge ??
    pickedRegionalCharge ??
    customSignals.charges[0] ??
    contextCharges[0] ??
    valueCharges[0] ??
    (legacyHeritageCharge && (mountainAllowed || legacyHeritageCharge !== 'triple-mount')
      ? legacyHeritageCharge
      : undefined) ??
    (legacyRegionCharge && (mountainAllowed || legacyRegionCharge !== 'triple-mount')
      ? legacyRegionCharge
      : undefined) ??
    NON_MOUNT_FALLBACK_CHARGES[seed % NON_MOUNT_FALLBACK_CHARGES.length];

  // Supporting flanking charge (context + regional + custom + values — NOT hardcoded peony!)
  const flankingCandidates: ChargeId[] = [
    ...contextCharges,
    ...regionalCharges,
    ...customSignals.charges,
    ...valueCharges,
    ...(rawValues.includes('dienstbaarheid') || rawValues.includes('bescheidenheid')
      ? (['peony', 'rose'] as ChargeId[])
      : []),
    CHIEF_FLANKING_POOL[seed % CHIEF_FLANKING_POOL.length],
    'rose',
    'wheat',
    'key',
    'star-8',
  ];

  const chiefFlankingCharge = pickUniqueCharge(
    flankingCandidates,
    [mainCharge],
    CHIEF_FLANKING_POOL,
    'rose'
  );

  // Center chief charge (only used for chief-triad mountain shields like Eggermont)
  const centerCandidates: ChargeId[] = [
    ...(context.signals.some((s) => s.domain === 'wetenschap') ||
    rawValues.includes('wijsheid')
      ? (['star-8', 'book'] as ChargeId[])
      : []),
    ...contextCharges.filter((c) => c !== chiefFlankingCharge),
    ...valueCharges.filter((c) => c !== chiefFlankingCharge),
    CHIEF_CENTER_POOL[(seed >> 3) % CHIEF_CENTER_POOL.length],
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

  // Motto resolution
  const suggestedMottos = synthesizePersonalMottos(answers, {
    locale,
    count: 3,
  });
  const topMotto = suggestedMottos[0];
  const dutchMotto =
    answers.motto?.trim() ||
    (topMotto ? (locale === 'en' ? topMotto.english : topMotto.dutch) : '');
  const latinMotto =
    answers.mottoLatin?.trim() ||
    (answers.motto?.trim() ? undefined : topMotto?.latin);
  const useLatinMotto = Boolean(answers.useLatinOnRibbon && latinMotto);
  const showMotto = dutchMotto.length > 0;

  const ornaments = answers.preferredOrnaments ?? 'full';

  // Shield shape: vary genuinely across spanish, french, english (flagship mountain -> french)
  const isMountainShield = mainCharge === 'triple-mount' && mountainAllowed;
  const primaryShieldShape: ShieldShape =
    answers.preferredShieldShape ??
    (isMountainShield
      ? 'french'
      : regionalCues[0]?.shieldShape ??
        DIVERSE_SHIELD_SHAPES[(seed >> 4) % DIVERSE_SHIELD_SHAPES.length]);

  const preferredOrdinary: OrdinaryId =
    answers.preferredOrdinary && answers.preferredOrdinary !== 'none'
      ? answers.preferredOrdinary
      : etymology.suggestedOrdinary ??
        regionalCues[0]?.ordinary ??
        context.suggestedOrdinary ??
        (answers.region ? getRegion(answers.region).suggestedOrdinary : undefined) ??
        DIVERSE_ORDINARIES[(seed >> 5) % DIVERSE_ORDINARIES.length];

  const centerMetal: TinctureId =
    primaryMetal === 'zilver' && chiefCenterCharge === 'star-8'
      ? 'goud'
      : accentMetal;

  // =========================================================================
  // PROPOSAL 1 (PRIMARY): Bespoke composition — ZERO universal Eggermont cloning!
  // =========================================================================
  let primaryCandidate: CoatOfArmsConfig;

  if (isMountainShield) {
    // Authentic mountain/hill surname composition (e.g. Eggermont "Steile Berg", Van den Berg)
    primaryCandidate = {
      familyName,
      foundedYear,
      shieldShape: primaryShieldShape,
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
    };
  } else {
    // Diverse non-mountain compositions driven by place/craft/etymology/seed:
    // 0 = Ordinary + charge (e.g. fess-wavy for Lo-Reninge polders, chevron for craft, chief for cities)
    // 1 = Clean plain field with classic three-2-1 or bold single charge
    // 2 = Divided shield (per-pale / per-fess / per-chevron / quarterly / per-bend) with iconic central charge
    // 3 = Plain field with in-chief-two flanking symbols
    const hasExplicitOrdinary =
      Boolean(answers.preferredOrdinary && answers.preferredOrdinary !== 'none') ||
      Boolean(etymology.suggestedOrdinary) ||
      Boolean(regionalCues[0]?.ordinary);

    const archetype = hasExplicitOrdinary
      ? seed % 3 === 0
        ? 2
        : 0
      : seed % 4;

    if (archetype === 0) {
      // Architectural ordinary + main charge (e.g., Lo-Reninge -> sinopel + fess-wavy + windmill/wheat/oak)
      const ordLayout: ChargeLayout =
        preferredOrdinary === 'chief'
          ? 'with-ordinary'
          : (seed >> 6) % 2 === 0
            ? 'single'
            : 'in-chief-two';
      primaryCandidate = {
        familyName,
        foundedYear,
        shieldShape: primaryShieldShape,
        division: 'plain',
        fieldColor: primaryColour,
        ordinary: preferredOrdinary,
        ordinaryColor: primaryMetal,
        mainCharge,
        chargeColor: primaryMetal,
        chargeLayout: ordLayout,
        chiefCharge:
          ordLayout === 'in-chief-two' || preferredOrdinary === 'chief'
            ? chiefFlankingCharge
            : undefined,
        chiefChargeColor:
          preferredOrdinary === 'chief' ? primaryColour : accentMetal,
        ornaments,
        crestCharge: mainCharge,
        motto: dutchMotto,
        mottoLatin: latinMotto,
        useLatinMotto,
        mottoTranslation: latinMotto ?? dutchMotto,
        showMotto,
      };
    } else if (archetype === 2) {
      // Classic heraldic division (two colours + contrasting metal main charge -> 3 tinctures, score 100!)
      const primaryDivision: DivisionId =
        regionalCues[0]?.division ??
        DIVERSE_DIVISIONS[(seed >> 7) % DIVERSE_DIVISIONS.length];
      primaryCandidate = {
        familyName,
        foundedYear,
        shieldShape: primaryShieldShape,
        division: primaryDivision,
        fieldColor: primaryColour,
        secondaryFieldColor: secondaryColour,
        ordinary: 'none',
        mainCharge,
        chargeColor: primaryMetal,
        chargeLayout: 'single',
        ornaments,
        crestCharge: mainCharge,
        motto: dutchMotto,
        mottoLatin: latinMotto,
        useLatinMotto,
        mottoTranslation: latinMotto ?? dutchMotto,
        showMotto,
      };
    } else if (archetype === 3) {
      // Plain field with main charge + two flanking symbols in chief
      primaryCandidate = {
        familyName,
        foundedYear,
        shieldShape: primaryShieldShape,
        division: 'plain',
        fieldColor: primaryColour,
        ordinary: 'none',
        mainCharge,
        chargeColor: primaryMetal,
        chargeLayout: 'in-chief-two',
        chiefCharge: chiefFlankingCharge,
        chiefChargeColor: accentMetal,
        ornaments,
        crestCharge: mainCharge,
        motto: dutchMotto,
        mottoLatin: latinMotto,
        useLatinMotto,
        mottoTranslation: latinMotto ?? dutchMotto,
        showMotto,
      };
    } else {
      // Classic Flemish-Dutch plain field (three-2-1 for triad-friendly charges, bold single otherwise)
      const cleanLayout: ChargeLayout = TRIAD_FRIENDLY_CHARGES.includes(mainCharge)
        ? 'three-2-1'
        : 'single';
      primaryCandidate = {
        familyName,
        foundedYear,
        shieldShape: primaryShieldShape,
        division: 'plain',
        fieldColor: primaryColour,
        ordinary: 'none',
        mainCharge,
        chargeColor: primaryMetal,
        chargeLayout: cleanLayout,
        ornaments,
        crestCharge: mainCharge,
        motto: dutchMotto,
        mottoLatin: latinMotto,
        useLatinMotto,
        mottoTranslation: latinMotto ?? dutchMotto,
        showMotto,
      };
    }
  }

  const primaryConfig = ensurePerfectProposalConfig(primaryCandidate);

  // =========================================================================
  // PROPOSAL 2 (KLASSIEK): Visually distinct from Proposal 1 (different division/layout/palette)
  // =========================================================================
  const altShape2: ShieldShape =
    answers.preferredShieldShape === 'lozenge'
      ? 'lozenge'
      : primaryConfig.shieldShape === 'spanish'
        ? 'english'
        : 'spanish';

  let soberCandidate: CoatOfArmsConfig;
  if (isMountainShield) {
    // Keep Eggermont / mountain Proposal 2 classic 2-tincture sober shield
    soberCandidate = {
      familyName,
      foundedYear,
      shieldShape: altShape2,
      division: 'plain',
      fieldColor: primaryColour,
      ordinary: 'none',
      mainCharge,
      chargeColor: primaryMetal,
      chargeLayout: 'single',
      ornaments,
      crestCharge: mainCharge,
      motto: dutchMotto,
      mottoLatin: latinMotto,
      useLatinMotto,
      mottoTranslation: latinMotto ?? dutchMotto,
      showMotto,
    };
  } else if (primaryConfig.division === 'plain') {
    // Proposal 1 is plain -> Proposal 2 showcases a classic divided shield OR contrasting 2-tincture triad!
    const useDivided = primaryConfig.ordinary !== 'none' || seed % 2 === 0;
    const altDivision: DivisionId =
      regionalCues[0]?.division ??
      DIVERSE_DIVISIONS[(seed >> 8) % DIVERSE_DIVISIONS.length];
    const altMetal2: TinctureId = getPreferredContrastTincture(secondaryColour);
    soberCandidate = useDivided
      ? {
          familyName,
          foundedYear,
          shieldShape: altShape2,
          division: altDivision,
          fieldColor: primaryColour,
          secondaryFieldColor: secondaryColour,
          ordinary: 'none',
          mainCharge,
          chargeColor: primaryMetal,
          chargeLayout: 'single',
          ornaments,
          crestCharge: mainCharge,
          motto: dutchMotto,
          mottoLatin: latinMotto,
          useLatinMotto,
          mottoTranslation: latinMotto ?? dutchMotto,
          showMotto,
        }
      : {
          familyName,
          foundedYear,
          shieldShape: altShape2,
          division: 'plain',
          fieldColor: secondaryColour,
          ordinary: 'none',
          mainCharge,
          chargeColor: altMetal2,
          chargeLayout: TRIAD_FRIENDLY_CHARGES.includes(mainCharge)
            ? 'three-2-1'
            : 'single',
          ornaments,
          crestCharge: mainCharge,
          motto: dutchMotto,
          mottoLatin: latinMotto,
          useLatinMotto,
          mottoTranslation: latinMotto ?? dutchMotto,
          showMotto,
        };
  } else {
    // Proposal 1 is divided -> Proposal 2 is a pure, sober 2-tincture plain shield in contrasting colour!
    const altMetal2 = getPreferredContrastTincture(secondaryColour);
    soberCandidate = {
      familyName,
      foundedYear,
      shieldShape: altShape2,
      division: 'plain',
      fieldColor: secondaryColour,
      ordinary: 'none',
      mainCharge,
      chargeColor: altMetal2,
      chargeLayout: TRIAD_FRIENDLY_CHARGES.includes(mainCharge)
        ? 'three-2-1'
        : 'single',
      ornaments,
      crestCharge: mainCharge,
      motto: dutchMotto,
      mottoLatin: latinMotto,
      useLatinMotto,
      mottoTranslation: latinMotto ?? dutchMotto,
      showMotto,
    };
  }

  const soberConfig = ensurePerfectProposalConfig(soberCandidate);

  // =========================================================================
  // PROPOSAL 3 (HERAUTSTUK): Distinct architectural ordinary + complementary palette
  // =========================================================================
  const altOrdinaries = DIVERSE_ORDINARIES.filter(
    (o) => o !== primaryConfig.ordinary
  );
  const chosenOrdinary: OrdinaryId =
    primaryConfig.ordinary === 'none'
      ? preferredOrdinary
      : altOrdinaries[(seed >> 9) % altOrdinaries.length] ?? 'chevron';

  const altField3: TinctureId = isMountainShield
    ? primaryColour
    : primaryConfig.fieldColor === secondaryColour
      ? DIVERSE_COLOURS.find(
          (c) => c !== primaryConfig.fieldColor && c !== soberConfig.fieldColor
        ) ?? 'sabel'
      : secondaryColour;

  const altMetal3: TinctureId = isMountainShield
    ? primaryMetal
    : getPreferredContrastTincture(altField3);

  const altShape3: ShieldShape =
    answers.preferredShieldShape === 'lozenge'
      ? 'lozenge'
      : DIVERSE_SHIELD_SHAPES.find(
          (s) => s !== primaryConfig.shieldShape && s !== soberConfig.shieldShape
        ) ?? 'french';

  const ordinaryLayout: ChargeLayout =
    chosenOrdinary === 'chief'
      ? 'with-ordinary'
      : chosenOrdinary === 'cross' || chosenOrdinary === 'pale'
        ? 'single'
        : 'in-chief-two';

  const ordinaryCandidate: CoatOfArmsConfig = {
    familyName,
    foundedYear,
    shieldShape: altShape3,
    division: 'plain',
    fieldColor: altField3,
    ordinary: chosenOrdinary,
    ordinaryColor: altMetal3,
    mainCharge,
    chargeColor: altMetal3,
    chargeLayout: ordinaryLayout,
    chiefCharge:
      ordinaryLayout === 'in-chief-two' || chosenOrdinary === 'chief'
        ? chiefFlankingCharge
        : undefined,
    chiefChargeColor:
      chosenOrdinary === 'chief'
        ? altField3
        : isMountainShield
          ? centerMetal
          : getSecondaryMetal(altMetal3),
    ornaments,
    crestCharge:
      chiefFlankingCharge !== mainCharge && !isMountainShield
        ? chiefFlankingCharge
        : mainCharge,
    motto: dutchMotto,
    mottoLatin: latinMotto,
    useLatinMotto,
    mottoTranslation: latinMotto ?? dutchMotto,
    showMotto,
  };

  const ordinaryConfig = ensurePerfectProposalConfig(ordinaryCandidate);

  // =========================================================================
  // Localized Reasoning & Metadata
  // =========================================================================
  const mainInfo = getCharge(primaryConfig.mainCharge);
  const flankingInfo = getCharge(chiefFlankingCharge);
  const centerInfo = getCharge(chiefCenterCharge);
  const ordinaryInfo = getOrdinary(chosenOrdinary);
  const fieldInfo = getTincture(primaryConfig.fieldColor);
  const soberFieldInfo = getTincture(soberConfig.fieldColor);
  const ordFieldInfo = getTincture(ordinaryConfig.fieldColor);
  const primaryOrdInfo =
    primaryConfig.ordinary !== 'none' ? getOrdinary(primaryConfig.ordinary) : null;
  const primaryDivInfo =
    primaryConfig.division !== 'plain' ? getDivision(primaryConfig.division) : null;

  const isEn = locale === 'en';
  const placeTag = originPlace ? (isEn ? ` rooted in ${originPlace}` : ` met wortels in ${originPlace}`) : '';

  const primaryReasoning = isEn
    ? etymology.confidence !== 'inferred'
      ? `Built on the linguistic root of ${familyName} ("${etymology.literalMeaning}")${placeTag}, uniting ${fieldInfo.englishName.toLowerCase()} with ${getTincture(primaryConfig.chargeColor).englishName.toLowerCase()} in a composition shaped around your craft and family values.`
      : `Tailored to ${familyName}${placeTag}, pairing ${fieldInfo.englishName.toLowerCase()} and ${getTincture(primaryConfig.chargeColor).englishName.toLowerCase()} with symbols drawn from your region, tradition, and chosen virtues.`
    : etymology.confidence !== 'inferred'
      ? primaryConfig.chargeLayout === 'chief-triad'
        ? `Gebouwd op de betekenis van ${familyName} ("${etymology.literalMeaning}") met ${mainInfo.article} ${mainInfo.name.toLowerCase()} in ${getTincture(primaryConfig.chargeColor).name.toLowerCase()} op ${fieldInfo.name.toLowerCase()}, bekroond door twee ${flankingInfo.pluralName.toLowerCase()} ter weerszijden van ${centerInfo.article} ${centerInfo.name.toLowerCase()} als echo van uw verhaal en kernwaarden.`
        : `Gebouwd op de betekenis van ${familyName} ("${etymology.literalMeaning}")${placeTag}: ${mainInfo.article} ${mainInfo.name.toLowerCase()} in ${getTincture(primaryConfig.chargeColor).name.toLowerCase()} op een veld van ${fieldInfo.name.toLowerCase()}${primaryOrdInfo ? ` met ${primaryOrdInfo.blazonNoun}` : primaryDivInfo ? ` (${primaryDivInfo.label.toLowerCase()})` : ''}.`
      : `Afgestemd op het geslacht ${familyName}${placeTag}: een eigen compositie in ${fieldInfo.name.toLowerCase()} en ${getTincture(primaryConfig.chargeColor).name.toLowerCase()} met ${mainInfo.article} ${mainInfo.name.toLowerCase()}${primaryOrdInfo ? ` en ${primaryOrdInfo.blazonNoun}` : primaryDivInfo ? ` op een ${primaryDivInfo.label.toLowerCase()} schild` : ''}, geïnspireerd door uw streek, traditie en kernwaarden.`;

  const proposals: CrestProposal[] = [
    {
      id: 'voorstel',
      style: 'voorstel',
      isPrimary: true,
      title: isEn ? 'Recommended Coat of Arms' : 'Aanbevolen Familiewapen',
      subtitle: isEn
        ? etymology.confidence !== 'inferred'
          ? `Canting on "${etymology.literalMeaning}" with your personal heritage`
          : 'Tailored to your origin, tradition, and family values'
        : etymology.confidence !== 'inferred'
          ? `Sprekend op "${etymology.literalMeaning}" met uw persoonlijke symboliek`
          : originPlace
            ? `Op maat van ${originPlace}, uw traditie en kernwaarden`
            : 'Afgestemd op uw herkomst, traditie en kernwaarden',
      reasoning: primaryReasoning,
      config: primaryConfig,
      blazon: generateBlazon(primaryConfig, locale),
      cantingMatch,
      etymology,
    },
    {
      id: 'klassiek',
      style: 'klassiek',
      isPrimary: false,
      title: isEn
        ? soberConfig.division !== 'plain'
          ? 'Divided & Classic'
          : 'Classical & Restrained'
        : soberConfig.division !== 'plain'
          ? 'Gedeeld & Klassiek'
          : 'Klassiek & Sober',
      subtitle: isEn
        ? soberConfig.division !== 'plain'
          ? 'Two-part heraldic field uniting complementary tinctures'
          : 'Timeless simplicity in two contrasting tinctures'
        : soberConfig.division !== 'plain'
          ? `${getDivision(soberConfig.division).label} schild met heldere hoofdsymboliek`
          : 'Tijdloze eenvoud in twee contrasterende tincturen',
      reasoning: isEn
        ? `A clean, enduring Low Countries interpretation in ${soberFieldInfo.englishName.toLowerCase()} and ${getTincture(soberConfig.chargeColor).englishName.toLowerCase()}, immediately legible from letterpress stationery to signet ring.`
        : `Een tijdloze Vlaams-Nederlandse uitvoering in ${soberFieldInfo.name.toLowerCase()} en ${getTincture(soberConfig.chargeColor).name.toLowerCase()}, waardoor ${mainInfo.article} ${mainInfo.name.toLowerCase()} op elk formaat — van briefhoofd tot zegelring — direct herkenbaar blijft.`,
      config: soberConfig,
      blazon: generateBlazon(soberConfig, locale),
      cantingMatch,
      etymology,
    },
    {
      id: 'herautstuk',
      style: 'herautstuk',
      isPrimary: false,
      title: isEn ? 'Shield with Ordinary' : 'Schild met Herautstuk',
      subtitle: isEn
        ? 'Classical geometric structure paired with your main charge'
        : `Klassieke structuur met ${ordinaryInfo.blazonNoun || 'herautstuk'}`,
      reasoning: isEn
        ? `Pairs a classical geometric ordinary on ${ordFieldInfo.englishName.toLowerCase()} with your primary emblem for unmistakable architectural balance.`
        : `Versterkt het schild in ${ordFieldInfo.name.toLowerCase()} met ${ordinaryInfo.blazonNoun} (${ordinaryInfo.symbolism.charAt(0).toLowerCase()}${ordinaryInfo.symbolism.slice(1)}), in evenwicht met ${mainInfo.article} ${mainInfo.name.toLowerCase()}.`,
      config: ordinaryConfig,
      blazon: generateBlazon(ordinaryConfig, locale),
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
    seed !== undefined ? seededRandom(seed) : () => Math.random();

  const colourPool = COLOURS.map((c) => c.id);
  const metalPool = METALS.map((m) => m.id);
  const divisionPool: DivisionId[] = DIVISIONS.map((d) => d.id);
  const ordinaryPool: OrdinaryId[] = ORDINARIES.map((o) => o.id);
  const shapePool: ShieldShape[] = SHIELD_SHAPES.map((s) => s.id).filter(
    (s) => s !== 'lozenge'
  );
  const chargePool: ChargeId[] = CHARGES.map((c) => c.id).filter(
    (c) => c !== 'triple-mount' || current.mainCharge === 'triple-mount'
  );

  const alternateColours = colourPool.filter((c) => c !== current.fieldColor);
  const fieldColor = pickOne(
    alternateColours.length > 0 ? alternateColours : colourPool,
    rand
  );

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
        : mainCharge === 'triple-mount'
          ? ['single', 'in-chief-two', 'chief-triad']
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
