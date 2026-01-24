import type { DesignSuggestions, Etymology, IntegratedRecommendation } from '@/types/design';
import type { FamilyValue, MottoTemplate, HeraldryElement, ShieldProposal, ShieldDivision } from '@/types/heraldry';
import { suggestElementsForEtymology, ELEMENTS } from './elements';
import { COLORS } from './colors';
import { getValidChargeColors } from './rules';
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

/**
 * Generate integrated design recommendations that combine elements and colors
 * with detailed explanations for why they fit the family
 */
export function generateIntegratedRecommendations(input: SuggestionInput): IntegratedRecommendation[] {
  const recommendations: IntegratedRecommendation[] = [];

  // Get element and color suggestions
  const elementSuggs = suggestElements(input);
  const colorSuggs = suggestColors(input.selectedValues);

  // Color meaning descriptions
  const colorDescriptions: Record<string, string> = {
    azure: 'trouw, waarheid en loyaliteit',
    gules: 'moed, kracht en strijdlust',
    vert: 'hoop, vreugde en trouw in liefde',
    sable: 'wijsheid, verdriet en standvastigheid',
    purpure: 'koninklijke waardigheid en soevereiniteit',
    or: 'wijsheid, glorie en rijkdom',
    argent: 'zuiverheid, vrede en oprechtheid',
  };

  // Build up to 3 integrated recommendations
  const topElements = elementSuggs.slice(0, 3);
  const topColors = colorSuggs.length > 0 ? colorSuggs : [{ id: 'azure', reason: 'Klassieke keuze voor trouw en integriteit' }];

  topElements.forEach((elementSugg, index) => {
    const element = ELEMENTS.find(e => e.id === elementSugg.id);
    if (!element) return;

    // Pick a suitable color - rotate through suggestions
    const colorSugg = topColors[index % topColors.length];
    const color = COLORS.find(c => c.id === colorSugg.id);
    if (!color) return;

    // Get valid charge colors for this field
    const validChargeColors = getValidChargeColors(color.id);
    const chargeColorId = validChargeColors[0] || (color.isMetal ? 'azure' : 'or');
    const chargeColor = COLORS.find(c => c.id === chargeColorId);
    if (!chargeColor) return;

    // Build explanation
    let explanation = `Dit ontwerp combineert `;

    // Element explanation
    if (elementSugg.reason.includes('familienaam') || elementSugg.reason.includes('betekenis')) {
      explanation += `de ${element.name.nl.toLowerCase()}, die direct verwijst naar de betekenis van uw familienaam "${input.familyName}". `;
    } else if (elementSugg.reason.includes('waarde')) {
      explanation += `de ${element.name.nl.toLowerCase()}, symbool van ${element.symbolism.nl.toLowerCase()}. `;
    } else {
      explanation += `de ${element.name.nl.toLowerCase()} (${element.symbolism.nl.toLowerCase()}). `;
    }

    // Color explanation
    explanation += `De ${color.name.nl.toLowerCase()} achtergrond staat voor ${colorDescriptions[color.id] || color.meaning.nl.toLowerCase()}.`;

    // Add chief elements if etymology suggests them
    const chiefElements: { id: string; name: string }[] = [];
    if (input.etymology.suggestedElements && input.etymology.suggestedElements.length > 0) {
      const additionalElements = input.etymology.suggestedElements
        .filter(id => id !== element.id)
        .slice(0, 2);

      additionalElements.forEach(id => {
        const el = ELEMENTS.find(e => e.id === id);
        if (el) {
          chiefElements.push({ id: el.id, name: el.name.nl });
        }
      });
    }

    // Calculate suitability score based on how well it matches
    let score = 5; // Base score
    if (elementSugg.reason.includes('familienaam') || elementSugg.reason.includes('betekenis')) score += 2;
    if (elementSugg.reason.includes('waarde')) score += 1;
    if (colorSugg.reason.includes('past bij')) score += 1;
    if (chiefElements.length > 0) score += 1;
    score = Math.min(10, score);

    recommendations.push({
      id: `rec-${index + 1}`,
      name: `Ontwerp ${index + 1}: ${element.name.nl}`,
      mainElement: {
        id: element.id,
        name: element.name.nl,
        symbolism: element.symbolism.nl,
      },
      fieldColor: {
        id: color.id,
        name: color.name.nl,
        hex: color.hex,
        meaning: color.meaning.nl,
      },
      chargeColor: {
        id: chargeColor.id,
        name: chargeColor.name.nl,
        hex: chargeColor.hex,
      },
      chiefElements: chiefElements.length > 0 ? chiefElements : undefined,
      explanation,
      suitabilityScore: score,
    });
  });

  // Sort by suitability score
  recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  return recommendations;
}

/**
 * Generate 3 complete shield proposals with different divisions and styles
 */
