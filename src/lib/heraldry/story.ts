import { getCharge } from '@/data/charges';
import {
  getDivision,
  getOrdinary,
  getShieldShape,
  getValue,
} from '@/data/surveyOptions';
import { getTincture, isColour, isMetal } from '@/data/tinctures';
import type {
  ChargeId,
  CoatOfArmsConfig,
  DivisionId,
  DossierColorMeaning,
  DossierData,
  DossierElement,
  DossierSymbolDeepMeaning,
  EtymologyAnalysis,
  OrdinaryId,
  ShieldShape,
  SurveyAnswers,
  SymbolismItem,
  SymbolismStory,
  TinctureId,
  ValueId,
} from '@/types/heraldry';
import { generateBlazon, generateShortBlazon, resolveRibbonMotto } from './blazon';
import { detectCantingArms } from './canting';
import { analyzePersonalContext } from './contextAnalyzer';
import { analyzeSurnameEtymology, normalizeSurname } from './etymology';
import { resolveMottoPillars } from './mottoSynthesizer';

const EN_TINCTURE: Record<
  TinctureId,
  {
    commonName: string;
    symbolism: string;
    virtues: [string, string, string];
  }
> = {
  azuur: {
    commonName: 'Blue',
    symbolism:
      'Azure (blue) represents steadfast loyalty, measured wisdom, truth, and enduring connection across generations.',
    virtues: [
      'Loyalty and lasting dependability',
      'Measured wisdom and clear judgement',
      'Quiet strength and love of truth',
    ],
  },
  zilver: {
    commonName: 'White / Silver',
    symbolism:
      'Argent (silver) symbolizes purity of intent, sincerity, service to others, and quiet dignity.',
    virtues: [
      'Purity of intent and character',
      'Sincerity and dignified modesty',
      'Peacefulness and openness',
    ],
  },
  goud: {
    commonName: 'Gold / Yellow',
    symbolism:
      'Or (gold) is the foremost heraldic metal, standing for generosity, clarity of insight, warmth, and the light passed down through a lineage.',
    virtues: [
      'Wisdom and lucid insight',
      'Generosity and warmth',
      'A guiding light for future generations',
    ],
  },
  keel: {
    commonName: 'Red',
    symbolism:
      'Gules (red) is the classical tincture of courage, vitality, resolve, and the will to protect family and community.',
    virtues: [
      'Courage and resolve in challenging times',
      'Protective care for loved ones',
      'Vitality and steadfastness',
    ],
  },
  sinopel: {
    commonName: 'Green',
    symbolism:
      'Vert (green) expresses hope for the future, independence of spirit, growth, and deep roots in land and nature.',
    virtues: [
      'Growth, renewal, and forward vision',
      'Freedom and an open horizon',
      'Deep connection to land and nature',
    ],
  },
  sabel: {
    commonName: 'Black',
    symbolism:
      'Sable (black) embodies integrity, prudence, constancy, and quiet depth of character.',
    virtues: [
      'Unwavering integrity and honesty',
      'Constancy and self-discipline',
      'Depth of character and quiet dignity',
    ],
  },
  purper: {
    commonName: 'Purple',
    symbolism:
      'Purpure (purple) conveys sovereignty of mind, creative vision, refinement, and enduring distinction.',
    virtues: [
      'Creative imagination and craft',
      'Refinement and quiet distinction',
      'Independent judgement and poise',
    ],
  },
};

const EN_CHARGE: Record<
  ChargeId,
  {
    name: string;
    pluralName: string;
    article: string;
    shortMeaning: string;
    symbolism: string;
  }
> = {
  lion: {
    name: 'Lion',
    pluralName: 'Lions',
    article: 'a',
    shortMeaning: 'Courage, protection & decisive leadership',
    symbolism:
      'The lion rampant is the oldest and most storied heraldic beast of the Low Countries, symbolizing courage, vigilance, and resolute leadership.',
  },
  eagle: {
    name: 'Eagle',
    pluralName: 'Eagles',
    article: 'an',
    shortMeaning: 'Broad vision, freedom & elevated mind',
    symbolism:
      'With wings displayed, the heraldic eagle embodies sharp perspective, independence, and the capacity to rise above the immediate horizon.',
  },
  swan: {
    name: 'Swan',
    pluralName: 'Swans',
    article: 'a',
    shortMeaning: 'Grace, fidelity & artistry',
    symbolism:
      'Cherished in civic heraldry across Flanders and the Netherlands, the swan signifies lifelong fidelity, harmony, eloquence, and artistic sensibility.',
  },
  stag: {
    name: 'Stag',
    pluralName: 'Stags',
    article: 'a',
    shortMeaning: 'Kinship with nature, poise & renewal',
    symbolism:
      'The stag unites grace with watchful strength; its annually renewed antlers symbolize vitality and deep roots in woodland and heath.',
  },
  oak: {
    name: 'Oak',
    pluralName: 'Oaks',
    article: 'an',
    shortMeaning: 'Deep roots, endurance & generations',
    symbolism:
      'The uprooted oak stands for a firmly grounded lineage that weathers storms and shelters future generations.',
  },
  wheat: {
    name: 'Wheat Garb',
    pluralName: 'Wheat Garbs',
    article: 'a',
    shortMeaning: 'Abundance, diligence & unity',
    symbolism:
      'Bound together, the wheat garb represents the harvest of shared effort: many stalks united into sustenance, prosperity, and solidarity.',
  },
  rose: {
    name: 'Heraldic Rose',
    pluralName: 'Heraldic Roses',
    article: 'a',
    shortMeaning: 'Grace, affection & quiet honour',
    symbolism:
      'The five-petalled heraldic rose expresses refinement, enduring affection, and quiet nobility of character.',
  },
  peony: {
    name: 'Peony',
    pluralName: 'Peonies',
    article: 'a',
    shortMeaning: 'Healing, care & quiet honour',
    symbolism:
      'Named after Paeon, physician of antiquity, the peony embodies dedicated care, healing, modesty, and flourishing family bonds.',
  },
  'fleur-de-lis': {
    name: 'Fleur-de-lis',
    pluralName: 'Fleurs-de-lis',
    article: 'a',
    shortMeaning: 'Light, heritage & refined craft',
    symbolism:
      'The stylised fleur-de-lis is a classic emblem of clarity, devotion to craft, and European cultural continuity.',
  },
  'triple-mount': {
    name: 'Triple Mount',
    pluralName: 'Triple Mounts',
    article: 'a',
    shortMeaning: 'Firm foundation, elevation & permanence',
    symbolism:
      'The heraldic triple mount represents unshakeable ground, quiet ascent, and a lasting landmark for the family name.',
  },
  ship: {
    name: 'Sailing Ship',
    pluralName: 'Sailing Ships',
    article: 'a',
    shortMeaning: 'Enterprise, voyage & open horizons',
    symbolism:
      'The three-masted ship honours maritime heritage, courage to chart new courses, and steady navigation through changing winds.',
  },
  anchor: {
    name: 'Anchor',
    pluralName: 'Anchors',
    article: 'an',
    shortMeaning: 'Steadfastness, hope & safe harbour',
    symbolism:
      'The anchor symbolizes reliability, grounded hope, and the quiet reassurance of a steady home port.',
  },
  tower: {
    name: 'Tower',
    pluralName: 'Towers',
    article: 'a',
    shortMeaning: 'Protection, permanence & stewardship',
    symbolism:
      'The stone tower stands for watchfulness, enduring architecture, and a household built to shelter generations.',
  },
  bridge: {
    name: 'Bridge',
    pluralName: 'Bridges',
    article: 'a',
    shortMeaning: 'Connection, trust & crossing divides',
    symbolism:
      'The arched bridge represents the art of bringing people, shores, and generations together with lasting strength.',
  },
  windmill: {
    name: 'Windmill',
    pluralName: 'Windmills',
    article: 'a',
    shortMeaning: 'Ingenuity, craft & steady industry',
    symbolism:
      'Iconic to the Low Countries, the windmill honours skilled craftsmanship, resilience, and turning natural forces into shared livelihood.',
  },
  key: {
    name: 'Key',
    pluralName: 'Keys',
    article: 'a',
    shortMeaning: 'Trust, knowledge & stewardship',
    symbolism:
      'The heraldic key signifies trustworthiness, stewardship of what matters most, and the opening of new insight.',
  },
  'star-8': {
    name: 'Eight-Pointed Star',
    pluralName: 'Eight-Pointed Stars',
    article: 'an',
    shortMeaning: 'Guidance, clarity & orientation',
    symbolism:
      'In classical heraldry, the eight-pointed star acts as a compass and beacon—its eight rays signifying clear insight and forward direction.',
  },
  crown: {
    name: 'Crown',
    pluralName: 'Crowns',
    article: 'a',
    shortMeaning: 'Dignity, mastery & responsibility',
    symbolism:
      'The heraldic crown denotes mastery of one’s craft, moral responsibility, and quiet distinction.',
  },
  book: {
    name: 'Open Book',
    pluralName: 'Open Books',
    article: 'an',
    shortMeaning: 'Learning, scholarship & wisdom',
    symbolism:
      'The open book celebrates intellectual curiosity, teaching, and the passing down of knowledge and family memory.',
  },
};

