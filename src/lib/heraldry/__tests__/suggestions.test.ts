import { describe, it, expect } from 'vitest';
import {
  generateSuggestions,
  getMottoById,
  getValueById,
  getAllValues,
  getAllMottos,
} from '../suggestions';
import type { Etymology } from '@/types/design';

describe('Heraldry Suggestions', () => {
  describe('generateSuggestions', () => {
    it('should generate suggestions based on input', () => {
      const etymology: Etymology = {
        meaning: 'Steile Berg',
        language: 'Vlaams',
        components: [
          { part: 'Egger', meaning: 'scherp, steil' },
          { part: 'Mont', meaning: 'berg' },
        ],
        suggestedElements: ['triple-mount'],
      };

      const suggestions = generateSuggestions({
        familyName: 'Eggermont',
        etymology,
        selectedValues: ['integrity', 'service'],
      });

      expect(suggestions.elements.length).toBeGreaterThan(0);
      expect(suggestions.colors.length).toBeGreaterThan(0);
      expect(suggestions.mottos.length).toBeGreaterThan(0);
    });

    it('should suggest triple-mount for mountain-related names', () => {
      const etymology: Etymology = {
        meaning: 'Berg',
        language: 'Nederlands',
        components: [{ part: 'berg', meaning: 'berg' }],
        suggestedElements: [],
      };

      const suggestions = generateSuggestions({
        familyName: 'Vandenberg',
        etymology,
        selectedValues: ['stability'],
      });

      const elementIds = suggestions.elements.map(e => e.id);
      expect(elementIds).toContain('triple-mount');
    });

    it('should suggest medical elements for doctors', () => {
      const etymology: Etymology = {
        meaning: 'Unknown',
        language: 'Unknown',
        suggestedElements: [],
      };

      const suggestions = generateSuggestions({
        familyName: 'Janssen',
        etymology,
        selectedValues: ['service', 'compassion'],
        professions: ['dokter', 'arts'],
      });

      const elementIds = suggestions.elements.map(e => e.id);
      expect(elementIds).toContain('rod-of-asclepius');
    });
  });

  describe('getMottoById', () => {
    it('should return motto by id', () => {
      const motto = getMottoById('levando-alios');
      expect(motto).toBeDefined();
      expect(motto?.latin).toBe('Levando Alios Ascendimus');
    });

    it('should return undefined for unknown id', () => {
      const motto = getMottoById('unknown');
      expect(motto).toBeUndefined();
    });
  });

  describe('getValueById', () => {
    it('should return value by id', () => {
      const value = getValueById('integrity');
      expect(value).toBeDefined();
      expect(value?.name.nl).toBe('Integriteit');
    });
  });

  describe('getAllValues', () => {
    it('should return all values', () => {
      const values = getAllValues();
      expect(values.length).toBeGreaterThan(0);
      expect(values.every(v => v.id && v.name)).toBe(true);
    });
  });

  describe('getAllMottos', () => {
    it('should return all mottos', () => {
      const mottos = getAllMottos();
      expect(mottos.length).toBeGreaterThan(0);
      expect(mottos.every(m => m.id && m.latin && m.translation)).toBe(true);
    });
  });
});
