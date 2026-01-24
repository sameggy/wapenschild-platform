import type { Blazon, CoatOfArmsConfig } from '@/types/heraldry';
import { getColorById } from './colors';
import { getElementById } from './elements';

type Language = 'nl' | 'en' | 'fr';

/**
 * Generates a heraldic blazon (formal description) in multiple languages
 */
export function generateBlazon(config: CoatOfArmsConfig): Blazon {
  return {
    nl: generateBlazonNL(config),
    en: generateBlazonEN(config),
    fr: generateBlazonFR(config),
  };
}

function generateBlazonNL(config: CoatOfArmsConfig): string {
  const parts: string[] = [];

  // Field color
  const fieldColor = getColorById(config.fieldColor);
  if (fieldColor) {
    parts.push(`In ${fieldColor.name.nl.toLowerCase()}`);
  }

  // Main charge
  const mainCharge = getElementById(config.mainCharge);
  if (mainCharge) {
    parts.push(`een ${mainCharge.name.nl.toLowerCase()} van zilver`);
  }

  // Chief elements (top of shield)
  if (config.chiefElements && config.chiefElements.length > 0) {
    const chiefParts = config.chiefElements.map(id => {
      const element = getElementById(id);
      return element ? element.name.nl.toLowerCase() : id;
    });

    if (chiefParts.length === 1) {
      parts.push(`vergezeld in het schildhoofd van een ${chiefParts[0]} van goud`);
    } else if (chiefParts.length === 2) {
      parts.push(`vergezeld in het schildhoofd van twee ${chiefParts[0]}en van zilver, geknopt van goud, ter weerszijden van een ${chiefParts[1]} van goud`);
    } else {
      parts.push(`vergezeld in het schildhoofd van ${chiefParts.join(', ')}`);
    }
  }

  // Motto
  if (config.motto) {
    parts.push(`Wapenspreuk: "${config.motto}"`);
  }

  return parts.join('; ') + '.';
}

function generateBlazonEN(config: CoatOfArmsConfig): string {
  const parts: string[] = [];

  // Field color
  const fieldColor = getColorById(config.fieldColor);
  if (fieldColor) {
    parts.push(fieldColor.name.en);
  }

  // Main charge
  const mainCharge = getElementById(config.mainCharge);
  if (mainCharge) {
    parts.push(`a ${mainCharge.name.en.toLowerCase()} Argent`);
  }

  // Chief elements
  if (config.chiefElements && config.chiefElements.length > 0) {
    const chiefParts = config.chiefElements.map(id => {
      const element = getElementById(id);
      return element ? element.name.en.toLowerCase() : id;
    });

    if (chiefParts.length === 1) {
      parts.push(`in chief a ${chiefParts[0]} Or`);
    } else if (chiefParts.length === 2) {
      parts.push(`in chief two ${chiefParts[0]}s Argent seeded Or, between them a ${chiefParts[1]} Or`);
    }
  }

  // Motto
  if (config.motto) {
    parts.push(`Motto: "${config.motto}"`);
  }

  return parts.join(', ') + '.';
}

function generateBlazonFR(config: CoatOfArmsConfig): string {
  const parts: string[] = [];

  // Field color
  const fieldColor = getColorById(config.fieldColor);
  if (fieldColor) {
    parts.push(`D'${fieldColor.name.fr.toLowerCase()}`);
  }

  // Main charge
  const mainCharge = getElementById(config.mainCharge);
  if (mainCharge) {
    parts.push(`à ${mainCharge.name.fr.toLowerCase()} d'argent`);
  }

  // Chief elements
  if (config.chiefElements && config.chiefElements.length > 0) {
    const chiefParts = config.chiefElements.map(id => {
      const element = getElementById(id);
      return element ? element.name.fr.toLowerCase() : id;
    });

    if (chiefParts.length === 1) {
      parts.push(`accompagnée en chef d'une ${chiefParts[0]} d'or`);
    } else if (chiefParts.length === 2) {
      parts.push(`accompagnée en chef de deux ${chiefParts[0]}s d'argent, boutonnées d'or, accostant une ${chiefParts[1]} d'or`);
    }
  }

  // Motto
  if (config.motto) {
    parts.push(`Devise: "${config.motto}"`);
  }

  return parts.join('; ') + '.';
}

/**
 * Formats a blazon for display with proper capitalization
 */
export function formatBlazonForDisplay(blazon: string): string {
  return blazon.charAt(0).toUpperCase() + blazon.slice(1);
}
