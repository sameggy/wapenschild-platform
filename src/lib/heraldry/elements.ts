import type { HeraldryElement } from '@/types/heraldry';
import elementsData from '@/data/elements.json';

export const ELEMENTS: HeraldryElement[] = elementsData as HeraldryElement[];

export function getElementById(id: string): HeraldryElement | undefined {
  return ELEMENTS.find(e => e.id === id);
}

export function getElementsByCategory(category: HeraldryElement['category']): HeraldryElement[] {
  return ELEMENTS.filter(e => e.category === category);
}

export function suggestElementsForEtymology(etymologyKeywords: string[]): HeraldryElement[] {
  const normalizedKeywords = etymologyKeywords.map(k => k.toLowerCase());

  return ELEMENTS.filter(element => {
    if (!element.suggestedFor || element.suggestedFor.length === 0) return false;

    return element.suggestedFor.some(suggestion =>
      normalizedKeywords.some(keyword =>
        keyword.includes(suggestion.toLowerCase()) ||
        suggestion.toLowerCase().includes(keyword)
      )
    );
  });
}

export function getElementCategories(): HeraldryElement['category'][] {
  return ['geometric', 'natural', 'artificial', 'celestial', 'animal', 'plant'];
}
