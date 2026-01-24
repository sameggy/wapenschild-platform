import { describe, it, expect } from 'vitest';
import {
  COLORS,
  METALS,
  TINCTURES,
  getColorById,
  getColorByHeraldic,
  isMetal,
  isColor,
  getMetals,
  getNonMetals,
} from '../colors';

describe('Heraldry Colors', () => {
  describe('COLORS constant', () => {
    it('should have 7 colors defined', () => {
      expect(COLORS).toHaveLength(7);
    });

    it('should have both metals and colors', () => {
      const metals = COLORS.filter(c => c.isMetal);
      const colors = COLORS.filter(c => !c.isMetal);

      expect(metals.length).toBe(2); // or (gold) and argent (silver)
      expect(colors.length).toBe(5); // azure, gules, vert, sable, purpure
    });
  });

  describe('getColorById', () => {
    it('should return azure color by id', () => {
      const azure = getColorById('azure');
      expect(azure).toBeDefined();
      expect(azure?.name.nl).toBe('Azuur');
      expect(azure?.hex).toBe('#0066B3');
    });

    it('should return undefined for unknown id', () => {
      const unknown = getColorById('unknown');
      expect(unknown).toBeUndefined();
    });
  });

  describe('getColorByHeraldic', () => {
    it('should return color by heraldic name', () => {
      const or = getColorByHeraldic('or');
      expect(or).toBeDefined();
      expect(or?.name.nl).toBe('Goud');
      expect(or?.isMetal).toBe(true);
    });
  });

  describe('isMetal', () => {
    it('should return true for or', () => {
      expect(isMetal('or')).toBe(true);
    });

    it('should return true for argent', () => {
      expect(isMetal('argent')).toBe(true);
    });

    it('should return false for azure', () => {
      expect(isMetal('azure')).toBe(false);
    });
  });

  describe('isColor', () => {
    it('should return true for azure', () => {
      expect(isColor('azure')).toBe(true);
    });

    it('should return false for or', () => {
      expect(isColor('or')).toBe(false);
    });
  });

  describe('getMetals', () => {
    it('should return only metals', () => {
      const metals = getMetals();
      expect(metals.every(c => c.isMetal)).toBe(true);
      expect(metals).toHaveLength(2);
    });
  });

  describe('getNonMetals', () => {
    it('should return only non-metals', () => {
      const nonMetals = getNonMetals();
      expect(nonMetals.every(c => !c.isMetal)).toBe(true);
      expect(nonMetals).toHaveLength(5);
    });
  });
});
