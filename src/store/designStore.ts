import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { DEFAULT_SURVEY_ANSWERS, EXAMPLE_CRESTS } from '@/data/examples';
import {
  autoFixContrast,
  decodeCrestFromParam,
  generateCrestReferenceId,
  generateHarmoniousVariation,
  synthesizeFromSurvey,
} from '@/lib/heraldry';
import { INTERVIEW_STEPS, type DesignStoreState } from '@/types/design';
import type {
  CanvasTheme,
  CoatOfArmsConfig,
  CrestProposal,
  DossierData,
  EtymologyAnalysis,
  RenderMode,
  SavedCrest,
  SurveyAnswers,
  ValueId,
} from '@/types/heraldry';
import { normalizeSurname } from '@/lib/heraldry/etymology';

const MAX_HISTORY = 30;
const MAX_SAVED_CRESTS = 24;
const MAX_SURVEY_STEP = INTERVIEW_STEPS.length;

const VALID_VALUE_IDS = new Set<ValueId>([
  'dienstbaarheid',
  'standvastigheid',
  'wijsheid',
  'bescheidenheid',
  'verbondenheid',
  'moed',
  'creativiteit',
  'vrijheid',
  'integriteit',
]);

const LEGACY_VALUE_MAP: Record<string, ValueId> = {
  trouw: 'standvastigheid',
  groei: 'vrijheid',
  waardigheid: 'integriteit',
  edelmoedigheid: 'wijsheid',
  zuiverheid: 'bescheidenheid',
  moed: 'moed',
  standvastigheid: 'standvastigheid',
};

function sanitizeSurveyAnswers(
  raw: Partial<SurveyAnswers> | undefined
): SurveyAnswers {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SURVEY_ANSWERS };
  }

  const migratedValues: ValueId[] = [];
  if (Array.isArray(raw.values)) {
    for (const val of raw.values) {
      const str = String(val);
      const mapped = VALID_VALUE_IDS.has(str as ValueId)
        ? (str as ValueId)
        : LEGACY_VALUE_MAP[str];
      if (mapped && !migratedValues.includes(mapped)) {
        migratedValues.push(mapped);
      }
    }
  }

  const cleanCustomValues: string[] = [];
  if (Array.isArray(raw.customValues)) {
    const seenCustom = new Set<string>();
    for (const entry of raw.customValues) {
      if (typeof entry !== 'string') continue;
      const trimmed = entry.trim().slice(0, 60);
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seenCustom.has(key)) {
        seenCustom.add(key);
        cleanCustomValues.push(trimmed);
      }
      if (cleanCustomValues.length >= 6) break;
    }
  }

  return {
    ...DEFAULT_SURVEY_ANSWERS,
    ...raw,
    familyName: typeof raw.familyName === 'string' ? raw.familyName : '',
    originPlace: typeof raw.originPlace === 'string' ? raw.originPlace : '',
    craftOrTradition:
      typeof raw.craftOrTradition === 'string' ? raw.craftOrTradition : '',
    foundedYear: typeof raw.foundedYear === 'string' ? raw.foundedYear : '',
    values:
      migratedValues.length > 0
        ? migratedValues.slice(0, 3)
        : [...DEFAULT_SURVEY_ANSWERS.values],
    customValues: cleanCustomValues,
    familyStory: typeof raw.familyStory === 'string' ? raw.familyStory : '',
    motto: typeof raw.motto === 'string' ? raw.motto : '',
    mottoLatin: typeof raw.mottoLatin === 'string' ? raw.mottoLatin : '',
    useLatinOnRibbon: Boolean(raw.useLatinOnRibbon),
  };
}

export interface DesignStore extends DesignStoreState {
  // Survey navigation & updates
  setSurveyStep: (step: number) => void;
  nextSurveyStep: () => void;
  prevSurveyStep: () => void;
  updateSurvey: (patch: Partial<SurveyAnswers>) => void;
  applyProposal: (proposalId: string) => void;

  // Studio config editing
  updateConfig: (
    patch: Partial<CoatOfArmsConfig>,
    options?: { recordHistory?: boolean }
  ) => void;
  replaceConfig: (
    nextConfig: CoatOfArmsConfig,
    options?: { recordHistory?: boolean }
  ) => void;
  applyAutoFixContrast: () => void;
  applyHarmoniousVariation: (seed?: number) => void;

  // Undo / Redo
  undo: () => void;
  redo: () => void;

