import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  DesignState,
  FamilyInfo,
  DesignValues,
  Etymology,
  ElementSelection,
} from '@/types/design';
import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';

interface DesignStore extends DesignState {
  // Session management
  initSession: () => void;
  resetDesign: () => void;

  // Navigation
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Step 1: Family Info
  setFamilyInfo: (info: FamilyInfo) => void;

  // Step 2: Values
  setValues: (values: DesignValues) => void;

  // Step 3: Etymology
  setEtymology: (etymology: Etymology) => void;
  confirmEtymology: () => void;

  // Step 4: Element Selection
  setElementSelection: (selection: ElementSelection) => void;

  // Step 5: Confirmation
  setCoatOfArmsConfig: (config: CoatOfArmsConfig) => void;
  setBlazon: (blazon: Blazon) => void;

  // Generated content
  setGeneratedImageUrl: (url: string) => void;
  setPresentationUrl: (url: string) => void;

  // Complete
  markComplete: () => void;
  setDesignId: (id: string) => void;
}

const initialState: DesignState = {
  currentStep: 1,
  isComplete: false,
  familyInfo: null,
  values: null,
  etymology: null,
  etymologyConfirmed: false,
  elementSelection: null,
  coatOfArmsConfig: null,
  blazon: null,
  generatedImageUrl: null,
  presentationUrl: null,
  sessionId: null,
  designId: null,
};

export const useDesignStore = create<DesignStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Session management
      initSession: () => {
        const { sessionId } = get();
        if (!sessionId) {
          set({ sessionId: uuidv4() });
        }
      },

      resetDesign: () => {
        set({
          ...initialState,
          sessionId: get().sessionId, // Keep the session
        });
      },

      // Navigation
      setCurrentStep: (step: number) => set({ currentStep: step }),

      nextStep: () => {
        const { currentStep } = get();
        if (currentStep < 5) {
          set({ currentStep: currentStep + 1 });
        }
      },

      prevStep: () => {
        const { currentStep } = get();
        if (currentStep > 1) {
          set({ currentStep: currentStep - 1 });
        }
      },

      // Step 1: Family Info
      setFamilyInfo: (info: FamilyInfo) => set({ familyInfo: info }),

      // Step 2: Values
      setValues: (values: DesignValues) => set({ values }),

      // Step 3: Etymology
      setEtymology: (etymology: Etymology) => set({ etymology }),
      confirmEtymology: () => set({ etymologyConfirmed: true }),

      // Step 4: Element Selection
      setElementSelection: (selection: ElementSelection) =>
        set({ elementSelection: selection }),

      // Step 5: Confirmation
      setCoatOfArmsConfig: (config: CoatOfArmsConfig) =>
        set({ coatOfArmsConfig: config }),

      setBlazon: (blazon: Blazon) => set({ blazon }),

      // Generated content
      setGeneratedImageUrl: (url: string) => set({ generatedImageUrl: url }),
      setPresentationUrl: (url: string) => set({ presentationUrl: url }),

      // Complete
      markComplete: () => set({ isComplete: true }),
      setDesignId: (id: string) => set({ designId: id }),
    }),
    {
      name: 'wapenschild-design',
      partialize: (state) => ({
        // Only persist these fields
        sessionId: state.sessionId,
        currentStep: state.currentStep,
        familyInfo: state.familyInfo,
        values: state.values,
        etymology: state.etymology,
        etymologyConfirmed: state.etymologyConfirmed,
        elementSelection: state.elementSelection,
        coatOfArmsConfig: state.coatOfArmsConfig,
        blazon: state.blazon,
        generatedImageUrl: state.generatedImageUrl,
        presentationUrl: state.presentationUrl,
        designId: state.designId,
        isComplete: state.isComplete,
      }),
    }
  )
);

// Selectors for common data needs
export const selectFamilyName = (state: DesignStore) =>
  state.familyInfo?.familyName || '';

export const selectCanProceed = (state: DesignStore) => {
  const { currentStep, familyInfo, values, etymologyConfirmed, elementSelection } =
    state;

  switch (currentStep) {
    case 1:
      return familyInfo !== null && familyInfo.familyName.trim().length > 0;
    case 2:
      return values !== null && values.selectedValues.length > 0;
    case 3:
      return etymologyConfirmed;
    case 4:
      return (
        elementSelection !== null &&
        elementSelection.mainCharge !== '' &&
        elementSelection.fieldColor !== ''
      );
    case 5:
      return true;
    default:
      return false;
  }
};

export const selectProgress = (state: DesignStore) => {
  return (state.currentStep / 5) * 100;
};