const EN_SHIELD_SHAPE: Record<ShieldShape, string> = {
  french: 'French Shield',
  spanish: 'Spanish Shield',
  english: 'Heater Shield',
  lozenge: 'Lozenge Shield',
};

const EN_DIVISION: Record<
  DivisionId,
  { label: string; description: string }
> = {
  plain: {
    label: 'Plain Field',
    description:
      'The purest and most legible field: a single unified ground letting the primary emblem speak clearly.',
  },
  'per-pale': {
    label: 'Party per Pale',
    description:
      'A vertical division uniting two traditions, lineages, or guiding values side by side.',
  },
  'per-fess': {
    label: 'Party per Fess',
    description:
      'A horizontal division evoking land and sky, offering calm structural balance.',
  },
  quarterly: {
    label: 'Quarterly',
    description:
      'A stately four-part division traditionally uniting multiple family branches, regions, or virtues.',
  },
  'per-bend': {
    label: 'Party per Bend',
    description:
      'A dynamic diagonal division suggesting momentum, enterprise, and forward direction.',
  },
  'per-chevron': {
    label: 'Party per Chevron',
    description:
      'A gable-shaped division evoking shelter, craftsmanship, and upward resolve.',
  },
};

const EN_ORDINARY: Record<
  OrdinaryId,
  { label: string; subtitle: string; symbolism: string }
> = {
  none: {
    label: 'No Ordinary',
    subtitle: 'Open field around the primary charge',
    symbolism: 'Simplicity and immediate legibility.',
  },
  fess: {
    label: 'Fess',
    subtitle: 'Horizontal band across the center',
    symbolism: 'The fess stands for steadfastness, honour, and protective strength.',
  },
  'fess-wavy': {
    label: 'Fess Wavy',
    subtitle: 'Heraldic river or sea band',
    symbolism: 'The wavy fess recalls rivers, waterways, and maritime heritage.',
  },
  pale: {
    label: 'Pale',
    subtitle: 'Vertical central band',
    symbolism: 'The pale symbolizes uprightness, justice, and dependable support.',
  },
  chevron: {
    label: 'Chevron',
    subtitle: 'Rafter-shaped band — craft & household',
    symbolism: 'The chevron represents architecture, protection of the home, and faithful perseverance.',
  },
  bend: {
    label: 'Bend',
    subtitle: 'Diagonal band across the shield',
    symbolism: 'The bend denotes enterprise, protection, and steady course.',
  },
  cross: {
    label: 'Cross',
    subtitle: 'Classical upright heraldic cross',
    symbolism: 'The cross signifies conviction, service, and clear bearings in life.',
  },
  chief: {
    label: 'Chief',
    subtitle: 'Honourable band across the upper third',
    symbolism: 'The chief represents stewardship, wisdom, and clear perspective.',
  },
};

const EN_VALUE: Record<ValueId, { label: string; subtitle: string }> = {
  dienstbaarheid: { label: 'Service', subtitle: 'Care, dedication & presence' },
  standvastigheid: { label: 'Steadfastness', subtitle: 'Loyalty, perseverance & firm ground' },
  wijsheid: { label: 'Wisdom', subtitle: 'Insight, inquiry & measured judgement' },
  bescheidenheid: { label: 'Modesty', subtitle: 'Simplicity, sincerity & quiet dignity' },
  verbondenheid: { label: 'Connection', subtitle: 'Family bond, warmth & building bridges' },
  moed: { label: 'Courage', subtitle: 'Resolve, protection & initiative' },
  creativiteit: { label: 'Creativity', subtitle: 'Imagination, craft & renewal' },
  vrijheid: { label: 'Freedom', subtitle: 'Broad view, independence & open horizon' },
  integriteit: { label: 'Integrity', subtitle: 'Honesty, fairness & keeping one’s word' },
};

function getEnTincture(id: TinctureId) {
  return EN_TINCTURE[id] ?? EN_TINCTURE.azuur;
}

function getEnCharge(id: ChargeId) {
  return EN_CHARGE[id] ?? EN_CHARGE.lion;
}

function getEnShieldShape(id: ShieldShape): string {
  return EN_SHIELD_SHAPE[id] ?? EN_SHIELD_SHAPE.french;
}

function getEnDivision(id: DivisionId) {
  return EN_DIVISION[id] ?? EN_DIVISION.plain;
}

function getEnOrdinary(id: OrdinaryId) {
  return EN_ORDINARY[id] ?? EN_ORDINARY.none;
}

function getEnValue(id: ValueId) {
  return EN_VALUE[id] ?? EN_VALUE[getValue(id).id] ?? EN_VALUE.dienstbaarheid;
}

export interface DossierOptions {
  locale?: 'nl' | 'en';
  aiEtymology?: EtymologyAnalysis | null;
}

function resolveDossierEtymology(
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
  return matchesFamily && matchesLocale ? aiEtymology : local;
}

function getCleanCustomValues(answers?: Partial<SurveyAnswers>): string[] {
  if (!Array.isArray(answers?.customValues)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of answers.customValues) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(trimmed);
    }
  }
  return clean;
}

/**
 * Computes a deterministic 32-bit FNV-1a hash as a 4-char uppercase hex suffix.
 */
function shortStableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
}

