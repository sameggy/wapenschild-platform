import type {
  CanvasTheme,
  CoatOfArmsConfig,
  CrestProposal,
  RenderMode,
  SavedCrest,
  SurveyAnswers,
} from './heraldry';

export type SurveyStepId = 'familie' | 'waarden' | 'spreuk' | 'voorstel';
export type InterviewStepId = SurveyStepId;

export interface SurveyStepMeta {
  id: SurveyStepId;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
}

export const INTERVIEW_STEPS: SurveyStepMeta[] = [
  {
    id: 'familie',
    number: 1,
    title: 'Familienaam & Achtergrond',
    shortTitle: 'Familie',
    description:
      'Uw familienaam, streek of plaats van herkomst en het vakgebied of de traditie die bij uw familie past.',
  },
  {
    id: 'waarden',
    number: 2,
    title: 'Kernwaarden & Verhaal',
    shortTitle: 'Waarden',
    description:
      'Kies twee tot drie waarden die uw familie dragen en deel desgewenst een korte anekdote of herinnering.',
  },
  {
    id: 'spreuk',
    number: 3,
    title: 'Persoonlijke Wapenspreuk',
    shortTitle: 'Spreuk',
    description:
      'Kies een persoonlijke Nederlandse wapenspreuk uit onze voorstellen of formuleer uw eigen devies, met optioneel Latijn.',
  },
  {
    id: 'voorstel',
    number: 4,
    title: 'Uw Wapenvoorstel',
    shortTitle: 'Voorstel',
    description:
      'Een volledig onderbouwd familiewapen op maat van uw naam en verhaal, met twee subtiele alternatieven.',
  },
];

export const SURVEY_STEPS: SurveyStepMeta[] = INTERVIEW_STEPS;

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
