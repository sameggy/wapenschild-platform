import { describe, it, expect } from 'vitest';
import {
  validateTinctureRule,
  validateCoatOfArms,
  getValidChargeColors,
  getSuggestedFieldColors,
} from '../rules';
import type { CoatOfArmsConfig } from '@/types/heraldry';

describe('Heraldry Rules', () => {
  describe('validateTinctureRule', () => {
    it('should return true for metal on color', () => {
      // Gold (or) on Blue (azure) - valid
      expect(validateTinctureRule('azure', 'or')).toBe(true);
    });

    it('should return true for color on metal', () => {
      // Blue (azure) on Gold (or) - valid
      expect(validateTinctureRule('or', 'azure')).toBe(true);
    });

    it('should return false for metal on metal', () => {
      // Gold (or) on Silver (argent) - invalid
      expect(validateTinctureRule('argent', 'or')).toBe(false);
    });

    it('should return false for color on color', () => {
      // Blue (azure) on Red (gules) - invalid
      expect(validateTinctureRule('gules', 'azure')).toBe(false);
    });
  });

  describe('validateCoatOfArms', () => {
    it('should validate a complete config', () => {
      const config: CoatOfArmsConfig = {
        shieldShape: 'french',
        fieldColor: 'azure',
        mainCharge: 'triple-mount',
        secondaryCharges: [],
        chiefElements: ['star-8'],
        mantlingColors: ['azure', 'argent'],
        motto: 'Levando Alios Ascendimus',
        mottoTranslation: 'Door anderen op te tillen, stijgen wij',
      };

      const result = validateCoatOfArms(config);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return error for missing main charge', () => {
      const config: CoatOfArmsConfig = {
        shieldShape: 'french',
        fieldColor: 'azure',
        mainCharge: '',
        secondaryCharges: [],
        chiefElements: [],
        mantlingColors: ['azure', 'argent'],
        motto: '',
        mottoTranslation: '',
      };

      const result = validateCoatOfArms(config);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Geen hoofdelement geselecteerd');
    });

    it('should return warning for missing motto', () => {
      const config: CoatOfArmsConfig = {
        shieldShape: 'french',
        fieldColor: 'azure',
        mainCharge: 'lion',
        secondaryCharges: [],
        chiefElements: [],
        mantlingColors: ['azure', 'argent'],
        motto: '',
        mottoTranslation: '',
      };

      const result = validateCoatOfArms(config);
      expect(result.warnings).toContain('Geen motto geselecteerd');
    });
  });

  describe('getValidChargeColors', () => {
    it('should return colors for a metal field', () => {
      const validColors = getValidChargeColors('or');
      expect(validColors).toContain('azure');
      expect(validColors).toContain('gules');
      expect(validColors).not.toContain('argent');
    });

    it('should return metals for a color field', () => {
      const validColors = getValidChargeColors('azure');
      expect(validColors).toContain('or');
      expect(validColors).toContain('argent');
      expect(validColors).not.toContain('gules');
    });

    it('should return empty array for invalid color', () => {
      const validColors = getValidChargeColors('invalid');
      expect(validColors).toHaveLength(0);
    });
  });

  describe('getSuggestedFieldColors', () => {
    it('should return suggested colors', () => {
      const suggested = getSuggestedFieldColors();
      expect(suggested.length).toBeGreaterThan(0);
      expect(suggested).toContain('azure');
      expect(suggested).toContain('gules');
    });
  });
});