function extractInitials(familyName: string): string {
  const words = familyName
    .trim()
    .replace(/[^a-zA-ZÀ-ÿ\s-]/g, '')
    .split(/[\s-]+/)
    .filter(Boolean);

  if (words.length === 0) return 'WAP';
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

/**
 * Generates a deterministic archival reference code like `WP-2026-EGG-4F2A`.
 */
export function generateCrestReferenceId(config: CoatOfArmsConfig): string {
  const year =
    config.foundedYear && /^\d{4}$/.test(config.foundedYear.trim())
      ? config.foundedYear.trim()
      : '2026';
  const safeFamilyName = (config.familyName ?? '').trim();
  const safeMotto = (config.motto ?? '').trim();
  const initials = extractInitials(safeFamilyName);
  const fingerprint = [
    safeFamilyName.toLowerCase(),
    config.shieldShape,
    config.division,
    config.fieldColor,
    config.secondaryFieldColor ?? '',
    config.ordinary,
    config.ordinaryColor ?? '',
    config.mainCharge,
    config.chargeColor,
    config.chargeLayout,
    config.chiefCharge ?? '',
    config.chiefChargeColor ?? '',
    config.chiefCenterCharge ?? '',
    config.chiefCenterChargeColor ?? '',
    config.ornaments,
    safeMotto.toLowerCase(),
    config.useLatinMotto ? 'la' : 'nl',
  ].join('|');

  return `WP-${year}-${initials}-${shortStableHash(fingerprint)}`;
}

function collectUsedTincturesWithRoles(
  config: CoatOfArmsConfig,
  locale: 'nl' | 'en' = 'nl'
): Array<{ tincture: TinctureId; role: string }> {
  const isEn = locale === 'en';
  const rolesByTincture = new Map<TinctureId, string[]>();

  const add = (t: TinctureId | undefined, role: string) => {
    if (!t) return;
    const existing = rolesByTincture.get(t) ?? [];
    if (!existing.includes(role)) {
      existing.push(role);
    }
    rolesByTincture.set(t, existing);
  };

  add(config.fieldColor, isEn ? 'Shield Field' : 'Schildveld');
  if (config.division !== 'plain' && config.secondaryFieldColor) {
    add(config.secondaryFieldColor, isEn ? 'Field Division' : 'Schildverdeling');
  }
  if (config.ordinary !== 'none' && config.ordinaryColor) {
    add(
      config.ordinaryColor,
      isEn ? getEnOrdinary(config.ordinary).label : getOrdinary(config.ordinary).label
    );
  }
  add(
    config.chargeColor,
    isEn ? getEnCharge(config.mainCharge).name : getCharge(config.mainCharge).name
  );

  if (config.chargeLayout === 'chief-triad') {
    const flank = config.chiefCharge ?? 'peony';
    const center = config.chiefCenterCharge ?? 'star-8';
    add(
      config.chiefChargeColor ?? config.chargeColor,
      isEn ? getEnCharge(flank).pluralName : getCharge(flank).pluralName
    );
    add(
      config.chiefCenterChargeColor ?? 'goud',
      isEn ? getEnCharge(center).name : getCharge(center).name
    );
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    add(
      config.chiefChargeColor ?? config.chargeColor,
      isEn
        ? getEnCharge(config.chiefCharge).pluralName
        : getCharge(config.chiefCharge).pluralName
    );
  }

  return Array.from(rolesByTincture.entries()).map(([tincture, roles]) => ({
    tincture,
    role: roles.join(' & '),
  }));
}

function buildDeepSymbolParagraphs(
  chargeId: ChargeId,
  tinctureId: TinctureId,
  role: 'main' | 'flanking' | 'center',
  familyName: string,
  etymology: ReturnType<typeof analyzeSurnameEtymology>,
  answers?: Partial<SurveyAnswers>,
  locale: 'nl' | 'en' = 'nl'
): string[] {
  const info = getCharge(chargeId);
  const tincture = getTincture(tinctureId);
  const place = answers?.originPlace?.trim();
  const craft = answers?.craftOrTradition?.trim();
  const story = answers?.familyStory?.trim();
  const customValues = getCleanCustomValues(answers);
  const isEn = locale === 'en';

  const paragraphs: string[] = [];

  if (isEn) {
    const enCharge = getEnCharge(chargeId);
    if (
      role === 'main' &&
      etymology.confidence !== 'inferred' &&
      etymology.suggestedCharge === chargeId
    ) {
      paragraphs.push(
        `As a canting central emblem in ${tincture.englishName.toLowerCase()}, the ${enCharge.name.toLowerCase()} directly translates the meaning of the surname ${familyName} ("${etymology.literalMeaning}"). ${enCharge.symbolism}`
      );
    } else if (chargeId === 'peony') {
      paragraphs.push(
        `Named after Paeon, the physician of antiquity, the peony in ${tincture.englishName.toLowerCase()} seeded gold embodies dedicated care, healing, quiet honour, and flourishing family bonds.`
      );
    } else if (chargeId === 'star-8') {
      paragraphs.push(
        `In classical heraldry, the eight-pointed star in ${tincture.englishName.toLowerCase()} serves as a beacon and compass — its eight rays signifying clear insight, orientation, and forward vision.`
      );
    } else {
      paragraphs.push(
        `The ${enCharge.name.toLowerCase()} in ${tincture.englishName.toLowerCase()} is a classic emblem of ${enCharge.shortMeaning.toLowerCase()}. ${enCharge.symbolism}`
      );
    }

    const contextPieces = [
      place ? `ancestral ties to ${place}` : '',
      craft ? `the family tradition of ${craft}` : '',
      customValues.length > 0
        ? `personal family values such as ${customValues.join(', ')}`
        : '',
    ].filter(Boolean);

    if (contextPieces.length > 0) {
      paragraphs.push(
        `For the ${familyName} family, it weaves together ${contextPieces.join(' and ')} into an enduring mark meant to be passed down across generations.`
      );
    } else if (story) {
      paragraphs.push(
        `Shaped around your family story ("${story.slice(0, 140)}${story.length > 140 ? '…' : ''}"), it carries a personal layer beyond generic heraldic ornament.`
      );
    } else if (role === 'flanking') {
      paragraphs.push(
        `Placed symmetrically in chief, the two ${enCharge.pluralName.toLowerCase()} frame the upper shield and bring balance, proportion, and ${enCharge.shortMeaning.toLowerCase()} to the ${familyName} arms.`
      );
    } else if (role === 'center') {
      paragraphs.push(
        `Crowning the chief above the primary charge, the ${enCharge.name.toLowerCase()} gathers the layers of the coat of arms into one clear beacon for future generations of ${familyName}.`
      );
    } else {
      paragraphs.push(
        `Balanced within the shield composition, it serves as the lasting visual signature of the ${familyName} lineage.`
      );
    }

    return paragraphs;
  }

  // Paragraph 1: Historical heraldic meaning & visual form
  if (role === 'main' && etymology.confidence !== 'inferred' && etymology.suggestedCharge === chargeId) {
    paragraphs.push(
      `Als sprekend hoofdfiguur vertaalt ${info.article} ${info.name.toLowerCase()} in ${tincture.name.toLowerCase()} rechtstreeks de betekenis van de familienaam ${familyName} ("${etymology.literalMeaning}"). ${info.symbolism}`
    );
  } else if (chargeId === 'peony') {
    paragraphs.push(
      `De pioen (Paeonia) dankt haar naam aan Paeon, de geneesheer uit de oudheid. In ${tincture.name.toLowerCase()} met gouden hart belichaamt zij toegewijde zorg, geneeskunde, bescheiden eerbaarheid en bloeiende familiebanden.`
    );
  } else if (chargeId === 'star-8') {
    paragraphs.push(
      `De achtpuntige ster in ${tincture.name.toLowerCase()} functioneert in de klassieke heraldiek als lichtbaken en kompas. Haar acht stralen staan voor helder inzicht, oriëntatie en toekomstgerichtheid over alle windstreken heen.`
    );
  } else {
    paragraphs.push(
      `${info.name} in ${tincture.name.toLowerCase()} is een krachtig teken van ${info.shortMeaning.toLowerCase()}. ${info.symbolism}`
    );
  }

  const customSuffix =
    customValues.length > 0
      ? ` Ook de eigen familiewaarden (${customValues.join(', ')}) klinken hierin door.`
      : '';

  // Paragraph 2: Personal connection weaving in originPlace, craftOrTradition, customValues, and familyStory
  if (role === 'main') {
    if (place && craft) {
      paragraphs.push(
        `Voor het geslacht ${familyName} verbindt dit centrale beeld de wortels in ${place} met de familietraditie van ${craft}. Zo blijft de visuele kern van het schild onlosmakelijk verbonden met zowel herkomst als roeping.${customSuffix}`
      );
    } else if (place) {
      paragraphs.push(
        `Voor de familie ${familyName} verankert dit centrale motief de band met ${place} in een blijvend herkenbaar familiewapen dat door generaties heen zijn kracht behoudt.${customSuffix}`
      );
    } else if (craft) {
      paragraphs.push(
        `Binnen het familiewapen ${familyName} geeft ${info.article} ${info.name.toLowerCase()} een waardige heraldische vorm aan de traditie van ${craft}.${customSuffix}`
      );
    } else if (story) {
      paragraphs.push(
        `In samenhang met het eigen familieverhaal ("${story.slice(0, 140)}${story.length > 140 ? '…' : ''}") draagt dit hoofdsymbool een persoonlijke laag die verder reikt dan algemene heraldische vorm.${customSuffix}`
      );
    } else {
      paragraphs.push(
        `Geplaatst in het hart van het schild vormt ${info.article} ${info.name.toLowerCase()} het blijvende herkenningsteken van de familie ${familyName}.${customSuffix}`
      );
    }
  } else if (role === 'flanking') {
    if (craft) {
      paragraphs.push(
        `In het schildhoofd flankeren twee ${info.pluralName.toLowerCase()} het centrale baken als rechtstreekse verwijzing naar ${craft}${place ? ` in en rond ${place}` : ''}. De symmetrische plaatsing drukt balans, zorgvuldigheid en wederkerigheid uit.`
      );
    } else if (story) {
      paragraphs.push(
        `De twee flankerende ${info.pluralName.toLowerCase()} in het schildhoofd verweven het persoonlijke familieverhaal met het hoofdsymbool en brengen harmonie en rust in de bovenzijde van het schild.`
      );
    } else {
      paragraphs.push(
        `De twee ${info.pluralName.toLowerCase()} aan weerszijden van het schildhoofd ondersteunen de hoofdfiguur en symboliseren ${info.shortMeaning.toLowerCase()} binnen de familie.`
      );
    }
  } else {
    // Center chief beacon
    if (story) {
      paragraphs.push(
        `Als centraal teken in het schildhoofd — en herhaald in het helmteken — brengt ${info.article} ${info.name.toLowerCase()} de geest van het familieverhaal samen: "${story.slice(0, 160)}${story.length > 160 ? '…' : ''}".`
      );
    } else if (place || craft) {
      const contextBits = [place, craft].filter(Boolean).join(' en ');
      paragraphs.push(
        `Op het hoogste punt van het schild verbindt ${info.article} ${info.name.toLowerCase()} het verleden met de toekomst en verlicht zij het pad van de familie vanuit ${contextBits}.`
      );
    } else {
      paragraphs.push(
        `Centraal boven de hoofdfiguur verenigt ${info.article} ${info.name.toLowerCase()} de verschillende lagen van het wapen tot één helder kompas voor komende generaties.`
      );
    }
  }

  return paragraphs;
}

/**
 * Generates the complete 7-section editorial DossierData (inspired by classical Flemish family dossiers):
 * 1. Title & Overview metadata
 * 2. Surname Etymology (morpheme breakdown & linguistic origin)
 * 3. Heraldic Structure (numbered elements 1..5)
 * 4. Tincture Symbolism (each color + 3 tailored virtue bullets)
 * 5. Deep Symbolism (each charge with medallion data & personal context paragraphs)
 * 6. Motto Philosophy (Dutch + optional Latin + 3 pillars)
 * 7. Official Dutch Blazon
 */
export function generateDossier(
  config: CoatOfArmsConfig,
  answers?: Partial<SurveyAnswers>,
  options?: DossierOptions
): DossierData {
  const locale = options?.locale ?? 'nl';
  const familyName = (config.familyName ?? '').trim() || (locale === 'en' ? 'Your Family' : 'Uw Familie');
  const referenceId = generateCrestReferenceId(config);
  const etymology = resolveDossierEtymology(
    familyName,
    locale,
    options?.aiEtymology
  );
  const context = analyzePersonalContext(answers ?? {});
  const customValues = getCleanCustomValues(answers);

  const fieldTincture = getTincture(config.fieldColor);
  const secondaryTincture =
    config.division !== 'plain' && config.secondaryFieldColor
      ? getTincture(config.secondaryFieldColor)
      : null;
  const mainInfo = getCharge(config.mainCharge);
  const mainTincture = getTincture(config.chargeColor);
  const shapeInfo = getShieldShape(config.shieldShape);
  const divisionInfo = getDivision(config.division);
  const ordinaryInfo =
    config.ordinary !== 'none' ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture =
    config.ordinary !== 'none' && config.ordinaryColor
      ? getTincture(config.ordinaryColor)
      : null;

  // Determine mantling tinctures for element 4
  const mantlingColour = isColour(config.fieldColor)
    ? fieldTincture
    : isColour(config.chargeColor)
      ? mainTincture
      : getTincture('azuur');
  const mantlingMetal = isMetal(config.chargeColor)
    ? mainTincture
    : isMetal(config.fieldColor)
      ? fieldTincture
      : getTincture('zilver');

  const isEn = locale === 'en';
  const enFieldTincture = getEnTincture(config.fieldColor);
  const enMainCharge = getEnCharge(config.mainCharge);
  const enDivision = getEnDivision(config.division);
  const enOrdinary = config.ordinary !== 'none' ? getEnOrdinary(config.ordinary) : null;

  // Numbered Heraldic Elements (1..5)
  const elements: DossierElement[] = [];

  // 1. Veld / Field
  elements.push({
    number: 1,
    category: 'veld',
    title: isEn
      ? secondaryTincture
        ? `${enDivision.label} of ${fieldTincture.englishName} and ${secondaryTincture.englishName}`
        : `Field of ${fieldTincture.englishName}`
      : secondaryTincture
        ? `${divisionInfo.label} van ${fieldTincture.name} en ${secondaryTincture.name}`
        : `Veld van ${fieldTincture.name}`,
    subtitle: isEn
      ? `${getEnShieldShape(config.shieldShape)} — ${enFieldTincture.commonName}`
      : `${shapeInfo.label} — ${fieldTincture.commonName}`,
    description: isEn
      ? secondaryTincture
        ? `${enDivision.description} The pairing of ${fieldTincture.englishName.toLowerCase()} and ${secondaryTincture.englishName.toLowerCase()} anchors the entire shield.`
        : enFieldTincture.symbolism
      : secondaryTincture
        ? `${divisionInfo.description} Het samenspel van ${fieldTincture.name.toLowerCase()} en ${secondaryTincture.name.toLowerCase()} draagt het volledige schild.`
        : fieldTincture.symbolism,
  });

  // 2. Hoofdfiguur / Primary Charge
  elements.push({
    number: 2,
    category: 'hoofdfiguur',
    title: isEn
      ? `${enMainCharge.name} of ${mainTincture.englishName}`
      : `${mainInfo.name} van ${mainTincture.name}`,
    subtitle:
      etymology.confidence !== 'inferred' &&
      etymology.suggestedCharge === config.mainCharge
        ? isEn
          ? `Canting on "${etymology.literalMeaning}"`
          : `Sprekend op "${etymology.literalMeaning}"`
        : isEn
          ? enMainCharge.shortMeaning
          : mainInfo.shortMeaning,
    description: isEn
      ? etymology.confidence !== 'inferred' &&
        etymology.suggestedCharge === config.mainCharge
        ? `The ${enMainCharge.name.toLowerCase()} directly translates the family name ${familyName} ("${etymology.literalMeaning}"). ${enMainCharge.symbolism}`
        : enMainCharge.symbolism
      : etymology.confidence !== 'inferred' &&
          etymology.suggestedCharge === config.mainCharge
        ? `${mainInfo.name} verbeeldt rechtstreeks de naam ${familyName} ("${etymology.literalMeaning}"). ${mainInfo.symbolism}`
        : mainInfo.symbolism,
  });

  // 3. Schildhoofd / Begeleiding / Herautstuk
  if (config.chargeLayout === 'chief-triad') {
    const flankId = config.chiefCharge ?? 'peony';
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const flankInfo = getCharge(flankId);
    const flankEn = getEnCharge(flankId);
    const flankTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    const centerInfo = getCharge(centerId);
    const centerEn = getEnCharge(centerId);
    const centerTincture = getTincture(config.chiefCenterChargeColor ?? 'goud');

    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: isEn
        ? `Chief with ${flankEn.pluralName.toLowerCase()} & ${centerEn.name.toLowerCase()}`
        : `Schildhoofd met ${flankInfo.pluralName.toLowerCase()} & ${centerInfo.name.toLowerCase()}`,
      subtitle: isEn
        ? `Two ${flankEn.pluralName.toLowerCase()} of ${flankTincture.englishName.toLowerCase()} flanking ${centerEn.article} ${centerEn.name.toLowerCase()} of ${centerTincture.englishName.toLowerCase()}`
        : `Twee ${flankInfo.pluralName.toLowerCase()} van ${flankTincture.name.toLowerCase()} rond ${centerInfo.article} ${centerInfo.name.toLowerCase()} van ${centerTincture.name.toLowerCase()}`,
      description: isEn
        ? `Above the primary charge, the chief unites two flanking ${flankEn.pluralName.toLowerCase()} (${flankEn.shortMeaning.toLowerCase()}) around a central ${centerEn.name.toLowerCase()} (${centerEn.shortMeaning.toLowerCase()}).`
        : `Boven de hoofdfiguur verenigt het schildhoofd twee flankerende ${flankInfo.pluralName.toLowerCase()} (${flankInfo.shortMeaning.toLowerCase()}) met centraal ${centerInfo.article} ${centerInfo.name.toLowerCase()} (${centerInfo.shortMeaning.toLowerCase()})${
            context.signals[0]
              ? ` — geïnspireerd door ${context.signals[0].narrativeCue}`
              : ''
          }.`,
    });
  } else if (ordinaryInfo && ordinaryTincture && enOrdinary) {
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: isEn
        ? `${enOrdinary.label} of ${ordinaryTincture.englishName}`
        : `${ordinaryInfo.label} van ${ordinaryTincture.name}`,
      subtitle: isEn ? enOrdinary.subtitle : ordinaryInfo.subtitle,
      description: isEn
        ? `${enOrdinary.symbolism} Rendered in ${ordinaryTincture.englishName.toLowerCase()}, this classical ordinary brings geometry and structural balance to the shield.`
        : `${ordinaryInfo.symbolism} Uitgevoerd in ${ordinaryTincture.name.toLowerCase()} zorgt dit klassieke herautstuk voor structuur en balans op het schild.`,
    });
  } else if (config.chargeLayout === 'in-chief-two' && config.chiefCharge) {
    const chiefInfo = getCharge(config.chiefCharge);
    const chiefEn = getEnCharge(config.chiefCharge);
    const chiefTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: isEn
        ? `Two ${chiefEn.pluralName.toLowerCase()} of ${chiefTincture.englishName}`
        : `Twee ${chiefInfo.pluralName.toLowerCase()} van ${chiefTincture.name}`,
      subtitle: isEn ? 'Accompaniment in chief' : 'Begeleiding in het schildhoofd',
      description: isEn
        ? `Along the upper band of the shield, two ${chiefEn.pluralName.toLowerCase()} accompany the primary charge as an emblem of ${chiefEn.shortMeaning.toLowerCase()}.`
        : `In de bovenzijde van het schild begeleiden twee ${chiefInfo.pluralName.toLowerCase()} de hoofdfiguur als teken van ${chiefInfo.shortMeaning.toLowerCase()}.`,
    });
  } else {
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: isEn
        ? config.chargeLayout === 'three-2-1'
          ? 'Classical Triad (2 and 1)'
          : 'Pure Single Placement'
        : config.chargeLayout === 'three-2-1'
          ? 'Klassieke triade (2 en 1)'
          : 'Zuivere enkele plaatsing',
      subtitle: isEn
        ? 'Heraldic clarity & legibility'
        : 'Heraldische eenvoud & leesbaarheid',
      description: isEn
        ? config.chargeLayout === 'three-2-1'
          ? 'The classical 2-and-1 triad is a favoured Low Countries arrangement that fills the shield with balanced rhythm.'
          : 'Keeping the field uncluttered around the central emblem guarantees unmistakable legibility, from framed print to signet ring.'
        : config.chargeLayout === 'three-2-1'
          ? 'De drievoudige 2-1-plaatsing is een geliefde Vlaams-Nederlandse klassieker die het schild harmonieus vult.'
          : 'Door het veld vrij te houden rond de hoofdfiguur bereikt het schild maximale herkenbaarheid, van groot drukwerk tot zegelring.',
    });
  }

  // 4. Helm & Dekkleden / Helmet & Mantling
  const crestChargeId = config.crestCharge ?? config.mainCharge;
  const crestChargeInfo = getCharge(crestChargeId);
  const crestChargeEn = getEnCharge(crestChargeId);
  const crestTincture = getTincture(
    config.chargeLayout === 'chief-triad' &&
      config.chiefCenterCharge &&
      config.crestCharge === config.chiefCenterCharge &&
      config.chiefCenterChargeColor
      ? config.chiefCenterChargeColor
      : config.chargeColor
  );

  elements.push({
    number: 4,
    category: 'helm',
    title: isEn
      ? config.ornaments === 'none'
        ? 'Pure Escutcheon'
        : config.ornaments === 'helmet'
          ? 'Tilting Helmet & Mantling'
          : 'Tilting Helmet, Mantling & Crest'
      : config.ornaments === 'none'
        ? 'Zuiver wapenschild'
        : config.ornaments === 'helmet'
          ? 'Steekhelm & dekkleden'
          : 'Steekhelm, dekkleden & helmteken',
    subtitle: isEn
      ? config.ornaments === 'none'
        ? 'Contemporary shield-only rendering'
        : `Mantling of ${mantlingColour.englishName.toLowerCase()}, lined ${mantlingMetal.englishName.toLowerCase()}`
      : config.ornaments === 'none'
        ? 'Eigentijdse uitvoering zonder helm'
        : `Dekkleden van ${mantlingColour.name.toLowerCase()}, gevoerd van ${mantlingMetal.name.toLowerCase()}`,
    description: isEn
      ? config.ornaments === 'full'
        ? `A closed steel tilting helmet—the respected mark of civic heraldry in the Low Countries—with torse, flowing mantling, and a crest of ${crestChargeEn.article} ${crestChargeEn.name.toLowerCase()} of ${crestTincture.englishName.toLowerCase()}.`
        : config.ornaments === 'helmet'
          ? 'A closed steel tilting helmet with torse and acanthus mantling in the shield’s primary tinctures lends classical dignity.'
          : 'The pure escutcheon without helmet or mantling places full focus on the geometric strength of the shield.'
      : config.ornaments === 'full'
        ? `Een gesloten stalen steekhelm — het eerbiedwaardige teken van de burgerlijke heraldiek in Vlaanderen en Nederland — met wrong, vloeiende dekkleden en als helmteken ${crestChargeInfo.blazonCrest} van ${crestTincture.name.toLowerCase()}.`
        : config.ornaments === 'helmet'
          ? 'Een gesloten stalen steekhelm met wrong en acanthusdekkleden in de hoofdkleuren van het schild verleent het wapen klassieke waardigheid.'
          : 'Het zuivere wapenschild zonder helm of dekkleden legt alle nadruk op de geometrische kracht van het schildontwerp.',
  });

  // 5. Wapenspreuk / Family Motto
  const displayOnRibbon = resolveRibbonMotto(config);
  const resolvedMotto = resolveMottoPillars(
    config.motto,
    config.mottoLatin,
    answers,
    locale
  );

  elements.push({
    number: 5,
    category: 'wapenspreuk',
    title: displayOnRibbon
      ? `“${displayOnRibbon}”`
      : isEn
        ? 'Personal Family Motto'
        : 'Persoonlijk familiedevies',
    subtitle: isEn
      ? config.useLatinMotto && resolvedMotto.dutch
        ? `Vernacular: ${resolvedMotto.dutch}`
        : resolvedMotto.latin
          ? `Latin: ${resolvedMotto.latin}`
          : 'Family motto scroll'
      : config.useLatinMotto && resolvedMotto.dutch
        ? `Nederlands: ${resolvedMotto.dutch}`
        : resolvedMotto.latin
          ? `Latijn: ${resolvedMotto.latin}`
          : 'Nederlandse wapenspreuk',
    description: isEn
      ? displayOnRibbon
        ? `Borne on a ribbon of ${mantlingColour.englishName.toLowerCase()} beneath the shield, this motto distils the ethos the ${familyName} family wishes to pass down.`
        : 'The shield can be completed at any time with a personal motto in English, Dutch, or classical Latin.'
      : displayOnRibbon
        ? `Gedragen op een devieslint van ${mantlingColour.name.toLowerCase()} onder het schild vat deze spreuk de levenshouding samen die de familie ${familyName} wil doorgeven.`
        : `Het schild kan op elk moment worden vervolledigd met een persoonlijke Nederlandse of Latijnse wapenspreuk.`,
  });

  // Color Meanings (each used tincture + 3 tailored virtue bullets)
  const safeValues = Array.isArray(answers?.values) ? answers.values : [];
  const chosenValueLabels = [
    ...safeValues.map((v) =>
      isEn ? getEnValue(v).label : getValue(v).label
    ),
    ...customValues,
  ];
  const colorMeanings: DossierColorMeaning[] = collectUsedTincturesWithRoles(
    config,
    locale
  ).map(({ tincture, role }) => {
    const info = getTincture(tincture);
    const enInfo = getEnTincture(tincture);
    const matchingValues = safeValues.filter(
      (v) => getValue(v).tincture === tincture
    );
    const virtues: [string, string, string] = isEn
      ? [...enInfo.virtues]
      : [...info.virtues];
    if (matchingValues[0]) {
      const valOpt = getValue(matchingValues[0]);
      const enValOpt = getEnValue(matchingValues[0]);
      virtues[0] = isEn
        ? `${enValOpt.label} — ${enValOpt.subtitle.toLowerCase()}`
        : `${valOpt.label} — ${valOpt.subtitle.toLowerCase()}`;
    }

    return {
      tincture,
      name: isEn ? info.englishName : info.name,
      commonName: isEn ? enInfo.commonName : info.commonName,
      hex: info.hex,
      role,
      summary: isEn
        ? matchingValues.length > 0
          ? `${enInfo.symbolism} Within this coat of arms, it directly reflects your chosen core value of ${getEnValue(matchingValues[0]).label.toLowerCase()}.`
          : enInfo.symbolism
        : matchingValues.length > 0
          ? `${info.symbolism} Sluit binnen dit wapen rechtstreeks aan bij de gekozen kernwaarde ${getValue(matchingValues[0]).label.toLowerCase()}.`
          : info.symbolism,
      virtues,
    };
  });

  // Deep Symbol Meanings (for SymbolMedallion cards)
  const symbolDeepMeanings: DossierSymbolDeepMeaning[] = [];
  const addedCharges = new Set<ChargeId>();

  const pushSymbol = (
    chargeId: ChargeId,
    tincture: TinctureId,
    fieldColor: TinctureId,
    role: 'main' | 'flanking' | 'center'
  ) => {
    if (addedCharges.has(chargeId)) return;
    addedCharges.add(chargeId);
    const info = getCharge(chargeId);
    const enCharge = getEnCharge(chargeId);
    const tInfo = getTincture(tincture);
    const fieldTInfo = getTincture(fieldColor);
    symbolDeepMeanings.push({
      chargeId,
      tincture,
      fieldColor,
      title: isEn
        ? role === 'flanking'
          ? enCharge.pluralName
          : enCharge.name
        : role === 'flanking'
          ? info.pluralName
          : info.name,
      subtitle: isEn
        ? chargeId === 'peony' && tincture !== 'goud'
          ? `${tInfo.englishName}, seeded Or`
          : `${tInfo.englishName} on ${fieldTInfo.englishName.toLowerCase()}`
        : chargeId === 'peony' && tincture !== 'goud'
          ? `${tInfo.name}, geknopt van goud`
          : `${tInfo.name} op ${fieldTInfo.name.toLowerCase()}`,
      paragraphs: buildDeepSymbolParagraphs(
        chargeId,
        tincture,
        role,
        familyName,
        etymology,
        answers,
        locale
      ),
    });
  };

  pushSymbol(config.mainCharge, config.chargeColor, config.fieldColor, 'main');

  if (config.chargeLayout === 'chief-triad') {
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerColor = config.chiefCenterChargeColor ?? 'goud';
    const flankId = config.chiefCharge ?? 'peony';
    const flankColor = config.chiefChargeColor ?? config.chargeColor;
    const chiefField =
      config.ordinary === 'chief' && config.ordinaryColor
        ? config.ordinaryColor
        : config.fieldColor;

    pushSymbol(centerId, centerColor, chiefField, 'center');
    pushSymbol(flankId, flankColor, chiefField, 'flanking');
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    const chiefField =
      config.ordinary === 'chief' && config.ordinaryColor
        ? config.ordinaryColor
        : config.fieldColor;
    pushSymbol(
      config.chiefCharge,
      config.chiefChargeColor ?? config.chargeColor,
      chiefField,
      'flanking'
    );
  }

  // Motto Philosophy
  const mottoIntro =
    locale === 'en'
      ? chosenValueLabels.length > 0
        ? `The motto articulates the compass of the ${familyName} family in three enduring pillars, anchored in ${chosenValueLabels.map((l) => l.toLowerCase()).join(', ')}.`
        : `The motto distils the character and guiding ethos of the ${familyName} lineage into three timeless pillars.`
      : chosenValueLabels.length > 0
        ? `De wapenspreuk verwoordt het kompas van de familie ${familyName} in drie dragende pijlers, verankerd in ${chosenValueLabels.map((l) => l.toLowerCase()).join(', ')}.`
        : `De wapenspreuk vat het karakter en de levenshouding van het geslacht ${familyName} samen in drie tijdloze pijlers.`;

  return {
    familyName,
    foundedYear: config.foundedYear?.trim() || undefined,
    originPlace: answers?.originPlace?.trim() || undefined,
    craftOrTradition: answers?.craftOrTradition?.trim() || undefined,
    referenceId,
    etymology,
    elements,
    colorMeanings,
    symbolDeepMeanings,
    mottoPhilosophy: {
      dutch: resolvedMotto.dutch || displayOnRibbon,
      latin: resolvedMotto.latin,
      displayOnRibbon: displayOnRibbon || resolvedMotto.dutch,
      intro: mottoIntro,
      pillars: resolvedMotto.pillars,
    },
    blazon: generateBlazon(config, locale),
    shortBlazon: generateShortBlazon(config, locale),
  };
}