export function generateShieldProposals(input: SuggestionInput): ShieldProposal[] {
  const proposals: ShieldProposal[] = [];

  // Get top suggestions
  const elementSuggs = suggestElements(input);
  const colorSuggs = suggestColors(input.selectedValues);

  // Ensure we have at least some suggestions
  const topElements = elementSuggs.length > 0 ? elementSuggs : [{ id: 'lion', reason: 'Klassiek symbool van moed' }];
  const topColors = colorSuggs.length > 0 ? colorSuggs : [{ id: 'azure', reason: 'Klassieke keuze' }];

  // Division descriptions
  const divisionDescriptions: Record<ShieldDivision, string> = {
    'plain': 'Effen veld - klassiek en tijdloos',
    'per-pale': 'Verticaal gedeeld - symboliseert dualiteit of twee familietakken',
    'per-fess': 'Horizontaal gedeeld - symboliseert aarde en hemel',
    'per-bend': 'Diagonaal gedeeld - dynamisch en vooruitstrevend',
    'quarterly': 'In vieren gedeeld - vaak gebruikt voor samengevoegde families',
    'per-chevron': 'Met keper - symboliseert bescherming en dak boven het hoofd',
  };

  // Proposal 1: Classic plain shield
  const element1 = ELEMENTS.find(e => e.id === topElements[0].id);
  const color1 = COLORS.find(c => c.id === topColors[0]?.id) || COLORS.find(c => c.id === 'azure')!;
  const chargeColors1 = getValidChargeColors(color1.id);
  const chargeColor1 = COLORS.find(c => c.id === chargeColors1[0]) || COLORS.find(c => c.id === 'or')!;
  const chiefElements1 = input.etymology.suggestedElements?.filter(id => id !== topElements[0].id).slice(0, 2) || [];

  if (element1) {
    proposals.push({
      id: 'proposal-classic',
      name: 'Klassiek Ontwerp',
      description: `Een tijdloos ontwerp met de ${element1.name.nl.toLowerCase()} als centraal symbool op een ${color1.name.nl.toLowerCase()} veld.`,
      division: 'plain',
      fieldColor: color1.id,
      mainCharge: element1.id,
      chiefElements: chiefElements1,
      chargeColor: chargeColor1.id,
      blazonPreview: `In ${color1.name.nl.toLowerCase()}, een ${element1.name.nl.toLowerCase()} van ${chargeColor1.name.nl.toLowerCase()}${chiefElements1.length > 0 ? `, met in het schildhoofd ${chiefElements1.map(id => ELEMENTS.find(e => e.id === id)?.name.nl.toLowerCase()).join(' en ')}` : ''}.`,
      reasoning: `${topElements[0].reason}. ${color1.meaning.nl}`,
    });
  }

  // Proposal 2: Divided shield with contrast
  const element2 = ELEMENTS.find(e => e.id === (topElements[1]?.id || topElements[0].id));
  const secondaryColor = color1.isMetal ?
    (COLORS.find(c => !c.isMetal && c.id !== color1.id) || COLORS.find(c => c.id === 'gules')!) :
    (COLORS.find(c => c.isMetal) || COLORS.find(c => c.id === 'or')!);

  if (element2) {
    const division2: ShieldDivision = 'per-fess';
    proposals.push({
      id: 'proposal-divided',
      name: 'Gedeeld Ontwerp',
      description: `${divisionDescriptions[division2]} De ${element2.name.nl.toLowerCase()} verbindt beide helften.`,
      division: division2,
      fieldColor: color1.id,
      secondaryFieldColor: secondaryColor.id,
      mainCharge: element2.id,
      chiefElements: [],
      chargeColor: secondaryColor.isMetal ? color1.id : secondaryColor.id,
      blazonPreview: `Gedeeld: I in ${color1.name.nl.toLowerCase()}, II in ${secondaryColor.name.nl.toLowerCase()}; over alles heen een ${element2.name.nl.toLowerCase()}.`,
      reasoning: `Het gedeelde schild symboliseert balans en dualiteit, passend bij waarden als stabiliteit en groei.`,
    });
  }

  // Proposal 3: Chevron shield (protective, family-oriented)
  const element3 = ELEMENTS.find(e => e.id === (topElements[2]?.id || topElements[0].id));
  const color3 = COLORS.find(c => c.id === (topColors[1]?.id || 'gules')) || COLORS.find(c => c.id === 'gules')!;
  const chargeColors3 = getValidChargeColors(color3.id);
  const chargeColor3 = COLORS.find(c => c.id === chargeColors3[0]) || COLORS.find(c => c.id === 'argent')!;

  if (element3) {
    proposals.push({
      id: 'proposal-chevron',
      name: 'Keper Ontwerp',
      description: `Een dynamisch ontwerp met keper - symbool van bescherming. De ${element3.name.nl.toLowerCase()} staat centraal.`,
      division: 'per-chevron',
      fieldColor: color3.id,
      secondaryFieldColor: chargeColor3.id,
      mainCharge: element3.id,
      chiefElements: [],
      chargeColor: chargeColor3.id,
      blazonPreview: `Doorsneden met keper: I en II in ${color3.name.nl.toLowerCase()}, III in ${chargeColor3.name.nl.toLowerCase()}; op het ${chargeColor3.name.nl.toLowerCase()} een ${element3.name.nl.toLowerCase()} van ${color3.name.nl.toLowerCase()}.`,
      reasoning: `De keper symboliseert bescherming en een dak boven het hoofd - ideaal voor families die waarde hechten aan zorg en veiligheid.`,
    });
  }

  return proposals;
}
