import { describe, it, expect } from 'vitest';
import { generateBlazon, formatBlazonForDisplay } from '../blazon';
import type { CoatOfArmsConfig } from '@/types/heraldry';

describe('Blazon Generation', () => {
  describe('generateBlazon', () => {
    it('should generate blazon in three languages', () => {
      const config: CoatOfArmsConfig = {
        shieldShape: 'french',
        fieldColor: 'azure',
        mainCharge: 'triple-mount',
        secondaryCharges: [],
        chiefElements: [],
        mantlingColors: ['azure', 'argent'],
        motto: 'Levando Alios Ascendimus',
        mottoTranslation: '',
      };

      const blazon = generateBlazon(config);

      expect(blazon.nl).toBeDefined();
      expect(blazon.en).toBeDefined();
      expect(blazon.fr).toBeDefined();
    });

    it('should include field color in Dutch blazon', () => {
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

      const blazon = generateBlazon(config);
      expect(blazon.nl.toLowerCase()).toContain('azuur');
    });

    it('should include motto when provided', () => {
      const config: CoatOfArmsConfig = {
        shieldShape: 'french',
        fieldColor: 'gules',
        mainCharge: 'eagle',
        secondaryCharges: [],
        chiefElements: [],
        mantlingColors: ['gules', 'or'],
        motto: 'Per Aspera ad Astra',
        mottoTranslation: '',
      };

      const blazon = generateBlazon(config);
      expect(blazon.nl).toContain('Per Aspera ad Astra');
      expect(blazon.en).toContain('Per Aspera ad Astra');
    });
  });

  describe('formatBlazonForDisplay', () => {
    it('should capitalize first letter', () => {
      const formatted = formatBlazonForDisplay('in azuur, een leeuw van goud.');
      expect(formatted).toBe('In azuur, een leeuw van goud.');
    });
  });
});
