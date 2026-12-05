import { describe, expect, it } from 'vitest';
import { EXAMPLE_CRESTS, HERO_PRESETS } from '@/data/examples';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import {
  autoFixContrast,
  checkTinctureContrast,
  validateCoatOfArms,
} from '../rules';

const validBaseConfig: CoatOfArmsConfig = {
  familyName: 'Eggermont',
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
  motto: 'Door anderen op te tillen, stijgen wij',
  showMotto: true,
};

describe('Rule of Tincture & Heraldic Coach', () => {
  it('checks metal-on-colour contrast accurately', () => {
    expect(checkTinctureContrast('azuur', 'goud')).toBe(true);
    expect(checkTinctureContrast('keel', 'zilver')).toBe(true);
    expect(checkTinctureContrast('goud', 'zilver')).toBe(false);
    expect(checkTinctureContrast('keel', 'azuur')).toBe(false);
    expect(checkTinctureContrast('sabel', 'sinopel')).toBe(false);
  });

  it('validates a clean 3-tincture chief-triad coat of arms with score 100', () => {
    const result = validateCoatOfArms(validBaseConfig);
    expect(result.status).toBe('valid');
    expect(result.isValid).toBe(true);
    expect(result.score).toBe(100);
    expect(result.issues).toHaveLength(0);
  });

  it('detects colour-on-colour violation on chiefCenterCharge in chief-triad', () => {
    const broken: CoatOfArmsConfig = {
      ...validBaseConfig,
      chiefCenterChargeColor: 'keel', // colour on azuur!
    };
    const result = validateCoatOfArms(broken);
    expect(result.status).toBe('violation');
    expect(result.isValid).toBe(false);
    expect(
      result.issues.some((i) => i.id === 'chief-center-charge-violation')
    ).toBe(true);

    const fixed = autoFixContrast(broken);
    expect(validateCoatOfArms(fixed).isValid).toBe(true);
    expect(validateCoatOfArms(fixed).score).toBe(100);
  });

  it('detects colour-on-colour violation on main charge', () => {
    const broken: CoatOfArmsConfig = {
      ...validBaseConfig,
      chargeLayout: 'single',
      fieldColor: 'azuur',
      chargeColor: 'keel',
    };
    const result = validateCoatOfArms(broken);
    expect(result.status).toBe('violation');
    expect(result.isValid).toBe(false);
    expect(result.issues.some((i) => i.id === 'charge-tincture-violation')).toBe(
      true
    );
  });

  it('detects metal-on-metal violation on ordinary', () => {
    const broken: CoatOfArmsConfig = {
      ...validBaseConfig,
      chargeLayout: 'single',
      fieldColor: 'goud',
      ordinary: 'chevron',
      ordinaryColor: 'zilver',
      chargeColor: 'sabel',
    };
    const result = validateCoatOfArms(broken);
    expect(result.status).toBe('violation');
    expect(
      result.issues.some((i) => i.id === 'ordinary-tincture-violation')
    ).toBe(true);
  });

  it('detects chief charge violation on a chief ordinary', () => {
    const broken: CoatOfArmsConfig = {
      ...validBaseConfig,
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'goud',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'with-ordinary',
      chiefCharge: 'wheat',
      chiefChargeColor: 'zilver',
    };
    const result = validateCoatOfArms(broken);
    expect(result.status).toBe('violation');
    expect(result.issues.some((i) => i.id === 'chief-charge-violation')).toBe(
      true
    );
  });

  it('detects identical tinctures in a divided field', () => {
    const broken: CoatOfArmsConfig = {
      ...validBaseConfig,
      chargeLayout: 'single',
      division: 'per-pale',
      fieldColor: 'azuur',
      secondaryFieldColor: 'azuur',
    };
    const result = validateCoatOfArms(broken);
    expect(result.status).toBe('violation');
    expect(
      result.issues.some((i) => i.id === 'division-identical-tinctures')
    ).toBe(true);
  });

  it('warns on excessive tincture count without failing Rule of Tincture', () => {
    const busy: CoatOfArmsConfig = {
      ...validBaseConfig,
      division: 'per-pale',
      fieldColor: 'azuur',
      secondaryFieldColor: 'keel',
      ordinary: 'chevron',
      ordinaryColor: 'goud',
      mainCharge: 'lion',
      chargeColor: 'zilver',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'star-8',
      chiefChargeColor: 'goud',
    };
    const result = validateCoatOfArms(busy);
    expect(result.isValid).toBe(true);
    expect(result.status).toBe('warning');
    expect(
      result.issues.some((i) => i.id === 'simplicity-too-many-tinctures')
    ).toBe(true);
  });

  it('autoFixContrast deterministically repairs every kind of broken config', () => {
    const brokenCases: CoatOfArmsConfig[] = [
      {
        ...validBaseConfig,
        chargeLayout: 'single',
        fieldColor: 'keel',
        chargeColor: 'azuur',
      },
      {
        ...validBaseConfig,
        chargeLayout: 'single',
        fieldColor: 'goud',
        ordinary: 'fess',
        ordinaryColor: 'zilver',
        chargeColor: 'goud',
      },
      {
        ...validBaseConfig,
        fieldColor: 'azuur',
        ordinary: 'bend',
        ordinaryColor: 'goud',
        chargeColor: 'zilver',
        chargeLayout: 'with-ordinary',
      },
      {
        ...validBaseConfig,
        fieldColor: 'sabel',
        ordinary: 'chief',
        ordinaryColor: 'goud',
        chargeLayout: 'with-ordinary',
        chiefCharge: 'star-8',
        chiefChargeColor: 'zilver',
      },
      {
        ...validBaseConfig,
        chargeLayout: 'chief-triad',
        fieldColor: 'azuur',
        chargeColor: 'sabel',
        chiefChargeColor: 'keel',
        chiefCenterChargeColor: 'sinopel',
      },
      {
        ...validBaseConfig,
        chargeLayout: 'single',
        division: 'quarterly',
        fieldColor: 'azuur',
        secondaryFieldColor: 'azuur',
        ordinary: 'chevron',
        ordinaryColor: 'azuur',
        chargeColor: 'azuur',
      },
    ];

    for (const broken of brokenCases) {
      const fixed = autoFixContrast(broken);
      const validation = validateCoatOfArms(fixed);
      expect(validation.isValid).toBe(true);
      expect(validation.issues.filter((i) => i.severity === 'error')).toEqual(
        []
      );
    }
  });

  it('ensures all flagship example family crests score 100 on Rule of Tincture & simplicity', () => {
    expect(EXAMPLE_CRESTS).toHaveLength(4);
    expect(HERO_PRESETS).toHaveLength(4);

    for (const example of EXAMPLE_CRESTS) {
      const result = validateCoatOfArms(example.config);
      expect(result.isValid).toBe(true);
      expect(result.score).toBe(100);
      expect(result.issues).toEqual([]);
      expect(example.surveyAnswers).toBeDefined();
    }
  });
});
