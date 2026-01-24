// Colors
export {
  COLORS,
  METALS,
  TINCTURES,
  getColorById,
  getColorByHeraldic,
  isMetal,
  isColor,
  getMetals,
  getNonMetals,
} from './colors';

// Elements
export {
  ELEMENTS,
  getElementById,
  getElementsByCategory,
  suggestElementsForEtymology,
  getElementCategories,
} from './elements';

// Rules
export {
  validateTinctureRule,
  validateCoatOfArms,
  getValidChargeColors,
  getSuggestedFieldColors,
  type ValidationResult,
} from './rules';

// Blazon
export {
  generateBlazon,
  formatBlazonForDisplay,
} from './blazon';

// Suggestions
export {
  generateSuggestions,
  generateIntegratedRecommendations,
  generateShieldProposals,
  getMottoById,
  getValueById,
  getAllValues,
  getAllMottos,
  type SuggestionInput,
} from './suggestions';
