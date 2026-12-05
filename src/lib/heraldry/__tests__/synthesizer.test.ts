import { describe, expect, it } from 'vitest';
import type { SurveyAnswers } from '@/types/heraldry';
import { validateCoatOfArms } from '../rules';
import {
  generateHarmoniousVariation,
  synthesizeFromSurvey,
} from '../synthesizer';

const sampleAnswers: SurveyAnswers = {
  familyName: 'Vermeulen',
  foundedYear: '1685',
  region: 'rivieren',
  heritages: ['ambacht', 'landbouw'],
  values: ['moed', 'edelmoedigheid'],
  motto: 'Door Arbeid en Trouw',
  mottoTranslation: 'Door Arbeid en Trouw',
};

describe('Survey-to-Heraldry Synthesizer & Variations', () => {
  it('deterministically synthesizes primary config + 3 distinct curated proposals', () => {
    const run1 = synthesizeFromSurvey(sampleAnswers);
    const run2 = synthesizeFromSurvey(sampleAnswers);

    expect(run1).toEqual(run2);
    expect(run1.proposals).toHaveLength(3);
    expect(run1.proposals.map((p) => p.style)).toEqual([
      'klassiek',
      'sprekend',
      'statig',
    ]);
    expect(run1.cantingMatch).not.toBeNull();
    expect(run1.cantingMatch?.suggestedCharge).toBe('windmill');

    // All proposals must have populated blazons and pass Rule of Tincture
    for (const proposal of run1.proposals) {
      expect(proposal.blazon.length).toBeGreaterThan(20);
      expect(validateCoatOfArms(proposal.config).isValid).toBe(true);
    }
    expect(validateCoatOfArms(run1.primary).isValid).toBe(true);
  });

  it('produces valid Rule-of-Tincture shields even when user picks two colours or two metals', () => {
    const twoColours: SurveyAnswers = {
      ...sampleAnswers,
      familyName: 'Janssen',
      values: ['moed', 'trouw'], // keel + azuur
    };
    const twoMetals: SurveyAnswers = {
      ...sampleAnswers,
      familyName: 'De Wit',
      values: ['edelmoedigheid', 'zuiverheid'], // goud + zilver
    };
    const emptyValues: SurveyAnswers = {
      ...sampleAnswers,
      familyName: 'Onbekend',
      values: [],
      heritages: [],
      motto: '',
      mottoTranslation: '',
    };

    for (const answers of [twoColours, twoMetals, emptyValues]) {
      const result = synthesizeFromSurvey(answers);
      expect(validateCoatOfArms(result.primary).isValid).toBe(true);
      for (const proposal of result.proposals) {
        expect(validateCoatOfArms(proposal.config).isValid).toBe(true);
      }
    }
  });

  it('generateHarmoniousVariation always obeys Rule of Tincture and preserves identity', () => {
    const base = synthesizeFromSurvey(sampleAnswers).primary;

    for (let seed = 1; seed <= 25; seed++) {
      const variation = generateHarmoniousVariation(base, seed * 97);
      expect(variation.familyName).toBe(base.familyName);
      expect(variation.foundedYear).toBe(base.foundedYear);
      expect(variation.motto).toBe(base.motto);
      expect(validateCoatOfArms(variation).isValid).toBe(true);
    }
  });
});
