import type { Tincture, CoatOfArmsConfig } from '@/types/heraldry';
import { isMetal, getColorById } from './colors';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * The Rule of Tincture: Metal should not be placed on metal,
 * nor color on color. This is the fundamental rule of heraldry.
 */
export function validateTinctureRule(
  fieldTincture: Tincture,
  chargeTincture: Tincture
): boolean {
  const fieldIsMetal = isMetal(fieldTincture);
  const chargeIsMetal = isMetal(chargeTincture);

  // Valid if one is metal and other is color
  return fieldIsMetal !== chargeIsMetal;
}

/**
 * Validates a complete coat of arms configuration
 */
export function validateCoatOfArms(config: CoatOfArmsConfig): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Get field color
  const fieldColor = getColorById(config.fieldColor);
  if (!fieldColor) {
    errors.push(`Ongeldige veldkleur: ${config.fieldColor}`);
    return { isValid: false, errors, warnings };
  }

  // Note: In a full implementation, we would check each charge's color
  // against the field. For MVP, we trust the user's selections.

  // Check if motto exists
  if (!config.motto || config.motto.trim().length === 0) {
    warnings.push('Geen motto geselecteerd');
  }

  // Check if main charge exists
  if (!config.mainCharge) {
    errors.push('Geen hoofdelement geselecteerd');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Returns valid charge colors for a given field color
 */
export function getValidChargeColors(fieldColorId: string): string[] {
  const fieldColor = getColorById(fieldColorId);
  if (!fieldColor) return [];

  const { isMetal: fieldIsMetal } = fieldColor;

  // If field is metal, charges should be colors
  // If field is color, charges should be metals
  const validColors = fieldIsMetal
    ? ['azure', 'gules', 'vert', 'sable', 'purpure']
    : ['or', 'argent'];

  return validColors;
}

/**
 * Suggests field colors that would work well with common charge colors
 */
export function getSuggestedFieldColors(): string[] {
  // Azure and Gules are the most common field colors
  // They work well with Or and Argent charges
  return ['azure', 'gules', 'vert', 'sable'];
}
