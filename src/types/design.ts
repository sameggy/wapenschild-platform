import type { Blazon, CoatOfArmsConfig } from './heraldry';

export interface FamilyInfo {
  familyName: string;
  originCountry: string;
  originRegion?: string;
  familyHistory?: string;
}

export interface Etymology {
  meaning: string;
  language: string;
  components?: {
    part: string;
    meaning: string;
  }[];
  suggestedElements?: string[];
  source?: string;
}

export interface DesignValues {
  selectedValues: string[];
  professions?: string[];
  traditions?: string[];
  desiredImpression?: string;
}

export interface ElementSelection {
  mainCharge: string;
  secondaryCharges: string[];
  chiefElements: string[];
  fieldColor: string;
  chargeColors: string[];
  motto: string;
  mottoId?: string;
}

export interface DesignState {
  // Step tracking
  currentStep: number;
  isComplete: boolean;

  // Step 1: Family Info
  familyInfo: FamilyInfo | null;

  // Step 2: Values
  values: DesignValues | null;

  // Step 3: Etymology
  etymology: Etymology | null;
  etymologyConfirmed: boolean;

  // Step 4: Element Selection
  elementSelection: ElementSelection | null;

  // Step 5: Confirmation
  coatOfArmsConfig: CoatOfArmsConfig | null;
  blazon: Blazon | null;

  // Generated content
  generatedImageUrl: string | null;
  presentationUrl: string | null;

  // Session
  sessionId: string | null;
  designId: string | null;
}

export interface DesignSuggestions {
  elements: {
    id: string;
    reason: string;
  }[];
  colors: {
    id: string;
    reason: string;
  }[];
  mottos: {
    id: string;
    reason: string;
  }[];
}

export interface IntegratedRecommendation {
  id: string;
  name: string;
  mainElement: {
    id: string;
    name: string;
    symbolism: string;
  };
  fieldColor: {
    id: string;
    name: string;
    hex: string;
    meaning: string;
  };
  chargeColor: {
    id: string;
    name: string;
    hex: string;
  };
  chiefElements?: {
    id: string;
    name: string;
  }[];
  explanation: string;
  suitabilityScore: number; // 1-10
}

export type WizardStep =
  | 'family-info'
  | 'values'
  | 'etymology'
  | 'elements'
  | 'confirmation';

export const WIZARD_STEPS: { id: WizardStep; number: number; title: string }[] = [
  { id: 'family-info', number: 1, title: 'Familie Informatie' },
  { id: 'values', number: 2, title: 'Waarden & Betekenis' },
  { id: 'etymology', number: 3, title: 'Etymologie' },
  { id: 'elements', number: 4, title: 'Elementen & Kleuren' },
  { id: 'confirmation', number: 5, title: 'Bevestiging' },
];
