import { describe, expect, it } from 'vitest';
import type { SurveyAnswers } from '@/types/heraldry';
import { analyzePersonalContext } from '../contextAnalyzer';
import { resolveMottoPillars, synthesizePersonalMottos } from '../mottoSynthesizer';
import { validateCoatOfArms } from '../rules';
import {
  generateHarmoniousVariation,
  synthesizeFromSurvey,
} from '../synthesizer';

const eggermontAnswers: SurveyAnswers = {
  familyName: 'Eggermont',
  originPlace: 'Leuven / Gasthuisberg',
  craftOrTradition: 'Geneeskunde, zorg en wetenschappelijk onderzoek',
  foundedYear: '2026',
  values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
  familyStory:
    'Geworteld in zorg voor anderen en medische innovatie rond Gasthuisberg.',
  motto: '',
  mottoLatin: '',
  useLatinOnRibbon: false,
};

describe('Context Analyzer, Personal Motto Synthesizer & Heraldic Synthesizer', () => {
  it('analyzes free-text context accurately across real-world domains', () => {
    const med = analyzePersonalContext({
      originPlace: 'Leuven / Gasthuisberg',
      craftOrTradition: 'Geneeskunde en zorg',
      familyStory: 'Onderzoek en onderwijs in het ziekenhuis',
    });
    expect(med.primaryDomain).toBe('zorg');
    expect(med.suggestedSupportingCharges).toContain('peony');
    expect(med.suggestedSupportingCharges).toContain('star-8');

    const maritime = analyzePersonalContext({
      originPlace: 'Antwerpen / Schelde',
      craftOrTradition: 'Zeevaart en handel',
    });
    expect(maritime.primaryDomain).toBe('water');
    expect(maritime.suggestedSupportingCharges).toContain('ship');
    expect(maritime.suggestedOrdinary).toBe('fess-wavy');
  });

  it('synthesizes the flagship Eggermont chief-triad proposal with score 100', () => {
    const run1 = synthesizeFromSurvey(eggermontAnswers);
    const run2 = synthesizeFromSurvey(eggermontAnswers);

    expect(run1).toEqual(run2);
    expect(run1.etymology.literalMeaning).toBe('Steile Berg');
    expect(run1.primary.fieldColor).toBe('azuur');
    expect(run1.primary.mainCharge).toBe('triple-mount');
    expect(run1.primary.chargeColor).toBe('zilver');
    expect(run1.primary.chargeLayout).toBe('chief-triad');
    expect(run1.primary.chiefCharge).toBe('peony');
    expect(run1.primary.chiefChargeColor).toBe('zilver');
    expect(run1.primary.chiefCenterCharge).toBe('star-8');
    expect(run1.primary.chiefCenterChargeColor).toBe('goud');
    expect(run1.primary.crestCharge).toBe('star-8');
    expect(run1.primary.motto).toBe('Door anderen op te tillen, stijgen wij');
    expect(run1.primary.mottoLatin).toBe('Levando Alios Ascendimus');
    expect(run1.primary.useLatinMotto).toBe(false);

    expect(run1.proposals).toHaveLength(3);
    expect(run1.proposals.map((p) => p.id)).toEqual([
      'voorstel',
      'klassiek',
      'herautstuk',
    ]);

    for (const proposal of run1.proposals) {
      const validation = validateCoatOfArms(proposal.config);
      expect(validation.isValid).toBe(true);
      expect(validation.score).toBe(100);
      expect(proposal.blazon.length).toBeGreaterThan(30);
    }
  });

  it('synthesizes 3 personal Dutch mottos with Latin translations and 3-pillar breakdowns', () => {
    const mottos = synthesizePersonalMottos(eggermontAnswers);
    expect(mottos).toHaveLength(3);
    expect(mottos[0].dutch).toBe('Door anderen op te tillen, stijgen wij');
    expect(mottos[0].latin).toBe('Levando Alios Ascendimus');
    expect(mottos[0].pillars).toHaveLength(3);

    const waterMottos = synthesizePersonalMottos({
      familyName: 'De Vries',
      originPlace: 'Friesland',
      craftOrTradition: 'Zeevaart en handel',
      values: ['moed', 'vrijheid', 'standvastigheid'],
    });
    expect(waterMottos.some((m) => m.dutch === 'Koersvast door elke stroming')).toBe(true);

    const customPillars = resolveMottoPillars(
      'Altijd met open hart vooruit',
      undefined,
      { values: ['creativiteit', 'moed'] }
    );
    expect(customPillars.pillars).toHaveLength(3);
  });

  it('guarantees score 100 across diverse surnames, values, and empty edge cases', () => {
    const cases: SurveyAnswers[] = [
      {
        familyName: 'Vermeulen',
        originPlace: 'Brugge',
        craftOrTradition: 'Bouwkunst en restauratie',
        foundedYear: '1685',
        values: ['standvastigheid', 'integriteit'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'De Vries',
        originPlace: 'Zeeland',
        craftOrTradition: 'Zeevaart en reizen',
        foundedYear: '',
        values: ['moed', 'vrijheid'],
        familyStory: '',
        motto: 'Koersvast door elke stroming',
        mottoLatin: 'Per Undas Constantes',
        useLatinOnRibbon: true,
      },
      {
        familyName: 'Peeters',
        originPlace: 'Antwerpen',
        craftOrTradition: 'Rechtspraak en bestuur',
        foundedYear: '',
        values: ['integriteit', 'wijsheid', 'moed'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'OnbekendeNaam',
        originPlace: '',
        craftOrTradition: '',
        foundedYear: '',
        values: [],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
    ];

    for (const answers of cases) {
      const result = synthesizeFromSurvey(answers);
      expect(validateCoatOfArms(result.primary).score).toBe(100);
      for (const proposal of result.proposals) {
        const validation = validateCoatOfArms(proposal.config);
        expect(validation.isValid).toBe(true);
        expect(validation.score).toBe(100);
      }
    }
  });

  it('generateHarmoniousVariation always obeys Rule of Tincture and preserves identity', () => {
    const base = synthesizeFromSurvey(eggermontAnswers).primary;

    for (let seed = 1; seed <= 25; seed++) {
      const variation = generateHarmoniousVariation(base, seed * 97);
      expect(variation.familyName).toBe(base.familyName);
      expect(variation.foundedYear).toBe(base.foundedYear);
      expect(variation.motto).toBe(base.motto);
      expect(validateCoatOfArms(variation).isValid).toBe(true);
    }
  });
});
