import type { DesignSuggestions, Etymology } from '@/types/design';
import type { FamilyValue, MottoTemplate, HeraldryElement } from '@/types/heraldry';
import { suggestElementsForEtymology, ELEMENTS } from './elements';
import { COLORS } from './colors';
import valuesData from '@/data/values.json';
import mottosData from '@/data/mottos.json';

const VALUES: FamilyValue[] = valuesData as FamilyValue[];
const MOTTOS: MottoTemplate[] = mottosData as MottoTemplate[];

export interface SuggestionInput {
  familyName: string;
  etymology: Etymology;
  selectedValues: string[];
  professions?: string[];
}

/**
 * Generates element, color, and motto suggestions based on user input
 */
export function generateSuggestions(input: SuggestionInput): DesignSuggestions {
  const elementSuggestions = suggestElements(input);
  const colorSuggestions = suggestColors(input.selectedValues);
  const mottoSuggestions = suggestMottos(input.selectedValues);

  return {
    elements: elementSuggestions,
    colors: colorSuggestions,
    mottos: mottoSuggestions,
  };
}

function suggestElements(input: SuggestionInput): { id: string; reason: string }[] {
  const suggestions: Map<string, string> = new Map();

  // 1. Suggest based on etymology
  if (input.etymology.meaning) {
    const etymologyKeywords = input.etymology.meaning
      .toLowerCase()
      .split(/[\s,.-]+/)
      .filter(w => w.length > 2);

    const etymologyElements = suggestElementsForEtymology(etymologyKeywords);
    etymologyElements.forEach(element => {
      suggestions.set(
        element.id,
        `Gebaseerd op de betekenis van uw familienaam: "${input.etymology.meaning}"`
      );
    });

    // Also check etymology components
    if (input.etymology.components) {
      input.etymology.components.forEach(comp => {
        const compKeywords = comp.meaning.toLowerCase().split(/[\s,.-]+/);
        const compElements = suggestElementsForEtymology(compKeywords);
        compElements.forEach(element => {
          if (!suggestions.has(element.id)) {
            suggestions.set(
              element.id,
              `Gebaseerd op "${comp.part}" = "${comp.meaning}"`
            );
          }
        });
      });
    }
  }

  // 2. Suggest based on selected values
  input.selectedValues.forEach(valueId => {
    const value = VALUES.find(v => v.id === valueId);
    if (value?.suggestedElements) {
      value.suggestedElements.forEach(elementId => {
        if (!suggestions.has(elementId)) {
          const element = ELEMENTS.find(e => e.id === elementId);
          if (element) {
            suggestions.set(
              elementId,
              `Past bij uw waarde "${value.name.nl}": ${element.symbolism.nl}`
            );
          }
        }
      });
    }
  });

  // 3. Suggest based on professions
  if (input.professions) {
    input.professions.forEach(profession => {
      const profLower = profession.toLowerCase();

      // Medical professions
      if (profLower.includes('dokter') || profLower.includes('arts') ||
          profLower.includes('verpleeg') || profLower.includes('genees')) {
        if (!suggestions.has('rod-of-asclepius')) {
          suggestions.set('rod-of-asclepius', `Past bij het medische beroep in uw familie`);
        }
        if (!suggestions.has('peony')) {
          suggestions.set('peony', `Symbool van genezing, past bij het medische beroep`);
        }
      }

      // Legal professions
      if (profLower.includes('advocaat') || profLower.includes('rechter') ||
          profLower.includes('jurist')) {
        if (!suggestions.has('sword')) {
          suggestions.set('sword', `Symbool van rechtvaardigheid, past bij juridisch beroep`);
        }
      }

      // Academic professions
      if (profLower.includes('professor') || profLower.includes('leraar') ||
          profLower.includes('onderwijs')) {
        if (!suggestions.has('book')) {
          suggestions.set('book', `Symbool van kennis, past bij het onderwijs`);
        }
      }
    });
  }

  // Convert to array and limit to top 5
  return Array.from(suggestions.entries())
    .slice(0, 5)
    .map(([id, reason]) => ({ id, reason }));
}

function suggestColors(selectedValues: string[]): { id: string; reason: string }[] {
  const suggestions: Map<string, string[]> = new Map();

  selectedValues.forEach(valueId => {
    const value = VALUES.find(v => v.id === valueId);
    if (value?.suggestedColors) {
      value.suggestedColors.forEach(colorId => {
        const existing = suggestions.get(colorId) || [];
        existing.push(value.name.nl);
        suggestions.set(colorId, existing);
      });
    }
  });

  // Sort by number of values that suggest this color
  const sorted = Array.from(suggestions.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4);

  return sorted.map(([id, values]) => {
    const color = COLORS.find(c => c.id === id);
    return {
      id,
      reason: `${color?.meaning.nl || ''} - past bij: ${values.join(', ')}`,
    };
  });
}

function suggestMottos(selectedValues: string[]): { id: string; reason: string }[] {
  const suggestions: { id: string; matchCount: number; themes: string[] }[] = [];

  MOTTOS.forEach(motto => {
    const matchingThemes = motto.themes.filter(theme =>
      selectedValues.includes(theme)
    );

    if (matchingThemes.length > 0) {
      suggestions.push({
        id: motto.id,
        matchCount: matchingThemes.length,
        themes: matchingThemes,
      });
    }
  });

  // Sort by match count
  suggestions.sort((a, b) => b.matchCount - a.matchCount);

  return suggestions.slice(0, 5).map(s => {
    const motto = MOTTOS.find(m => m.id === s.id)!;
    const themeNames = s.themes.map(t => {
      const value = VALUES.find(v => v.id === t);
      return value?.name.nl || t;
    });

    return {
      id: s.id,
      reason: `"${motto.translation.nl}" - past bij: ${themeNames.join(', ')}`,
    };
  });
}

/**
 * Get motto by ID
 */
export function getMottoById(id: string): MottoTemplate | undefined {
  return MOTTOS.find(m => m.id === id);
}

/**
 * Get value by ID
 */
export function getValueById(id: string): FamilyValue | undefined {
  return VALUES.find(v => v.id === id);
}

/**
 * Get all values
 */
export function getAllValues(): FamilyValue[] {
  return VALUES;
}

/**
 * Get all mottos
 */
export function getAllMottos(): MottoTemplate[] {
  return MOTTOS;
}