  // Saved crests library
  saveCurrentCrest: () => SavedCrest;
  loadSavedCrest: (id: string) => void;
  deleteSavedCrest: (id: string) => void;

  // Presets & Share URL
  loadExamplePreset: (
    config: CoatOfArmsConfig,
    surveyAnswers?: Partial<SurveyAnswers>
  ) => void;
  loadFromShareParam: (param: string | null | undefined) => boolean;

  // View settings
  setRenderMode: (mode: RenderMode) => void;
  setCanvasTheme: (theme: CanvasTheme) => void;

  // Hybrid OpenRouter AI state (ephemeral, non-persisted)
  aiLocale: 'nl' | 'en' | null;
  aiDossierLocale: 'nl' | 'en' | null;
  proposalsLocale: 'nl' | 'en' | null;
  aiEtymology: EtymologyAnalysis | null;
  aiProposals: CrestProposal[] | null;
  aiDossierText: Partial<DossierData> | null;
  aiDossierOverrides: Partial<DossierData> | null;
  aiIllustrationUrl: string | null;
  setAiLocale: (locale: 'nl' | 'en') => void;
  setAiEtymology: (
    etymology: EtymologyAnalysis | null,
    locale?: 'nl' | 'en'
  ) => void;
  setAiProposals: (
    proposals: CrestProposal[] | null,
    locale?: 'nl' | 'en'
  ) => void;
  setProposals: (proposals: CrestProposal[], locale?: 'nl' | 'en') => void;
  setAiDossierText: (
    overrides: Partial<DossierData> | null,
    locale?: 'nl' | 'en'
  ) => void;
  setAiDossierOverrides: (
    overrides: Partial<DossierData> | null,
    locale?: 'nl' | 'en'
  ) => void;
  setAiIllustrationUrl: (url: string | null) => void;

  // Reset
  resetAll: (options?: { clearSaved?: boolean }) => void;
}

function createInitialState(): DesignStoreState {
  const initialAnswers: SurveyAnswers = { ...DEFAULT_SURVEY_ANSWERS };
  const synthesis = synthesizeFromSurvey(initialAnswers);

  return {
    surveyStep: 1,
    surveyAnswers: initialAnswers,
    config: synthesis.primary,
    proposals: synthesis.proposals,
    selectedProposalId: synthesis.proposals[0]?.id ?? 'voorstel',
    history: {
      past: [],
      future: [],
    },
    savedCrests: [],
    renderMode: 'color',
    canvasTheme: 'parchment',
    hasCompletedSurvey: false,
  };
}

function pushHistory(
  past: CoatOfArmsConfig[],
  entry: CoatOfArmsConfig
): CoatOfArmsConfig[] {
  const next = [...past, entry];
  if (next.length > MAX_HISTORY) {
    return next.slice(next.length - MAX_HISTORY);
  }
  return next;
}

const memoryStorage = new Map<string, string>();

const safeStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.getItem === 'function'
      ) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Fallback to in-memory storage
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.setItem === 'function'
      ) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name: string): void => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.removeItem === 'function'
      ) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.delete(name);
  },
};

