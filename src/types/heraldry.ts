// Heraldic tinctures (colors)
export type Metal = 'or' | 'argent';
export type Color = 'azure' | 'gules' | 'vert' | 'sable' | 'purpure';
export type Tincture = Metal | Color;

export interface HeraldryColor {
  id: string;
  name: {
    nl: string;
    en: string;
    fr: string;
  };
  heraldic: Tincture;
  hex: string;
  meaning: {
    nl: string;
    en: string;
  };
  isMetal: boolean;
}

export interface HeraldryElement {
  id: string;
  name: {
    nl: string;
    en: string;
    fr: string;
  };
  category: 'geometric' | 'natural' | 'artificial' | 'celestial' | 'animal' | 'plant';
  description: {
    nl: string;
    en: string;
  };
  symbolism: {
    nl: string;
    en: string;
  };
  suggestedFor?: string[]; // Etymology keywords that suggest this element
}

export interface FamilyValue {
  id: string;
  name: {
    nl: string;
    en: string;
  };
  description: {
    nl: string;
    en: string;
  };
  suggestedElements?: string[]; // Element IDs that represent this value
  suggestedColors?: string[]; // Color IDs that represent this value
}

export interface MottoTemplate {
  id: string;
  latin: string;
  translation: {
    nl: string;
    en: string;
  };
  meaning: {
    nl: string;
    en: string;
  };
  themes: string[]; // Value IDs this motto relates to
}

export interface ShieldShape {
  id: string;
  name: {
    nl: string;
    en: string;
  };
  description: string;
  svgPath?: string;
}

export interface Blazon {
  nl: string;
  en: string;
  fr: string;
}

export interface CoatOfArmsConfig {
  shieldShape: string;
  fieldColor: string;
  mainCharge: string;
  secondaryCharges: string[];
  chiefElements: string[];
  crestElement?: string;
  mantlingColors: [string, string];
  motto: string;
  mottoTranslation: string;
}

export type ShieldDivision = 'plain' | 'per-pale' | 'per-fess' | 'per-bend' | 'quarterly' | 'per-chevron';

export interface ShieldProposal {
  id: string;
  name: string;
  description: string;
  division: ShieldDivision;
  fieldColor: string;
  secondaryFieldColor?: string; // For divided shields
  mainCharge: string;
  chiefElements: string[];
  chargeColor: string;
  blazonPreview: string;
  reasoning: string;
}
