// Domain data re-exports
export {
  TINCTURES,
  TINCTURE_MAP,
  METALS,
  COLOURS,
  getTincture,
  getTinctureKind,
  isMetal,
  isColour,
  getContrastingTinctures,
  getPreferredContrastTincture,
  getSecondaryMetal,
  getTinctureAdjective,
} from '@/data/tinctures';

export {
  CHARGES,
  CHARGE_MAP,
  CHARGE_CATEGORIES,
  getCharge,
  getChargesByCategory,
} from '@/data/charges';

export {
  REGIONS,
  HERITAGES,
  VALUES,
  SHIELD_SHAPES,
  DIVISIONS,
  ORDINARIES,
  CHARGE_LAYOUTS,
  ORNAMENT_STYLES,
  CURATED_MOTTOS,
  getRegion,
  getHeritage,
  getValue,
  getShieldShape,
  getDivision,
  getOrdinary,
  getMottoById,
  getMottosForValues,
} from '@/data/surveyOptions';

export {
  DEFAULT_SURVEY_ANSWERS,
  DEFAULT_CREST_CONFIG,
  EXAMPLE_CRESTS,
  HERO_PRESETS,
  getExampleCrestById,
} from '@/data/examples';

// Canting Arms (Sprekend Wapen)
export {
  detectCantingArms,
  detectAllCantingMatches,
  CANTING_RULE_COUNT,
} from './canting';

// Rule of Tincture & Heraldic Coach
export {
  checkTinctureContrast,
  pickContrastingTincture,
  validateCoatOfArms,
  autoFixContrast,
} from './rules';

// Survey-to-Heraldry Synthesis & Variations
export {
  synthesizeFromSurvey,
  generateHarmoniousVariation,
  type SynthesisResult,
} from './synthesizer';

// Dutch Blazon & Symbolism Narrative
export { generateBlazon, generateShortBlazon } from './blazon';
export {
  generateSymbolismStory,
  generateCrestReferenceId,
} from './story';

// URL State Codec
export {
  encodeCrestToParam,
  decodeCrestFromParam,
  buildShareUrl,
} from './shareUrl';