/**
 * Backward-compatible symbolism narrative builder used by Studio's StoryTab & WapenbriefSheet.
 * Produces structured provenance items and 3 readable narrative paragraphs in NL or EN.
 */
export function generateSymbolismStory(
  config: CoatOfArmsConfig,
  answers?: Partial<SurveyAnswers>,
  options?: DossierOptions
): SymbolismStory {
  const locale = options?.locale ?? 'nl';
  const isEn = locale === 'en';
  const familyName = (config.familyName ?? '').trim() || (isEn ? 'Your Family' : 'Uw Familie');
  const referenceId = generateCrestReferenceId(config);
  const items: SymbolismItem[] = [];

  const fieldTincture = getTincture(config.fieldColor);
  const secondaryTincture =
    config.division !== 'plain' && config.secondaryFieldColor
      ? getTincture(config.secondaryFieldColor)
      : null;
  const chargeInfo = getCharge(config.mainCharge);
  const chargeTincture = getTincture(config.chargeColor);
  const ordinaryInfo =
    config.ordinary !== 'none' ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture =
    config.ordinary !== 'none' && config.ordinaryColor
      ? getTincture(config.ordinaryColor)
      : null;
  const divisionInfo = getDivision(config.division);
  const shapeInfo = getShieldShape(config.shieldShape);
  const etymology = resolveDossierEtymology(
    familyName,
    locale,
    options?.aiEtymology
  );
  const canting = detectCantingArms(familyName);
  const customValues = getCleanCustomValues(answers);

  const enField = getEnTincture(config.fieldColor);
  const enSecondary = secondaryTincture ? getEnTincture(secondaryTincture.id) : null;
  const enCharge = getEnCharge(config.mainCharge);
  const enOrdinary = config.ordinary !== 'none' ? getEnOrdinary(config.ordinary) : null;
  const enDivision = getEnDivision(config.division);

  items.push({
    element: 'field',
    label: isEn
      ? `Shield field in ${fieldTincture.englishName} (${enField.commonName})`
      : `Schildveld in ${fieldTincture.name} (${fieldTincture.commonName})`,
    tincture: config.fieldColor,
    meaning: isEn ? enField.symbolism : fieldTincture.symbolism,
  });

  if (secondaryTincture && enSecondary) {
    items.push({
      element: 'division',
      label: isEn
        ? `${enDivision.label} with ${secondaryTincture.englishName}`
        : `${divisionInfo.label} met ${secondaryTincture.name}`,
      tincture: secondaryTincture.id,
      meaning: isEn
        ? `${enDivision.description} ${enSecondary.symbolism}`
        : `${divisionInfo.description} ${secondaryTincture.shortMeaning}.`,
    });
  }

  if (ordinaryInfo && ordinaryTincture && enOrdinary) {
    items.push({
      element: 'ordinary',
      label: isEn
        ? `${enOrdinary.label} of ${ordinaryTincture.englishName}`
        : `${ordinaryInfo.label} van ${ordinaryTincture.name}`,
      tincture: ordinaryTincture.id,
      meaning: isEn
        ? `${enOrdinary.symbolism} Rendered in ${ordinaryTincture.englishName.toLowerCase()}.`
        : `${ordinaryInfo.symbolism} Uitgevoerd in ${ordinaryTincture.name.toLowerCase()} (${ordinaryTincture.shortMeaning.toLowerCase()}).`,
    });
  }

  items.push({
    element: 'charge',
    label: isEn
      ? `${enCharge.name} of ${chargeTincture.englishName}`
      : `${chargeInfo.name} van ${chargeTincture.name}`,
    tincture: chargeTincture.id,
    meaning: isEn ? enCharge.symbolism : chargeInfo.symbolism,
  });

  if (config.chargeLayout === 'chief-triad') {
    const flankId = config.chiefCharge ?? 'peony';
    const flankInfo = getCharge(flankId);
    const flankEn = getEnCharge(flankId);
    const flankTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerInfo = getCharge(centerId);
    const centerEn = getEnCharge(centerId);
    const centerTincture = getTincture(config.chiefCenterChargeColor ?? 'goud');
    items.push({
      element: 'chief',
      label: isEn
        ? `Chief: two ${flankEn.pluralName.toLowerCase()} of ${flankTincture.englishName} and ${centerEn.article} ${centerEn.name.toLowerCase()} of ${centerTincture.englishName}`
        : `Schildhoofd: twee ${flankInfo.pluralName.toLowerCase()} van ${flankTincture.name} en ${centerInfo.article} ${centerInfo.name.toLowerCase()} van ${centerTincture.name}`,
      tincture: centerTincture.id,
      meaning: isEn
        ? `In chief, two ${flankEn.pluralName.toLowerCase()} (${flankEn.shortMeaning.toLowerCase()}) flank a central ${centerEn.name.toLowerCase()} (${centerEn.shortMeaning.toLowerCase()}).`
        : `In het schildhoofd flankeren twee ${flankInfo.pluralName.toLowerCase()} (${flankInfo.shortMeaning.toLowerCase()}) centraal ${centerInfo.article} ${centerInfo.name.toLowerCase()} (${centerInfo.shortMeaning.toLowerCase()}).`,
    });
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    const chiefInfo = getCharge(config.chiefCharge);
    const chiefEn = getEnCharge(config.chiefCharge);
    const chiefTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    items.push({
      element: 'chief',
      label: isEn
        ? `Two ${chiefEn.pluralName.toLowerCase()} of ${chiefTincture.englishName}`
        : `Twee ${chiefInfo.pluralName.toLowerCase()} van ${chiefTincture.name}`,
      tincture: chiefTincture.id,
      meaning: isEn
        ? `In chief, two ${chiefEn.pluralName.toLowerCase()} accompany the primary charge as an emblem of ${chiefEn.shortMeaning.toLowerCase()}.`
        : `In het schildhoofd begeleiden twee ${chiefInfo.pluralName.toLowerCase()} de hoofdfiguur als symbool van ${chiefInfo.shortMeaning.toLowerCase()}.`,
    });
  }

  if (canting) {
    items.push({
      element: 'canting',
      label: isEn
        ? `Canting arms — "${etymology.literalMeaning}"`
        : `Sprekend wapen — "${etymology.literalMeaning}"`,
      meaning: etymology.originNote,
    });
  }

  if (config.ornaments !== 'none') {
    items.push({
      element: 'ornaments',
      label: isEn
        ? config.ornaments === 'full'
          ? 'Tilting helmet, torse, mantling & crest'
          : 'Closed tilting helmet with mantling'
        : config.ornaments === 'full'
          ? 'Steekhelm, wrong, dekkleden & helmteken'
          : 'Gesloten steekhelm met dekkleden',
      meaning: isEn
        ? 'In the civic heraldic tradition of Europe and the Low Countries, the shield bears a closed steel tilting helmet with torse and mantling in the primary shield tinctures.'
        : 'Volgens de traditie van de Nederlandse en Vlaamse burgerlijke heraldiek draagt het schild een gesloten stalen steekhelm, met wrong en dekkleden in de hoofdkleuren van het schild.',
    });
  }

  const ribbonMotto = resolveRibbonMotto(config);
  if (config.showMotto && ribbonMotto) {
    const altNote =
      config.useLatinMotto && config.motto.trim()
        ? ` ("${config.motto.trim()}")`
        : config.mottoLatin?.trim()
          ? isEn
            ? ` (Latin: "${config.mottoLatin.trim()}")`
            : ` (Latijn: "${config.mottoLatin.trim()}")`
          : '';
    items.push({
      element: 'motto',
      label: isEn
        ? `Family motto: "${ribbonMotto}"`
        : `Wapenspreuk: "${ribbonMotto}"`,
      meaning: isEn
        ? `The motto${altNote} distils the ethos the ${familyName} family wishes to pass on to coming generations.`
        : `Het devies${altNote} vat de levenshouding samen die de familie ${familyName} aan volgende generaties wil meegeven.`,
    });
  }

  if (isEn) {
    const placeClause = answers?.originPlace?.trim()
      ? ` with roots in ${answers.originPlace.trim()}`
      : '';
    const yearClause = config.foundedYear
      ? ` (lineage since ${config.foundedYear})`
      : '';
    const allValueLabels = [
      ...(Array.isArray(answers?.values) ? answers.values : []).map((v) =>
        getEnValue(v).label.toLowerCase()
      ),
      ...customValues.map((v) => v.toLowerCase()),
    ];
    const valuesClause =
      allValueLabels.length > 0
        ? ` The chosen tinctures reflect the family values of ${allValueLabels.join(', ')}.`
        : '';

    const p1 = `The coat of arms of the ${familyName} family${yearClause} is borne on a ${getEnShieldShape(config.shieldShape).toLowerCase()}${placeClause}. The field of ${fieldTincture.englishName.toLowerCase()}${
      secondaryTincture
        ? `, ${enDivision.label.toLowerCase()} with ${secondaryTincture.englishName.toLowerCase()},`
        : ''
    } expresses ${enField.symbolism.charAt(0).toLowerCase()}${enField.symbolism.slice(1)}${valuesClause}`;

    const craftClause = answers?.craftOrTradition?.trim()
      ? ` In doing so, the composition honours the family tradition of ${answers.craftOrTradition.trim()}.`
      : '';
    const ordinaryClause =
      enOrdinary && ordinaryTincture ? ` ${enOrdinary.symbolism}` : '';
    const cantingClause =
      etymology.confidence !== 'inferred'
        ? ` Furthermore, the shield carries a canting reference to "${etymology.literalMeaning}": ${etymology.originNote}`
        : '';

    const p2 = `At the heart of the shield stands ${enCharge.article} ${enCharge.name.toLowerCase()} of ${chargeTincture.englishName.toLowerCase()}: ${enCharge.symbolism.charAt(0).toLowerCase()}${enCharge.symbolism.slice(1)}${ordinaryClause}${cantingClause}${craftClause}`;

    const crestEnName = getEnCharge(config.crestCharge ?? config.mainCharge).name.toLowerCase();
    const ornamentClause =
      config.ornaments === 'full'
        ? `The closed steel tilting helmet with mantling and crest (${crestEnName}) completes the achievement in keeping with classical European civic heraldry.`
        : config.ornaments === 'helmet'
          ? 'The closed steel tilting helmet and mantling in the shield’s primary tinctures lend classical dignity to the achievement.'
          : 'Choosing the pure escutcheon without helmet or crest creates a crisp, timeless emblem equally legible in print and engraved on a signet.';

    const mottoClause =
      config.showMotto && ribbonMotto
        ? ` Beneath the shield, the scroll bears the motto "${ribbonMotto}" as an enduring compass for the ${familyName} lineage.`
        : ` Together, these elements form a lasting and unmistakable family emblem for generations of ${familyName}.`;

    return {
      headline: `Symbolism & Provenance — Coat of Arms of ${familyName}`,
      referenceId,
      items,
      paragraphs: [p1, p2, `${ornamentClause}${mottoClause}`],
    };
  }

  const placeClause = answers?.originPlace?.trim()
    ? ` met wortels in ${answers.originPlace.trim()}`
    : '';
  const yearClause = config.foundedYear
    ? ` (traditie sinds ${config.foundedYear})`
    : '';
  const allValueLabels = [
    ...(Array.isArray(answers?.values) ? answers.values : []).map((v) =>
      getValue(v).label.toLowerCase()
    ),
    ...customValues.map((v) => v.toLowerCase()),
  ];
  const valuesClause =
    allValueLabels.length > 0
      ? ` De gekozen tincturen sluiten rechtstreeks aan bij de kernwaarden ${allValueLabels.join(', ')}.`
      : '';

  const p1 = `Het familiewapen van het geslacht ${familyName}${yearClause} is opgebouwd op ${shapeInfo.blazonLabel}${placeClause}. De achtergrond in ${fieldTincture.name.toLowerCase()}${
    secondaryTincture
      ? `, ${divisionInfo.label.toLowerCase()} met ${secondaryTincture.name.toLowerCase()},`
      : ''
  } verbeeldt ${fieldTincture.shortMeaning.toLowerCase()}.${valuesClause}`;

  const craftClause = answers?.craftOrTradition?.trim()
    ? ` Daarmee weerspiegelt de compositie de familietraditie van ${answers.craftOrTradition.trim()}.`
    : '';
  const ordinaryClause =
    ordinaryInfo && ordinaryTincture ? ` ${ordinaryInfo.symbolism}` : '';
  const cantingClause =
    etymology.confidence !== 'inferred'
      ? ` Bovendien bevat het schild een sprekend element op "${etymology.literalMeaning}": ${etymology.originNote}`
      : '';

  const p2 = `Centraal op het schild staat ${chargeInfo.article} ${chargeInfo.name.toLowerCase()} in ${chargeTincture.name.toLowerCase()}: ${chargeInfo.symbolism.charAt(0).toLowerCase()}${chargeInfo.symbolism.slice(1)}${ordinaryClause}${cantingClause}${craftClause}`;

  const ornamentClause =
    config.ornaments === 'full'
      ? `De gesloten stalen steekhelm met dekkleden en het helmteken (${getCharge(
          config.crestCharge ?? config.mainCharge
        ).blazonCrest}) voltooien het wapen in overeenstemming met de Vlaamse en Nederlandse burgerlijke wapenkunde.`
      : config.ornaments === 'helmet'
        ? 'De gesloten stalen steekhelm en dekkleden in de schildkleuren verlenen het wapen een waardige, klassieke uitstraling.'
        : 'Door te kiezen voor het zuivere wapenschild zonder helmteken ontstaat een helder, tijdloos teken dat zowel op papier als in een zegel scherp overkomt.';

  const mottoClause =
    config.showMotto && ribbonMotto
      ? ` Onder het schild draagt het devieslint de spreuk "${ribbonMotto}", als blijvend kompas voor het geslacht ${familyName}.`
      : ` Zo vormt dit ontwerp een duurzaam en herkenbaar familie-embleem voor de generaties ${familyName}.`;

  const p3 = `${ornamentClause}${mottoClause}`;

  return {
    headline: `Symboliek & Herkomst — Familiewapen ${familyName}`,
    referenceId,
    items,
    paragraphs: [p1, p2, p3],
  };
}
