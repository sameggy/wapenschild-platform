import { beforeEach, describe, expect, it } from 'vitest';
import { EXAMPLE_CRESTS } from '@/data/examples';
import { useDesignStore } from '@/store/designStore';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import {
  buildShareUrl,
  decodeCrestFromParam,
  encodeCrestToParam,
} from '../shareUrl';

describe('URL State Codec (?w=...)', () => {
  it('round-trips a full chief-triad CoatOfArmsConfig including UTF-8 accents and Latin motto', () => {
    const config: CoatOfArmsConfig = {
      familyName: 'Van der Bèke-D’Hooghe',
      foundedYear: '1642',
      shieldShape: 'french',
      division: 'plain',
      fieldColor: 'azuur',
      ordinary: 'none',
      mainCharge: 'triple-mount',
      chargeColor: 'zilver',
      chargeLayout: 'chief-triad',
      chiefCharge: 'peony',
      chiefChargeColor: 'zilver',
      chiefCenterCharge: 'star-8',
      chiefCenterChargeColor: 'goud',
      ornaments: 'full',
      crestCharge: 'star-8',
      motto: 'Één van Geest & Trouw',
      mottoLatin: 'Una Mente et Fide',
      useLatinMotto: true,
      mottoTranslation: 'Una Mente et Fide',
      showMotto: true,
    };

    const encoded = encodeCrestToParam(config);
    expect(encoded).not.toMatch(/[+/=]/);

    const decoded = decodeCrestFromParam(encoded);
    expect(decoded).toEqual(config);

    const url = buildShareUrl(config, 'https://wapenatelier.be/result/');
    expect(url).toBe(`https://wapenatelier.be/result/?w=${encoded}`);
  });

  it('remains backward-compatible with legacy v1 share links lacking v2 optional keys', () => {
    const legacyPayload = Buffer.from(
      JSON.stringify({
        v: 1,
        fn: 'Peeters',
        sh: 'spanish',
        dv: 'plain',
        fc: 'keel',
        or: 'none',
        mc: 'key',
        cc: 'goud',
        cl: 'three-2-1',
        on: 'full',
        cr: 'key',
        mo: 'Fortiter et Fideliter',
        sm: 1,
      })
    )
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');

    const decoded = decodeCrestFromParam(legacyPayload);
    expect(decoded).not.toBeNull();
    expect(decoded?.familyName).toBe('Peeters');
    expect(decoded?.mainCharge).toBe('key');
    expect(decoded?.chiefCenterCharge).toBeUndefined();
  });

  it('round-trips all flagship example crests faithfully', () => {
    for (const example of EXAMPLE_CRESTS) {
      const encoded = encodeCrestToParam(example.config);
      const decoded = decodeCrestFromParam(encoded);
      expect(decoded).toEqual(example.config);
    }
  });

  it('safely returns null on invalid, corrupted, or tampered params', () => {
    expect(decodeCrestFromParam(null)).toBeNull();
    expect(decodeCrestFromParam(undefined)).toBeNull();
    expect(decodeCrestFromParam('')).toBeNull();
    expect(decodeCrestFromParam('!!!not-valid-base64!!!')).toBeNull();

    const badJson = Buffer.from(
      JSON.stringify({
        v: 1,
        fn: 'Test',
        sh: 'invalid-shape',
        dv: 'plain',
        fc: 'azuur',
        or: 'none',
        mc: 'lion',
        cc: 'goud',
        cl: 'single',
        on: 'full',
        mo: 'Test',
        sm: 1,
      })
    )
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');

    expect(decodeCrestFromParam(badJson)).toBeNull();
  });
});

describe('Zustand Design Store v3', () => {
  beforeEach(() => {
    useDesignStore.getState().resetAll({ clearSaved: true });
  });

  it('clamps 4-step interview navigation and updates live proposals', () => {
    useDesignStore.getState().setSurveyStep(99);
    expect(useDesignStore.getState().surveyStep).toBe(4);
    useDesignStore.getState().setSurveyStep(0);
    expect(useDesignStore.getState().surveyStep).toBe(1);

    useDesignStore.getState().updateSurvey({
      familyName: 'Eggermont',
      originPlace: 'Leuven / Gasthuisberg',
      craftOrTradition: 'Geneeskunde en zorg',
      values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
    });

    const state = useDesignStore.getState();
    expect(state.surveyAnswers.familyName).toBe('Eggermont');
    expect(state.proposals).toHaveLength(3);
    expect(state.config.mainCharge).toBe('triple-mount');
    expect(state.config.chargeLayout).toBe('chief-triad');
  });

  it('populates full example dossier answers when loadExamplePreset is called', () => {
    const eggermont = EXAMPLE_CRESTS[0];
    useDesignStore.getState().loadExamplePreset(eggermont.config);

    const state = useDesignStore.getState();
    expect(state.config.familyName).toBe('Eggermont');
    expect(state.surveyAnswers.originPlace).toBe('Leuven / Gasthuisberg');
    expect(state.surveyAnswers.craftOrTradition).toContain('Geneeskunde');
  });

  it('supports undo/redo history up to 30 steps', () => {
    const store = useDesignStore.getState();
    const initialColor = store.config.fieldColor;

    store.updateConfig({ fieldColor: 'keel' });
    store.updateConfig({ fieldColor: 'sinopel' });

    expect(useDesignStore.getState().config.fieldColor).toBe('sinopel');
    expect(useDesignStore.getState().history.past).toHaveLength(2);

    useDesignStore.getState().undo();
    expect(useDesignStore.getState().config.fieldColor).toBe('keel');

    useDesignStore.getState().undo();
    expect(useDesignStore.getState().config.fieldColor).toBe(initialColor);

    useDesignStore.getState().redo();
    expect(useDesignStore.getState().config.fieldColor).toBe('keel');
  });

  it('saves, reloads, and deletes crests and loads from share param', () => {
    const store = useDesignStore.getState();
    store.updateConfig({ familyName: 'Peeters', mainCharge: 'key' });
    const saved = useDesignStore.getState().saveCurrentCrest();

    expect(useDesignStore.getState().savedCrests).toHaveLength(1);

    useDesignStore.getState().updateConfig({ familyName: 'Andere Naam' });
    useDesignStore.getState().loadSavedCrest(saved.id);
    expect(useDesignStore.getState().config.familyName).toBe('Peeters');

    useDesignStore.getState().deleteSavedCrest(saved.id);
    expect(useDesignStore.getState().savedCrests).toHaveLength(0);

    const param = encodeCrestToParam(EXAMPLE_CRESTS[3].config);
    expect(useDesignStore.getState().loadFromShareParam(param)).toBe(true);
    expect(useDesignStore.getState().config.familyName).toBe('De Vries');
    expect(useDesignStore.getState().loadFromShareParam('invalid')).toBe(false);
  });
});
