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
  it('round-trips a full CoatOfArmsConfig including UTF-8 accents cleanly', () => {
    const config: CoatOfArmsConfig = {
      familyName: 'Van der Bèke-D’Hooghe',
      foundedYear: '1642',
      shieldShape: 'french',
      division: 'quarterly',
      fieldColor: 'azuur',
      secondaryFieldColor: 'goud',
      ordinary: 'fess-wavy',
      ordinaryColor: 'zilver',
      mainCharge: 'ship',
      chargeColor: 'keel',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'star-8',
      chiefChargeColor: 'zilver',
      ornaments: 'full',
      crestCharge: 'eagle',
      motto: 'Één van Geest & Trouw',
      mottoTranslation: 'Één van Geest en Trouw',
      showMotto: true,
    };

    const encoded = encodeCrestToParam(config);
    expect(encoded).not.toMatch(/[+/=]/); // strict base64url

    const decoded = decodeCrestFromParam(encoded);
    expect(decoded).toEqual(config);

    const url = buildShareUrl(config, 'https://wapenatelier.be/result/');
    expect(url).toBe(`https://wapenatelier.be/result/?w=${encoded}`);
  });

  it('round-trips all 6 example crests faithfully', () => {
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

    // Tampered enum value inside valid base64url JSON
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

describe('Zustand Design Store', () => {
  beforeEach(() => {
    useDesignStore.getState().resetAll({ clearSaved: true });
  });

  it('updates survey answers and generates 3 live proposals', () => {
    useDesignStore.getState().updateSurvey({
      familyName: 'Van den Berg',
      region: 'heuvels',
      values: ['standvastigheid', 'edelmoedigheid'],
    });

    const state = useDesignStore.getState();
    expect(state.surveyAnswers.familyName).toBe('Van den Berg');
    expect(state.proposals).toHaveLength(3);
    expect(state.config.familyName).toBe('Van den Berg');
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

    const param = encodeCrestToParam(EXAMPLE_CRESTS[1].config);
    expect(useDesignStore.getState().loadFromShareParam(param)).toBe(true);
    expect(useDesignStore.getState().config.familyName).toBe('De Vries');
    expect(useDesignStore.getState().loadFromShareParam('invalid')).toBe(false);
  });
});