export const useDesignStore = create<DesignStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      aiLocale: null,
      aiDossierLocale: null,
      proposalsLocale: 'nl',
      aiEtymology: null,
      aiProposals: null,
      aiDossierText: null,
      aiDossierOverrides: null,
      aiIllustrationUrl: null,

      setSurveyStep: (step: number) =>
        set({ surveyStep: Math.max(1, Math.min(MAX_SURVEY_STEP, step)) }),

      nextSurveyStep: () =>
        set((state) => ({
          surveyStep: Math.min(MAX_SURVEY_STEP, state.surveyStep + 1),
        })),

      prevSurveyStep: () =>
        set((state) => ({
          surveyStep: Math.max(1, state.surveyStep - 1),
        })),

      updateSurvey: (patch: Partial<SurveyAnswers>) => {
        const { surveyAnswers: prevAnswers, aiEtymology, aiLocale } = get();
        const nextAnswers = sanitizeSurveyAnswers({
          ...prevAnswers,
          ...patch,
        });
        const familyChanged =
          prevAnswers.familyName.trim().toLowerCase() !==
          nextAnswers.familyName.trim().toLowerCase();
        const effectiveLocale = aiLocale ?? undefined;
        const usableEtymology =
          !familyChanged &&
          aiEtymology &&
          (!aiEtymology.locale ||
            !effectiveLocale ||
            aiEtymology.locale === effectiveLocale)
            ? aiEtymology
            : null;
        const synthesis = synthesizeFromSurvey(nextAnswers, {
          aiEtymology: usableEtymology,
          locale: effectiveLocale,
        });
        set({
          surveyAnswers: nextAnswers,
          proposals: synthesis.proposals,
          proposalsLocale: effectiveLocale ?? 'nl',
          config: synthesis.primary,
          selectedProposalId: synthesis.proposals[0]?.id ?? 'voorstel',
          aiProposals: null,
          aiIllustrationUrl: null,
          ...(familyChanged
            ? {
                aiEtymology: null,
                aiDossierText: null,
                aiDossierOverrides: null,
                aiDossierLocale: null,
              }
            : {}),
        });
      },

      applyProposal: (proposalId: string) => {
        const { proposals, config, history } = get();
        const found = proposals.find((p) => p.id === proposalId);
        if (!found) return;

        set({
          config: { ...found.config },
          selectedProposalId: found.id,
          hasCompletedSurvey: true,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: [],
          },
        });
      },

      updateConfig: (patch, options) => {
        const recordHistory = options?.recordHistory ?? true;
        const { config, history } = get();
        const nextConfig: CoatOfArmsConfig = {
          ...config,
          ...patch,
        };
        const familyChanged =
          config.familyName.trim().toLowerCase() !==
          nextConfig.familyName.trim().toLowerCase();

        set({
          config: nextConfig,
          aiIllustrationUrl: null,
          ...(familyChanged
            ? {
                aiEtymology: null,
                aiDossierText: null,
                aiDossierOverrides: null,
                aiDossierLocale: null,
              }
            : {}),
          history: recordHistory
            ? {
                past: pushHistory(history.past, config),
                future: [],
              }
            : history,
        });
      },

      replaceConfig: (nextConfig, options) => {
        const recordHistory = options?.recordHistory ?? true;
        const { config, history } = get();
        const familyChanged =
          config.familyName.trim().toLowerCase() !==
          nextConfig.familyName.trim().toLowerCase();

        set({
          config: { ...nextConfig },
          aiIllustrationUrl: null,
          ...(familyChanged
            ? {
                aiEtymology: null,
                aiDossierText: null,
                aiDossierOverrides: null,
                aiDossierLocale: null,
              }
            : {}),
          history: recordHistory
            ? {
                past: pushHistory(history.past, config),
                future: [],
              }
            : history,
        });
      },

      applyAutoFixContrast: () => {
        const { config, history } = get();
        const fixed = autoFixContrast(config);
        set({
          config: fixed,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: [],
          },
        });
      },

      applyHarmoniousVariation: (seed?: number) => {
        const { config, history } = get();
        const varied = generateHarmoniousVariation(config, seed);
        set({
          config: varied,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: [],
          },
        });
      },

      undo: () => {
        const { history, config } = get();
        if (history.past.length === 0) return;

        const previous = history.past[history.past.length - 1];
        const remainingPast = history.past.slice(0, -1);

        set({
          config: previous,
          aiIllustrationUrl: null,
          history: {
            past: remainingPast,
            future: [config, ...history.future].slice(0, MAX_HISTORY),
          },
        });
      },

      redo: () => {
        const { history, config } = get();
        if (history.future.length === 0) return;

        const next = history.future[0];
        const remainingFuture = history.future.slice(1);

        set({
          config: next,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: remainingFuture,
          },
        });
      },

      saveCurrentCrest: () => {
        const { config, surveyAnswers, savedCrests } = get();
        const referenceId = generateCrestReferenceId(config);
        const now = new Date().toISOString();
        const entry: SavedCrest = {
          id: `${referenceId}-${Date.now()}`,
          savedAt: now,
          referenceId,
          config: { ...config },
          surveyAnswers: { ...surveyAnswers },
        };

        const filtered = savedCrests.filter(
          (item) => item.referenceId !== referenceId
        );
        const nextSaved = [entry, ...filtered].slice(0, MAX_SAVED_CRESTS);

        set({ savedCrests: nextSaved });
        return entry;
      },

      loadSavedCrest: (id: string) => {
        const { savedCrests, config, history } = get();
        const found = savedCrests.find((item) => item.id === id);
        if (!found) return;

        set({
          config: { ...found.config },
          surveyAnswers: found.surveyAnswers
            ? sanitizeSurveyAnswers(found.surveyAnswers)
            : get().surveyAnswers,
          hasCompletedSurvey: true,
          aiEtymology: null,
          aiProposals: null,
          aiDossierText: null,
          aiDossierOverrides: null,
          aiDossierLocale: null,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: [],
          },
        });
      },

      deleteSavedCrest: (id: string) => {
        set((state) => ({
          savedCrests: state.savedCrests.filter((item) => item.id !== id),
        }));
      },

      loadExamplePreset: (
        presetConfig: CoatOfArmsConfig,
        explicitAnswers?: Partial<SurveyAnswers>
      ) => {
        const { config, history } = get();
        const matchedExample = EXAMPLE_CRESTS.find(
          (ex) =>
            ex.familyName.toLowerCase() ===
            presetConfig.familyName.trim().toLowerCase()
        );

        const nextAnswers = sanitizeSurveyAnswers({
          ...(matchedExample?.surveyAnswers ?? {}),
          ...(explicitAnswers ?? {}),
          familyName: presetConfig.familyName,
          foundedYear: presetConfig.foundedYear ?? '',
          motto: presetConfig.motto,
          mottoLatin: presetConfig.mottoLatin ?? matchedExample?.surveyAnswers?.mottoLatin ?? '',
          useLatinOnRibbon: Boolean(presetConfig.useLatinMotto),
        });
        const synthesis = synthesizeFromSurvey(nextAnswers);

        set({
          surveyAnswers: nextAnswers,
          proposals: synthesis.proposals,
          selectedProposalId: synthesis.proposals[0]?.id ?? 'voorstel',
          config: { ...presetConfig },
          hasCompletedSurvey: true,
          aiEtymology: null,
          aiProposals: null,
          aiDossierText: null,
          aiDossierOverrides: null,
          aiDossierLocale: null,
          aiIllustrationUrl: null,
          history: {
            past: pushHistory(history.past, config),
            future: [],
          },
        });
      },

      loadFromShareParam: (param) => {
        const decoded = decodeCrestFromParam(param);
        if (!decoded) return false;

        set({
          config: decoded,
          surveyAnswers: sanitizeSurveyAnswers({
            ...get().surveyAnswers,
            familyName: decoded.familyName,
            foundedYear: decoded.foundedYear ?? '',
            motto: decoded.motto,
            mottoLatin: decoded.mottoLatin ?? '',
            useLatinOnRibbon: Boolean(decoded.useLatinMotto),
          }),
          hasCompletedSurvey: true,
          aiEtymology: null,
          aiProposals: null,
          aiDossierText: null,
          aiDossierOverrides: null,
          aiDossierLocale: null,
          aiIllustrationUrl: null,
          history: {
            past: [],
            future: [],
          },
        });
        return true;
      },

      setRenderMode: (mode: RenderMode) => set({ renderMode: mode }),

      setCanvasTheme: (theme: CanvasTheme) => set({ canvasTheme: theme }),

      setAiLocale: (locale) => {
        const { aiLocale, aiEtymology, aiDossierLocale } = get();
        if (aiLocale === locale && (!aiDossierLocale || aiDossierLocale === locale)) {
          return;
        }
        const keepEtymology =
          aiEtymology && aiEtymology.locale === locale ? aiEtymology : null;
        // Clear cross-locale dossier overrides while keeping coat of arms & proposals untouched
        set({
          aiLocale: locale,
          aiEtymology: keepEtymology,
          aiDossierText: null,
          aiDossierOverrides: null,
          aiDossierLocale: null,
        });
      },

      setAiEtymology: (etymology, locale) => {
        if (!etymology) {
          set({ aiEtymology: null });
          return;
        }
        const { surveyAnswers, aiLocale, aiProposals } = get();
        const effectiveLocale = locale ?? etymology.locale ?? aiLocale ?? undefined;
        const stamped: EtymologyAnalysis = effectiveLocale
          ? { ...etymology, locale: effectiveLocale }
          : { ...etymology };

        const currentNorm = normalizeSurname(surveyAnswers.familyName);
        const etyNorm =
          stamped.normalized?.trim().toLowerCase() ||
          normalizeSurname(stamped.surname || '');

        if (currentNorm && etyNorm && currentNorm === etyNorm && !aiProposals) {
          const synthesis = synthesizeFromSurvey(surveyAnswers, {
            aiEtymology: stamped,
            locale: effectiveLocale,
          });
          set({
            aiEtymology: stamped,
            ...(effectiveLocale ? { aiLocale: effectiveLocale } : {}),
            proposals: synthesis.proposals,
            proposalsLocale: effectiveLocale ?? 'nl',
            config: synthesis.primary,
            selectedProposalId: synthesis.proposals[0]?.id ?? 'voorstel',
            aiIllustrationUrl: null,
          });
          return;
        }

        set({
          aiEtymology: stamped,
          ...(effectiveLocale ? { aiLocale: effectiveLocale } : {}),
        });
      },

      setAiProposals: (proposals, locale) => {
        if (!proposals || proposals.length === 0) {
          set({ aiProposals: null });
          return;
        }
        const { selectedProposalId } = get();
        const selected =
          proposals.find((p) => p.id === selectedProposalId) ?? proposals[0];
        set({
          aiProposals: proposals,
          proposals,
          proposalsLocale: locale ?? get().aiLocale ?? 'nl',
          selectedProposalId: selected.id,
          config: { ...selected.config },
          aiIllustrationUrl: null,
          ...(locale ? { aiLocale: locale } : {}),
        });
      },

      setProposals: (proposals, locale) => {
        if (!proposals || proposals.length === 0) return;
        const { selectedProposalId, aiLocale } = get();
        const selected =
          proposals.find((p) => p.id === selectedProposalId) ?? proposals[0];
        set({
          proposals,
          proposalsLocale: locale ?? aiLocale ?? 'nl',
          selectedProposalId: selected.id,
          config: { ...selected.config },
          aiIllustrationUrl: null,
        });
      },

      setAiDossierText: (overrides, locale) => {
        const currentLocale = get().aiLocale;
        if (overrides && locale && currentLocale && locale !== currentLocale) {
          return;
        }
        set({
          aiDossierText: overrides,
          aiDossierOverrides: overrides,
          aiDossierLocale: overrides ? (locale ?? currentLocale ?? null) : null,
        });
      },

      setAiDossierOverrides: (overrides, locale) => {
        const currentLocale = get().aiLocale;
        if (overrides && locale && currentLocale && locale !== currentLocale) {
          return;
        }
        set({
          aiDossierText: overrides,
          aiDossierOverrides: overrides,
          aiDossierLocale: overrides ? (locale ?? currentLocale ?? null) : null,
        });
      },

      setAiIllustrationUrl: (url) => set({ aiIllustrationUrl: url }),

      resetAll: (options) => {
        const fresh = createInitialState();
        set({
          ...fresh,
          aiEtymology: null,
          aiProposals: null,
          aiDossierText: null,
          aiDossierOverrides: null,
          aiDossierLocale: null,
          proposalsLocale: 'nl',
          aiIllustrationUrl: null,
          savedCrests: options?.clearSaved ? [] : get().savedCrests,
        });
      },
    }),
    {
      name: 'wapenatelier-store-v3',
      version: 3,
      storage: createJSONStorage(() => safeStateStorage),
      migrate: (persistedState: unknown) => {
        const fresh = createInitialState();
        if (!persistedState || typeof persistedState !== 'object') {
          return fresh;
        }
        const raw = persistedState as Partial<DesignStoreState>;
        const sanitizedAnswers = sanitizeSurveyAnswers(raw.surveyAnswers);
        const synthesis = synthesizeFromSurvey(sanitizedAnswers);
        const step =
          typeof raw.surveyStep === 'number'
            ? Math.max(1, Math.min(MAX_SURVEY_STEP, raw.surveyStep))
            : 1;

        return {
          ...fresh,
          ...raw,
          surveyStep: step,
          surveyAnswers: sanitizedAnswers,
          config: raw.config ? { ...raw.config } : synthesis.primary,
          proposals:
            Array.isArray(raw.proposals) && raw.proposals.length > 0
              ? raw.proposals
              : synthesis.proposals,
          savedCrests: Array.isArray(raw.savedCrests)
            ? raw.savedCrests.map((c) => ({
                ...c,
                surveyAnswers: c.surveyAnswers
                  ? sanitizeSurveyAnswers(c.surveyAnswers)
                  : undefined,
              }))
            : [],
        };
      },
      partialize: (state) => ({
        surveyStep: state.surveyStep,
        surveyAnswers: state.surveyAnswers,
        config: state.config,
        proposals: state.proposals,
        selectedProposalId: state.selectedProposalId,
        savedCrests: state.savedCrests,
        renderMode: state.renderMode,
        canvasTheme: state.canvasTheme,
        hasCompletedSurvey: state.hasCompletedSurvey,
      }),
    }
  )
);

export const selectCanUndo = (state: DesignStore) =>
  state.history.past.length > 0;
export const selectCanRedo = (state: DesignStore) =>
  state.history.future.length > 0;
