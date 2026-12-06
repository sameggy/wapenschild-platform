import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { WizardShell } from '@/components/wizard';
import { localizeProposalMeta } from '@/components/studio/studioI18n';
import { getCharge } from '@/data/charges';
import { DEFAULT_CREST_CONFIG, DEFAULT_SURVEY_ANSWERS } from '@/data/examples';
import { getTincture, isColour, isMetal } from '@/data/tinctures';
import { useLocaleStore } from '@/lib/i18n';
import {
  sanitizeCoatOfArmsConfig,
  sanitizeSurveyAnswers,
  useDesignStore,
} from '@/store/designStore';
import type {
  ChargeId,
  CoatOfArmsConfig,
  CrestProposal,
  DivisionId,
  OrdinaryId,
  ShieldShape,
  SurveyAnswers,
  TinctureId,
  ValueId,
} from '@/types/heraldry';
import { generateBlazon } from '../blazon';
import { resolveMottoPillars, synthesizePersonalMottos } from '../mottoSynthesizer';
import { generateDossier, generateSymbolismStory } from '../story';
import { synthesizeFromSurvey } from '../synthesizer';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/wizard',
  useSearchParams: () => new URLSearchParams(),
}));

describe('Wizard & Store Crash Regression Suite', () => {
  const originalFetch = global.fetch;

  beforeEach(async () => {
    const storage = useDesignStore.persist.getOptions().storage;
    await storage?.removeItem('wapenatelier-store-v3');
    useLocaleStore.setState({ locale: 'nl', hasExplicitChoice: true });
    useDesignStore.getState().resetAll({ clearSaved: true });
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    cleanup();
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('handles empty values: [] safely across synthesis, mottos, blazon, and dossier in NL and EN', () => {
    const emptyValuesAnswers: SurveyAnswers = {
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: 'Vermeulen',
      originPlace: 'Brugge',
      values: [],
      customValues: [],
    };

    for (const locale of ['nl', 'en'] as const) {
      const synth = synthesizeFromSurvey(emptyValuesAnswers, { locale });
      expect(synth.proposals.length).toBe(3);

      const mottos = synthesizePersonalMottos(emptyValuesAnswers, {
        count: 3,
        locale,
      });
      expect(mottos.length).toBe(3);

      const pillars = resolveMottoPillars('', undefined, emptyValuesAnswers, locale);
      expect(pillars.pillars.length).toBe(3);

      const blazon = generateBlazon(synth.primary, locale);
      expect(blazon.length).toBeGreaterThan(10);

      const dossier = generateDossier(synth.primary, emptyValuesAnswers, {
        locale,
      });
      expect(dossier.elements.length).toBe(5);
      expect(dossier.colorMeanings.length).toBeGreaterThan(0);

      const story = generateSymbolismStory(synth.primary, emptyValuesAnswers, {
        locale,
      });
      expect(story.paragraphs.length).toBe(3);
    }
  });

  it('does not throw when legacy or unknown value/tincture/charge IDs are passed directly', () => {
    // Regression for live production TypeError: Cannot read properties of undefined (reading 'label')
    const legacyAnswers: Partial<SurveyAnswers> = {
      familyName: 'Peeters',
      values: ['trouw', 'groei', 'nonexistent-value'] as unknown as ValueId[],
    };

    for (const locale of ['nl', 'en'] as const) {
      const dossier = generateDossier(DEFAULT_CREST_CONFIG, legacyAnswers, {
        locale,
      });
      expect(dossier.colorMeanings.length).toBeGreaterThan(0);
      const story = generateSymbolismStory(DEFAULT_CREST_CONFIG, legacyAnswers, {
        locale,
      });
      expect(story.paragraphs.length).toBe(3);
    }

    // Regression for live production TypeError: Cannot read properties of undefined (reading 'kind')
    const unknownTincture = 'blue' as unknown as TinctureId;
    const unknownCharge = 'dragon' as unknown as ChargeId;
    const unknownDivision = 'chevron-split' as unknown as DivisionId;
    const unknownOrdinary = 'saltire' as unknown as OrdinaryId;
    const unknownShape = 'heater' as unknown as ShieldShape;

    expect(getTincture(unknownTincture).id).toBe('azuur');
    expect(isMetal(unknownTincture)).toBe(false);
    expect(isColour(unknownTincture)).toBe(true);
    expect(getCharge(unknownCharge).id).toBe('lion');

    const malformedConfig: CoatOfArmsConfig = {
      ...DEFAULT_CREST_CONFIG,
      shieldShape: unknownShape,
      division: unknownDivision,
      fieldColor: unknownTincture,
      secondaryFieldColor: 'gold' as unknown as TinctureId,
      ordinary: unknownOrdinary,
      ordinaryColor: 'silver' as unknown as TinctureId,
      mainCharge: unknownCharge,
      chargeColor: 'gold' as unknown as TinctureId,
      crestCharge: unknownCharge,
    };

    for (const locale of ['nl', 'en'] as const) {
      expect(() => generateBlazon(malformedConfig, locale)).not.toThrow();
      expect(() =>
        generateDossier(malformedConfig, legacyAnswers, { locale })
      ).not.toThrow();
      expect(() =>
        generateSymbolismStory(malformedConfig, legacyAnswers, { locale })
      ).not.toThrow();
      expect(() =>
        localizeProposalMeta(
          {
            id: 'voorstel',
            style: 'voorstel',
            title: 'Old',
            subtitle: 'Old',
            reasoning: 'Old',
            config: malformedConfig,
          } as CrestProposal,
          locale === 'en' ? 'nl' : 'en',
          locale
        )
      ).not.toThrow();
    }
  });

  it('sanitizes legacy persisted v3 localStorage state during rehydration', async () => {
    const legacyV3Payload = {
      state: {
        surveyStep: 6,
        surveyAnswers: {
          familyName: 'Peeters',
          values: ['trouw', 'groei', 'waardigheid'],
          // Missing originPlace, craftOrTradition, foundedYear, customValues, mottoLatin, familyStory
        },
        config: {
          familyName: 'Peeters',
          shieldShape: 'heater',
          division: 'plain',
          fieldColor: 'blue',
          ordinary: 'none',
          mainCharge: 'dragon',
          chargeColor: 'gold',
          chargeLayout: 'single',
          ornaments: 'full',
        },
        proposals: [
          null,
          {
            id: 'voorstel',
            style: 'voorstel',
            isPrimary: true,
            title: 'Legacy',
            subtitle: 'Legacy',
            reasoning: 'Legacy',
            config: {
              familyName: 'Peeters',
              shieldShape: 'heater',
              division: 'plain',
              fieldColor: 'blue',
              ordinary: 'none',
              mainCharge: 'dragon',
              chargeColor: 'gold',
              chargeLayout: 'single',
              ornaments: 'full',
            },
            blazon: '',
          },
        ],
        selectedProposalId: 'nonexistent-id',
        renderMode: 'invalid-mode',
        canvasTheme: 'invalid-theme',
      },
      version: 3,
    };

    const storage = useDesignStore.persist.getOptions().storage;
    await storage?.setItem(
      'wapenatelier-store-v3',
      legacyV3Payload as unknown as { state: never; version: number }
    );

    await useDesignStore.persist.rehydrate();
    const state = useDesignStore.getState();

    expect(state.surveyStep).toBe(4);
    expect(state.surveyAnswers.values).toEqual([
      'standvastigheid',
      'vrijheid',
      'integriteit',
    ]);
    expect(state.surveyAnswers.customValues).toEqual([]);
    expect(state.surveyAnswers.originPlace).toBe('');
    expect(state.surveyAnswers.mottoLatin).toBe('');
    expect(state.config.fieldColor).not.toBe('blue');
    expect(state.config.mainCharge).not.toBe('dragon');
    expect(state.proposals.length).toBeGreaterThan(0);
    expect(state.proposals[0].config.fieldColor).not.toBe('blue');
    expect(state.renderMode).toBe('color');
    expect(state.canvasTheme).toBe('parchment');
  });

  it('sanitizes same-version (v4) corrupted persisted state via merge hook', async () => {
    const corruptedSameVersionPayload = {
      state: {
        surveyStep: Number.NaN,
        surveyAnswers: {
          familyName: 'De Vries',
          values: ['trouw'],
        },
        config: {
          fieldColor: 'invalid-color',
          mainCharge: 'invalid-charge',
        },
        proposals: [],
      },
      version: 4,
    };

    const storage = useDesignStore.persist.getOptions().storage;
    await storage?.setItem(
      'wapenatelier-store-v3',
      corruptedSameVersionPayload as unknown as { state: never; version: number }
    );

    await useDesignStore.persist.rehydrate();
    const state = useDesignStore.getState();

    expect(state.surveyStep).toBe(1);
    expect(state.surveyAnswers.values).toEqual(['standvastigheid']);
    expect(state.config.fieldColor).toBeDefined();
    expect(state.proposals.length).toBe(3);

    const sanitizedAnswers = sanitizeSurveyAnswers({
      values: ['trouw', 'edelmoedigheid'] as unknown as ValueId[],
    });
    expect(sanitizedAnswers.values).toEqual(['standvastigheid', 'wijsheid']);

    const sanitizedCfg = sanitizeCoatOfArmsConfig(
      { fieldColor: 'nope', mainCharge: 'nope' },
      DEFAULT_CREST_CONFIG
    );
    expect(sanitizedCfg.fieldColor).toBe(DEFAULT_CREST_CONFIG.fieldColor);
    expect(sanitizedCfg.mainCharge).toBe(DEFAULT_CREST_CONFIG.mainCharge);
  });

  it('renders WizardShell across all 4 steps in both NL and EN with empty values and after legacy hydration', async () => {
    const synth = synthesizeFromSurvey({
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: 'Vermeulen',
      originPlace: 'Brugge',
      values: [],
    });

    for (const locale of ['nl', 'en'] as const) {
      useLocaleStore.setState({ locale, hasExplicitChoice: true });

      for (const step of [1, 2, 3, 4]) {
        useDesignStore.setState({
          surveyStep: step,
          surveyAnswers: {
            ...DEFAULT_SURVEY_ANSWERS,
            familyName: 'Vermeulen',
            originPlace: 'Brugge',
            values: [],
            customValues: [],
          },
          proposals: synth.proposals,
          aiProposals: synth.proposals,
          selectedProposalId: synth.proposals[0].id,
          config: synth.primary,
        });

        const { unmount } = render(<WizardShell />);
        expect(screen.getByText(`${step} / 4`)).toBeInTheDocument();
        unmount();
      }
    }
  });
});
