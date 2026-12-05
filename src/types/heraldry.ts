export type TinctureId =
  | 'keel'
  | 'azuur'
  | 'sinopel'
  | 'sabel'
  | 'purper'
  | 'goud'
  | 'zilver';

export type TinctureKind = 'metal' | 'colour';

export type ShieldShape = 'spanish' | 'french' | 'english' | 'lozenge';

export type DivisionId =
  | 'plain'
  | 'per-pale'
  | 'per-fess'
  | 'quarterly'
  | 'per-bend'
  | 'per-chevron';

export type OrdinaryId =
  | 'none'
  | 'fess'
  | 'fess-wavy'
  | 'pale'
  | 'chevron'
  | 'bend'
  | 'cross'
  | 'chief';

export type ChargeId =
  | 'lion'
  | 'eagle'
  | 'swan'
  | 'stag'
  | 'oak'
  | 'wheat'
  | 'rose'
  | 'fleur-de-lis'
  | 'ship'
  | 'anchor'
  | 'tower'
  | 'bridge'
  | 'key'
  | 'star-8'
  | 'triple-mount'
  | 'windmill'
  | 'crown'
  | 'book';

export type ChargeLayout =
  | 'single'
  | 'three-2-1'
  | 'in-chief-two'
  | 'with-ordinary';

export type OrnamentStyle = 'none' | 'helmet' | 'full';

export type RenderMode = 'color' | 'seal-gold' | 'seal-ink';

export type CanvasTheme = 'parchment' | 'dark' | 'transparent';

export type RegionId =
  | 'kust'
  | 'rivieren'
  | 'bos'
  | 'heuvels'
  | 'handelsstad'
  | 'internationaal';

export type HeritageId =
  | 'zeevaart'
  | 'landbouw'
  | 'ambacht'
  | 'wetenschap'
  | 'bestuur'
  | 'kunst'
  | 'pionieren'
  | 'gastvrijheid';

export type ValueId =
  | 'moed'
  | 'trouw'
  | 'groei'
  | 'standvastigheid'
  | 'waardigheid'
  | 'edelmoedigheid'
  | 'zuiverheid';

export type ChargeCategory = 'dieren' | 'natuur' | 'ambacht' | 'symbolen';

export interface CoatOfArmsConfig {
  familyName: string;
  foundedYear?: string;
  shieldShape: ShieldShape;
  division: DivisionId;
  fieldColor: TinctureId;
  secondaryFieldColor?: TinctureId;
  ordinary: OrdinaryId;
  ordinaryColor?: TinctureId;
  mainCharge: ChargeId;
  chargeColor: TinctureId;
  chargeLayout: ChargeLayout;
  chiefCharge?: ChargeId;
  chiefChargeColor?: TinctureId;
  ornaments: OrnamentStyle;
  crestCharge?: ChargeId;
  motto: string;
  mottoTranslation?: string;
  showMotto: boolean;
}

export interface SurveyAnswers {
  familyName: string;
  foundedYear: string;
  region: RegionId;
  heritages: HeritageId[];
  values: ValueId[];
  preferredCharge?: ChargeId;
  preferredOrdinary?: OrdinaryId;
  preferredShieldShape?: ShieldShape;
  preferredOrnaments?: OrnamentStyle;
  motto: string;
  mottoTranslation: string;
}

export interface TinctureInfo {
  id: TinctureId;
  name: string;
  heraldicName: string;
  commonName: string;
  frenchName: string;
  englishName: string;
  kind: TinctureKind;
  hex: string;
  strokeHex: string;
  contrastTextHex: string;
  symbolism: string;
  shortMeaning: string;
  associatedValue: ValueId;
}

export interface ChargeInfo {
  id: ChargeId;
  name: string;
  pluralName: string;
  article: 'de' | 'het';
  blazonSingular: string;
  blazonPlural: string;
  blazonCrest: string;
  category: ChargeCategory;
  shortMeaning: string;
  symbolism: string;
  heritages: HeritageId[];
}

export interface RegionOption {
  id: RegionId;
  label: string;
  subtitle: string;
  description: string;
  defaultTincture: TinctureId;
  secondaryTincture: TinctureId;
  suggestedOrdinary?: OrdinaryId;
  suggestedCharge?: ChargeId;
}

export interface HeritageOption {
  id: HeritageId;
  label: string;
  subtitle: string;
  description: string;
  suggestedOrdinary: OrdinaryId;
  suggestedDivision?: DivisionId;
  suggestedCharges: ChargeId[];
}

export interface ValueOption {
  id: ValueId;
  label: string;
  subtitle: string;
  description: string;
  tincture: TinctureId;
}

export interface ShieldShapeOption {
  id: ShieldShape;
  label: string;
  subtitle: string;
  description: string;
  blazonLabel: string;
}

export interface DivisionOption {
  id: DivisionId;
  label: string;
  subtitle: string;
  description: string;
  usesSecondaryColor: boolean;
  blazonPrefix: string;
}

export interface OrdinaryOption {
  id: OrdinaryId;
  label: string;
  subtitle: string;
  description: string;
  symbolism: string;
  blazonNoun: string;
}

export interface MottoOption {
  id: string;
  text: string;
  translation: string;
  language: 'nl' | 'la';
  meaning: string;
  themes: ValueId[];
}

export interface CantingMatch {
  matchedRoot: string;
  displayRoot: string;
  explanation: string;
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
  confidence: 'high' | 'medium';
}

export type ValidationStatus = 'valid' | 'warning' | 'violation';

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  rule: 'tincture' | 'division' | 'simplicity' | 'ornaments';
  title: string;
  message: string;
  suggestion: string;
}

export interface ValidationResult {
  status: ValidationStatus;
  isValid: boolean;
  score: number;
  summary: string;
  issues: ValidationIssue[];
}

export interface CrestProposal {
  id: string;
  style: 'klassiek' | 'sprekend' | 'statig';
  title: string;
  subtitle: string;
  reasoning: string;
  config: CoatOfArmsConfig;
  blazon: string;
  cantingMatch?: CantingMatch | null;
}

export interface SymbolismItem {
  element:
    | 'field'
    | 'division'
    | 'ordinary'
    | 'charge'
    | 'chief'
    | 'canting'
    | 'ornaments'
    | 'motto';
  label: string;
  tincture?: TinctureId;
  meaning: string;
}

export interface SymbolismStory {
  headline: string;
  referenceId: string;
  items: SymbolismItem[];
  paragraphs: string[];
}

export interface ExampleCrest {
  id: string;
  familyName: string;
  regionLabel: string;
  tagline: string;
  isHeroPreset?: boolean;
  config: CoatOfArmsConfig;
  blazon: string;
  story: string;
  cantingNote?: string;
}

export interface SavedCrest {
  id: string;
  savedAt: string;
  referenceId: string;
  config: CoatOfArmsConfig;
  surveyAnswers?: SurveyAnswers;
}
