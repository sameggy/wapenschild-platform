import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { DEFAULT_SURVEY_ANSWERS } from '@/data/examples';
import {
  autoFixContrast,
  decodeCrestFromParam,
  generateCrestReferenceId,
  generateHarmoniousVariation,
  synthesizeFromSurvey,
} from '@/lib/heraldry';
import type { DesignStoreState } from '@/types/design';
import type {
  CanvasTheme,
  CoatOfArmsConfig,
  RenderMode,
  SavedCrest,
  SurveyAnswers,
} from '@/types/heraldry';

const MAX_HISTORY = 30;
const MAX_SAVED_CRESTS = 24;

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
  loadExamplePreset: (config: CoatOfArmsConfig) => void;
  loadFromShareParam: (param: string | null | undefined) => boolean;

  // View settings
  setRenderMode: (mode: RenderMode) => void;
  setCanvasTheme: (theme: CanvasTheme) => void;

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
    selectedProposalId: synthesis.proposals[0]?.id ?? null,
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

      setSurveyStep: (step: number) =>
        set({ surveyStep: Math.max(1, Math.min(6, step)) }),

      nextSurveyStep: () =>
        set((state) => ({
          surveyStep: Math.min(6, state.surveyStep + 1),
        })),

      prevSurveyStep: () =>
        set((state) => ({
          surveyStep: Math.max(1, state.surveyStep - 1),
        })),

      updateSurvey: (patch: Partial<SurveyAnswers>) => {
        const nextAnswers: SurveyAnswers = {
          ...get().surveyAnswers,
          ...patch,
        };
        const synthesis = synthesizeFromSurvey(nextAnswers);
        set({
          surveyAnswers: nextAnswers,
          proposals: synthesis.proposals,
          config: synthesis.primary,
          selectedProposalId:
            synthesis.cantingMatch && !nextAnswers.preferredCharge
              ? 'sprekend'
              : 'klassiek',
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

        set({
          config: nextConfig,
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

        set({
          config: { ...nextConfig },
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

        // Deduplicate by referenceId so saving the exact same crest updates timestamp cleanly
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
            ? { ...found.surveyAnswers }
            : get().surveyAnswers,
          hasCompletedSurvey: true,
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

      loadExamplePreset: (presetConfig: CoatOfArmsConfig) => {
        const { config, history } = get();
        const nextAnswers: SurveyAnswers = {
          ...get().surveyAnswers,
          familyName: presetConfig.familyName,
          foundedYear: presetConfig.foundedYear ?? '',
          preferredCharge: presetConfig.mainCharge,
          preferredOrdinary: presetConfig.ordinary,
          preferredShieldShape: presetConfig.shieldShape,
          preferredOrnaments: presetConfig.ornaments,
          motto: presetConfig.motto,
          mottoTranslation: presetConfig.mottoTranslation ?? presetConfig.motto,
        };
        const synthesis = synthesizeFromSurvey(nextAnswers);

        set({
          surveyAnswers: nextAnswers,
          proposals: synthesis.proposals,
          config: { ...presetConfig },
          hasCompletedSurvey: true,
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
          hasCompletedSurvey: true,
          history: {
            past: [],
            future: [],
          },
        });
        return true;
      },

      setRenderMode: (mode: RenderMode) => set({ renderMode: mode }),

      setCanvasTheme: (theme: CanvasTheme) => set({ canvasTheme: theme }),

      resetAll: (options) => {
        const fresh = createInitialState();
        set({
          ...fresh,
          savedCrests: options?.clearSaved ? [] : get().savedCrests,
        });
      },
    }),
    {
      name: 'wapenatelier-store-v2',
      storage: createJSONStorage(() => safeStateStorage),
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
