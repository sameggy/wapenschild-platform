import type {
  CanvasTheme,
  CoatOfArmsConfig,
  CrestProposal,
  RenderMode,
  SavedCrest,
  SurveyAnswers,
} from './heraldry';

export type SurveyStepId =
  | 'familie'
  | 'herkomst'
  | 'waarden'
  | 'symbolen'
  | 'stijl'
  | 'spreuk';

export interface SurveyStepMeta {
  id: SurveyStepId;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
}

export const SURVEY_STEPS: SurveyStepMeta[] = [
  {
    id: 'familie',
    number: 1,
    title: 'Familienaam & Streek',
    shortTitle: 'Familie',
    description: 'Uw naam, streek van herkomst en eventueel oudste generatie.',
  },
  {
    id: 'herkomst',
    number: 2,
    title: 'Geschiedenis & Ambachten',
    shortTitle: 'Ambachten',
    description: 'Welke beroepen, tradities of roepingen kenmerken uw familie?',
  },
  {
    id: 'waarden',
    number: 3,
    title: 'Kernwaarden & Tincturen',
    shortTitle: 'Waarden',
    description: 'Kies twee kernwaarden; zij bepalen de authentieke wapenkleuren.',
  },
  {
    id: 'symbolen',
    number: 4,
    title: 'Hoofdsymbool & Compositie',
    shortTitle: 'Symbolen',
    description: 'Kies uw centrale wapenfiguur en eventueel herautstuk.',
  },
  {
    id: 'stijl',
    number: 5,
    title: 'Schildvorm, Versierselen & Spreuk',
    shortTitle: 'Stijl & Spreuk',
    description: 'Bepaal schildvorm, uiterlijke heraldische pronkstukken en uw wapenspreuk.',
  },
  {
    id: 'spreuk',
    number: 6,
    title: 'Uw 3 Voorstellen',
    shortTitle: 'Voorstellen',
    description: 'Vergelijk drie heraldisch correcte ontwerpen op basis van uw familieverhaal.',
  },
];

export interface HistoryState {
  past: CoatOfArmsConfig[];
  future: CoatOfArmsConfig[];
}

export interface DesignStoreState {
  surveyStep: number;
  surveyAnswers: SurveyAnswers;
  config: CoatOfArmsConfig;
  proposals: CrestProposal[];
  selectedProposalId: string | null;
  history: HistoryState;
  savedCrests: SavedCrest[];
  renderMode: RenderMode;
  canvasTheme: CanvasTheme;
  hasCompletedSurvey: boolean;
}
