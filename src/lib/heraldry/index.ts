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

// Deep Etymology & Canting Arms (Sprekend Wapen)
export {
  analyzeSurnameEtymology,
  extractSurnameMorphemes,
  normalizeSurname,
  ETYMOLOGY_EXACT_COUNT,
  ETYMOLOGY_MORPHEME_COUNT,
} from './etymology';

export {
  detectCantingArms,
  detectAllCantingMatches,
  CANTING_RULE_COUNT,
} from './canting';

// Personal Context Analyzer & Personal Motto Synthesizer
export { analyzePersonalContext } from './contextAnalyzer';
export {
  synthesizePersonalMottos,
  resolveMottoPillars,
} from './mottoSynthesizer';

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

// Dutch Blazon, Editorial Dossier & Symbolism Narrative
export {
  generateBlazon,
  generateShortBlazon,
  resolveRibbonMotto,
} from './blazon';

export {
  generateDossier,
  generateSymbolismStory,
  generateCrestReferenceId,
} from './story';

// URL State Codec
export {
  encodeCrestToParam,
  decodeCrestFromParam,
  buildShareUrl,
} from './shareUrl';
