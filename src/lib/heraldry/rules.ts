import {
  COLOURS,
  METALS,
  getPreferredContrastTincture,
  getSecondaryMetal,
  getTincture,
  isColour,
  isMetal,
} from '@/data/tinctures';
import type {
  CoatOfArmsConfig,
  TinctureId,
  ValidationIssue,
  ValidationResult,
} from '@/types/heraldry';

export type RulesLocale = 'nl' | 'en';

function tinctureLabel(id: TinctureId, isEn: boolean): string {
  const t = getTincture(id);
  return isEn ? t.englishName : t.name;
}

/**
 * Checks the core heraldic Rule of Tincture (Kleurregel):
 * Never metal on metal, never colour on colour.
 */
export function checkTinctureContrast(
  tinctureA: TinctureId,
  tinctureB: TinctureId
): boolean {
  return isMetal(tinctureA) !== isMetal(tinctureB);
}

/**
 * Picks a contrasting tincture that also avoids colliding with optional forbidden tinctures.
 */
export function pickContrastingTincture(
  surface: TinctureId,
  avoid: TinctureId[] = []
): TinctureId {
  const preferred = getPreferredContrastTincture(surface);
  if (!avoid.includes(preferred)) {
    return preferred;
  }
  const candidates = (isMetal(surface) ? COLOURS : METALS).map((t) => t.id);
  const firstAvailable = candidates.find((c) => !avoid.includes(c));
  return firstAvailable ?? preferred;
}

/**
 * Validates a complete CoatOfArmsConfig against European/Low Countries heraldic conventions:
 * - Rule of Tincture (Kleurregel) across field, division, ordinary, main charge, and chief charges
 * - Division distinctness
 * - Simplicity & legibility (tincture count and element density)
 */
export function validateCoatOfArms(
  config: CoatOfArmsConfig,
  locale: RulesLocale = 'nl'
): ValidationResult {
  const isEn = locale === 'en';
  const issues: ValidationIssue[] = [];
  let penalty = 0;

  const isDivided = config.division !== 'plain';
  const primaryField = config.fieldColor;
  const secondaryField = isDivided
    ? config.secondaryFieldColor
    : undefined;

  const fieldIsMixedKinds =
    isDivided &&
    secondaryField !== undefined &&
    isMetal(primaryField) !== isMetal(secondaryField);

  // 1. Division checks
  if (isDivided) {
    if (!secondaryField) {
      issues.push({
        id: 'division-missing-secondary',
        severity: 'error',
        rule: 'division',
        title: isEn
          ? 'Secondary field tincture missing'
          : 'Tweede veldtinctuur ontbreekt',
        message: isEn
          ? 'A divided shield requires a second field tincture so the partition remains visible.'
          : 'Een verdeeld schild heeft een tweede veldtinctuur nodig om de schildverdeling zichtbaar te maken.',
        suggestion: isEn
          ? 'Choose a second, preferably contrasting field tincture or switch back to a plain field.'
          : 'Kies een tweede, bij voorkeur contrasterende veldtinctuur of schakel terug naar een effen veld.',
      });
      penalty += 30;
    } else if (secondaryField === primaryField) {
      issues.push({
        id: 'division-identical-tinctures',
        severity: 'error',
        rule: 'division',
        title: isEn
          ? 'Identical tinctures in field partition'
          : 'Identieke tincturen in schildverdeling',
        message: isEn
          ? `Both parts of the field partition share the same tincture (${tinctureLabel(primaryField, true)}), making the division disappear.`
          : `Beide delen van de schildverdeling hebben dezelfde tinctuur (${tinctureLabel(primaryField, false)}), waardoor de verdeling wegvalt.`,
        suggestion: isEn
          ? 'Choose two distinct tinctures — ideally one colour and one metal — for maximum legibility.'
          : 'Kies twee verschillende tincturen — bij voorkeur één kleur en één metaal — voor maximale leesbaarheid.',
      });
      penalty += 30;
    }
  }

  // 2. Ordinary on field
  const hasOrdinary = config.ordinary !== 'none';
  const ordinaryColor = config.ordinaryColor;

  if (hasOrdinary) {
    if (!ordinaryColor) {
      issues.push({
        id: 'ordinary-missing-color',
        severity: 'error',
        rule: 'tincture',
        title: isEn
          ? 'Ordinary tincture missing'
          : 'Tinctuur van herautstuk ontbreekt',
        message: isEn
          ? 'The selected ordinary has no tincture assigned.'
          : 'Het gekozen herautstuk heeft geen tinctuur toegewezen gekregen.',
        suggestion: isEn
          ? 'Assign a contrasting tincture to the ordinary.'
          : 'Wijs een contrasterende tinctuur toe aan het herautstuk.',
      });
      penalty += 25;
    } else if (fieldIsMixedKinds && secondaryField) {
      if (ordinaryColor === primaryField || ordinaryColor === secondaryField) {
        issues.push({
          id: 'ordinary-blends-into-division',
          severity: 'error',
          rule: 'tincture',
          title: isEn
            ? 'Ordinary blends into divided field'
            : 'Herautstuk valt weg tegen gedeeld veld',
          message: isEn
            ? `${tinctureLabel(ordinaryColor, true)} already appears in the divided field, causing the ordinary to partially merge with the background.`
            : `${tinctureLabel(ordinaryColor, false)} komt al voor in het verdeelde veld, waardoor het herautstuk gedeeltelijk versmelt met de achtergrond.`,
          suggestion: isEn
            ? 'Choose a distinct tincture for the ordinary or restore contrast automatically.'
            : 'Kies een afwijkende tinctuur voor het herautstuk of herstel het contrast automatisch.',
        });
        penalty += 30;
      }
    } else if (!checkTinctureContrast(ordinaryColor, primaryField)) {
      const kindLabel = isEn
        ? isMetal(ordinaryColor)
          ? 'metal on metal'
          : 'colour on colour'
        : isMetal(ordinaryColor)
          ? 'metaal op metaal'
          : 'kleur op kleur';
      issues.push({
        id: 'ordinary-tincture-violation',
        severity: 'error',
        rule: 'tincture',
        title: isEn
          ? `Rule of tincture broken on ordinary (${kindLabel})`
          : `Kleurregel geschonden bij herautstuk (${kindLabel})`,
        message: isEn
          ? `The ordinary in ${tinctureLabel(ordinaryColor, true)} lies on a field of ${tinctureLabel(primaryField, true)}. Under the heraldic rule of tincture, ${kindLabel} is not permitted.`
          : `Het herautstuk in ${tinctureLabel(ordinaryColor, false)} staat op een veld van ${tinctureLabel(primaryField, false)}. Volgens de heraldische kleurenregel mag nooit ${kindLabel} worden geplaatst.`,
        suggestion: isEn
          ? isMetal(primaryField)
            ? 'Choose a heraldic colour (Gules, Azure, Vert, Sable, or Purpure) for the ordinary.'
            : 'Choose a metal (Or or Argent) for the ordinary.'
          : isMetal(primaryField)
            ? 'Kies een heraldische kleur (Keel, Azuur, Sinopel, Sabel of Purper) voor het herautstuk.'
            : 'Kies een metaal (Goud of Zilver) voor het herautstuk.',
      });
      penalty += 35;
    }
  }

  // 3. Main charge on its immediate background
  const mainChargeRestsOnOrdinary =
    hasOrdinary &&
    config.ordinary !== 'chief' &&
    config.chargeLayout === 'with-ordinary' &&
    ordinaryColor !== undefined;

  if (mainChargeRestsOnOrdinary && ordinaryColor) {
    if (!checkTinctureContrast(config.chargeColor, ordinaryColor)) {
      const kindLabel = isEn
        ? isMetal(config.chargeColor)
          ? 'metal on metal'
          : 'colour on colour'
        : isMetal(config.chargeColor)
          ? 'metaal op metaal'
          : 'kleur op kleur';
      issues.push({
        id: 'charge-on-ordinary-violation',
        severity: 'error',
        rule: 'tincture',
        title: isEn
          ? `Rule of tincture broken on ordinary (${kindLabel})`
          : `Kleurregel geschonden op herautstuk (${kindLabel})`,
        message: isEn
          ? `The primary charge in ${tinctureLabel(config.chargeColor, true)} rests on the ordinary of ${tinctureLabel(ordinaryColor, true)} (${kindLabel}).`
          : `De hoofdfiguur in ${tinctureLabel(config.chargeColor, false)} rust op het herautstuk van ${tinctureLabel(ordinaryColor, false)} (${kindLabel}).`,
        suggestion: isEn
          ? isMetal(ordinaryColor)
            ? 'Choose a colour (Gules, Azure, Vert, Sable, or Purpure) for the charge on the ordinary.'
            : 'Choose a metal (Or or Argent) for the charge on the ordinary.'
          : isMetal(ordinaryColor)
            ? 'Kies een kleur (Keel, Azuur, Sinopel, Sabel of Purper) voor de figuur op het herautstuk.'
            : 'Kies een metaal (Goud of Zilver) voor de figuur op het herautstuk.',
      });
      penalty += 35;
    }
  } else if (fieldIsMixedKinds && secondaryField) {
    if (
      config.chargeColor === primaryField ||
      config.chargeColor === secondaryField
    ) {
      issues.push({
        id: 'charge-blends-into-division',
        severity: 'error',
        rule: 'tincture',
        title: isEn
          ? 'Primary charge merges with field tincture'
          : 'Hoofdfiguur valt samen met veldtinctuur',
        message: isEn
          ? `The primary charge in ${tinctureLabel(config.chargeColor, true)} shares the same tincture as part of the shield field.`
          : `De hoofdfiguur in ${tinctureLabel(config.chargeColor, false)} heeft dezelfde tinctuur als een deel van het schildveld.`,
        suggestion: isEn
          ? 'Use a third, sharply contrasting tincture for the primary charge so it stands out across the partition.'
          : 'Gebruik een derde, scherp afstekende tinctuur voor de hoofdfiguur zodat deze over de deling heen duidelijk zichtbaar blijft.',
      });
      penalty += 35;
    }
  } else if (!checkTinctureContrast(config.chargeColor, primaryField)) {
    const kindLabel = isEn
      ? isMetal(config.chargeColor)
        ? 'metal on metal'
        : 'colour on colour'
      : isMetal(config.chargeColor)
        ? 'metaal op metaal'
        : 'kleur op kleur';
    issues.push({
      id: 'charge-tincture-violation',
      severity: 'error',
      rule: 'tincture',
      title: isEn
        ? `Rule of tincture broken on primary charge (${kindLabel})`
        : `Kleurregel geschonden bij hoofdfiguur (${kindLabel})`,
      message: isEn
        ? `The primary charge in ${tinctureLabel(config.chargeColor, true)} lies on a field of ${tinctureLabel(primaryField, true)}. Classical heraldry never places ${kindLabel}.`
        : `De hoofdfiguur in ${tinctureLabel(config.chargeColor, false)} staat op een veld van ${tinctureLabel(primaryField, false)}. In de heraldiek wordt nooit ${kindLabel} geplaatst.`,
      suggestion: isEn
        ? isMetal(primaryField)
          ? 'Choose a heraldic colour (Gules, Azure, Vert, Sable, or Purpure) for the primary charge.'
          : 'Choose a metal (Or or Argent) for the primary charge.'
        : isMetal(primaryField)
          ? 'Kies een heraldische kleur (Keel, Azuur, Sinopel, Sabel of Purper) voor de hoofdfiguur.'
          : 'Kies een metaal (Goud of Zilver) voor de hoofdfiguur.',
    });
    penalty += 40;
  }

  // 4. Chief charge(s) contrast (supports in-chief-two, chief ordinary, and chief-triad)
  const isChiefTriad = config.chargeLayout === 'chief-triad';
  const showsChiefCharges =
    (Boolean(config.chiefCharge) &&
      (config.chargeLayout === 'in-chief-two' ||
        (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))) ||
    isChiefTriad;

  if (showsChiefCharges) {
    const chiefChargeColor = config.chiefChargeColor ?? config.chargeColor;
    const chiefSurface =
      config.ordinary === 'chief' && ordinaryColor
        ? ordinaryColor
        : primaryField;

    const chiefSurfaceIsMixed =
      config.ordinary !== 'chief' && fieldIsMixedKinds && secondaryField;

    if (chiefSurfaceIsMixed && secondaryField) {
      if (
        chiefChargeColor === primaryField ||
        chiefChargeColor === secondaryField
      ) {
        issues.push({
          id: 'chief-charge-blends-into-division',
          severity: 'error',
          rule: 'tincture',
          title: isEn
            ? 'Chief charges blend into the field'
            : 'Schildhoofdfiguren vallen weg tegen het veld',
          message: isEn
            ? `The accompanying charges in ${tinctureLabel(chiefChargeColor, true)} share a tincture with the divided field.`
            : `De begeleidende figuren in ${tinctureLabel(chiefChargeColor, false)} vallen samen met een veldtinctuur.`,
          suggestion: isEn
            ? 'Choose a separate contrasting tincture for the charges in chief.'
            : 'Kies een aparte contrasterende tinctuur voor de schildhoofdfiguren.',
        });
        penalty += 25;
      }
    } else if (!checkTinctureContrast(chiefChargeColor, chiefSurface)) {
      const kindLabel = isEn
        ? isMetal(chiefChargeColor)
          ? 'metal on metal'
          : 'colour on colour'
        : isMetal(chiefChargeColor)
          ? 'metaal op metaal'
          : 'kleur op kleur';
      issues.push({
        id: 'chief-charge-violation',
        severity: 'error',
        rule: 'tincture',
        title: isEn
          ? `Rule of tincture broken in chief (${kindLabel})`
          : `Kleurregel geschonden in schildhoofd (${kindLabel})`,
        message: isEn
          ? `The accompanying charges in ${tinctureLabel(chiefChargeColor, true)} rest on ${tinctureLabel(chiefSurface, true)} (${kindLabel}).`
          : `De begeleidende figuren in ${tinctureLabel(chiefChargeColor, false)} staan op ${tinctureLabel(chiefSurface, false)} (${kindLabel}).`,
        suggestion: isEn
          ? isMetal(chiefSurface)
            ? 'Give the charges in chief a heraldic colour.'
            : 'Give the charges in chief a metal (Or or Argent).'
          : isMetal(chiefSurface)
            ? 'Geef de figuren in het schildhoofd een heraldische kleur.'
            : 'Geef de figuren in het schildhoofd een metaal (Goud of Zilver).',
      });
      penalty += 30;
    }

    // Center charge of chief-triad
    if (isChiefTriad) {
      const centerColor = config.chiefCenterChargeColor ?? 'goud';
      if (chiefSurfaceIsMixed && secondaryField) {
        if (centerColor === primaryField || centerColor === secondaryField) {
          issues.push({
            id: 'chief-center-charge-blends-into-division',
            severity: 'error',
            rule: 'tincture',
            title: isEn
              ? 'Central chief emblem blends into the field'
              : 'Centrale schildhoofdfiguur valt weg tegen het veld',
            message: isEn
              ? `The central chief emblem in ${tinctureLabel(centerColor, true)} matches one of the field tinctures.`
              : `De centrale schildhoofdfiguur in ${tinctureLabel(centerColor, false)} valt samen met een veldtinctuur.`,
            suggestion: isEn
              ? 'Choose a contrasting tincture for the central emblem in chief.'
              : 'Kies een contrasterende tinctuur voor het centrale schildhoofdsymbool.',
          });
          penalty += 25;
        }
      } else if (!checkTinctureContrast(centerColor, chiefSurface)) {
        const kindLabel = isEn
          ? isMetal(centerColor)
            ? 'metal on metal'
            : 'colour on colour'
          : isMetal(centerColor)
            ? 'metaal op metaal'
            : 'kleur op kleur';
        issues.push({
          id: 'chief-center-charge-violation',
          severity: 'error',
          rule: 'tincture',
          title: isEn
            ? `Rule of tincture broken on central chief emblem (${kindLabel})`
            : `Kleurregel geschonden bij centrale schildhoofdfiguur (${kindLabel})`,
          message: isEn
            ? `The central chief emblem in ${tinctureLabel(centerColor, true)} rests on ${tinctureLabel(chiefSurface, true)} (${kindLabel}).`
            : `De centrale schildhoofdfiguur in ${tinctureLabel(centerColor, false)} staat op ${tinctureLabel(chiefSurface, false)} (${kindLabel}).`,
          suggestion: isEn
            ? isMetal(chiefSurface)
              ? 'Give the central chief emblem a heraldic colour.'
              : 'Give the central chief emblem a metal (Or or Argent).'
            : isMetal(chiefSurface)
              ? 'Geef de centrale schildhoofdfiguur een heraldische kleur.'
              : 'Geef de centrale schildhoofdfiguur een metaal (Goud of Zilver).',
        });
        penalty += 30;
      }
    }
  }

  // 5. Simplicity & heraldic elegance warnings (non-blocking)
  const usedTinctures = new Set<TinctureId>([
    primaryField,
    config.chargeColor,
  ]);
  if (isDivided && secondaryField) usedTinctures.add(secondaryField);
  if (hasOrdinary && ordinaryColor) usedTinctures.add(ordinaryColor);
  if (showsChiefCharges && config.chiefChargeColor) {
    usedTinctures.add(config.chiefChargeColor);
  }
  if (isChiefTriad && config.chiefCenterChargeColor) {
    usedTinctures.add(config.chiefCenterChargeColor);
  }

  if (usedTinctures.size > 3) {
    issues.push({
      id: 'simplicity-too-many-tinctures',
      severity: 'warning',
      rule: 'simplicity',
      title: isEn
        ? 'Rich colour palette (more than 3 tinctures)'
        : 'Rijk kleurenpalet (meer dan 3 tincturen)',
      message: isEn
        ? `Your shield currently uses ${usedTinctures.size} tinctures. Classical European family arms typically limit themselves to 2 or 3 tinctures for strength at a distance.`
        : `Uw schild gebruikt momenteel ${usedTinctures.size} tincturen. Klassieke Vlaamse en Nederlandse familiewapens beperken zich vaak tot 2 à 3 tincturen voor kracht op afstand.`,
      suggestion: isEn
        ? 'Consider repeating the same metal or colour across the ordinary and primary charge.'
        : 'Overweeg om het herautstuk en de hoofdfiguur in hetzelfde metaal of dezelfde kleur te herhalen.',
    });
    penalty += 10;
  }

  if (
    isDivided &&
    hasOrdinary &&
    (config.chargeLayout === 'in-chief-two' ||
      config.chargeLayout === 'three-2-1' ||
      config.chargeLayout === 'chief-triad')
  ) {
    issues.push({
      id: 'simplicity-busy-composition',
      severity: 'warning',
      rule: 'simplicity',
      title: isEn ? 'Dense composition' : 'Drukke compositie',
      message: isEn
        ? 'Combining a divided field with an ordinary and multiple charges can appear crowded at small scale, such as on a signet ring.'
        : 'Een schildverdeling gecombineerd met een herautstuk én meerdere figuren kan op klein formaat (zoals een zegelring) minder scherp ogen.',
      suggestion: isEn
        ? 'Consider using a single primary charge or an undivided field for timeless clarity.'
        : 'Kies eventueel voor één enkele hoofdfiguur of een effen veld voor tijdloze helderheid.',
    });
    penalty += 10;
  }

  const score = Math.max(0, Math.min(100, 100 - penalty));
  const hasError = issues.some((i) => i.severity === 'error');
  const hasWarning = issues.some((i) => i.severity === 'warning');
  const status = hasError ? 'violation' : hasWarning ? 'warning' : 'valid';

  const summary = isEn
    ? hasError
      ? 'This composition breaks the heraldic rule of tincture. Use "Restore valid contrast" to resolve it immediately.'
      : hasWarning
        ? 'Heraldically valid composition with a refinement tip for even sharper legibility.'
        : 'Excellent! This composition fully satisfies the heraldic rule of tincture and classical design principles.'
    : hasError
      ? 'Dit ontwerp schendt de heraldische kleurenregel. Gebruik "Herstel contrast automatisch" om dit direct op te lossen.'
      : hasWarning
        ? 'Heraldisch geldig ontwerp met een kleine tip voor nog sterkere leesbaarheid.'
        : 'Uitstekend! Dit ontwerp voldoet volledig aan de heraldische kleurenregel en klassieke compositienormen.';

  return {
    status,
    isValid: !hasError,
    score,
    summary,
    issues,
  };
}

/**
 * Deterministically repairs any Rule of Tincture or division contrast violations
 * so the returned CoatOfArmsConfig is guaranteed 100% Rule-of-Tincture compliant.
 */
export function autoFixContrast(config: CoatOfArmsConfig): CoatOfArmsConfig {
  const next: CoatOfArmsConfig = { ...config };
  const isDivided = next.division !== 'plain';

  // 1. Fix divided field secondary color
  if (isDivided) {
    if (!next.secondaryFieldColor || next.secondaryFieldColor === next.fieldColor) {
      next.secondaryFieldColor = getPreferredContrastTincture(next.fieldColor);
    }
  } else {
    next.secondaryFieldColor = undefined;
  }

  const fieldIsMixedKinds =
    isDivided &&
    next.secondaryFieldColor !== undefined &&
    isMetal(next.fieldColor) !== isMetal(next.secondaryFieldColor);

  const fieldTinctures: TinctureId[] =
    isDivided && next.secondaryFieldColor
      ? [next.fieldColor, next.secondaryFieldColor]
      : [next.fieldColor];

  // 2. Fix ordinary color
  if (next.ordinary !== 'none') {
    if (fieldIsMixedKinds) {
      if (
        !next.ordinaryColor ||
        fieldTinctures.includes(next.ordinaryColor)
      ) {
        const altMetal = getSecondaryMetal(
          isMetal(next.fieldColor)
            ? next.fieldColor
            : (next.secondaryFieldColor as TinctureId)
        );
        if (!fieldTinctures.includes(altMetal)) {
          next.ordinaryColor = altMetal;
        } else {
          next.ordinaryColor = pickContrastingTincture(
            next.fieldColor,
            fieldTinctures
          );
        }
      }
    } else if (
      !next.ordinaryColor ||
      !checkTinctureContrast(next.ordinaryColor, next.fieldColor)
    ) {
      next.ordinaryColor = getPreferredContrastTincture(next.fieldColor);
    }
  } else {
    next.ordinaryColor = undefined;
  }

  // 3. Fix main charge color
  const mainChargeRestsOnOrdinary =
    next.ordinary !== 'none' &&
    next.ordinary !== 'chief' &&
    next.chargeLayout === 'with-ordinary' &&
    next.ordinaryColor !== undefined;

  if (mainChargeRestsOnOrdinary && next.ordinaryColor) {
    if (!checkTinctureContrast(next.chargeColor, next.ordinaryColor)) {
      next.chargeColor = isMetal(next.ordinaryColor)
        ? isColour(next.fieldColor)
          ? next.fieldColor
          : getPreferredContrastTincture(next.ordinaryColor)
        : isMetal(next.fieldColor)
          ? next.fieldColor
          : getPreferredContrastTincture(next.ordinaryColor);
    }
  } else if (fieldIsMixedKinds) {
    if (fieldTinctures.includes(next.chargeColor)) {
      const existingMetal = isMetal(next.fieldColor)
        ? next.fieldColor
        : (next.secondaryFieldColor as TinctureId);
      const otherMetal = getSecondaryMetal(existingMetal);
      if (!fieldTinctures.includes(otherMetal)) {
        next.chargeColor = otherMetal;
      } else {
        next.chargeColor = pickContrastingTincture(
          next.fieldColor,
          fieldTinctures
        );
      }
    }
  } else if (!checkTinctureContrast(next.chargeColor, next.fieldColor)) {
    next.chargeColor =
      next.ordinary !== 'none' &&
      next.ordinaryColor &&
      checkTinctureContrast(next.ordinaryColor, next.fieldColor)
        ? next.ordinaryColor
        : getPreferredContrastTincture(next.fieldColor);
  }

  // 4. Fix chief charge(s) color if used
  const isChiefTriad = next.chargeLayout === 'chief-triad';
  const showsChiefCharges =
    (Boolean(next.chiefCharge) &&
      (next.chargeLayout === 'in-chief-two' ||
        (next.chargeLayout === 'with-ordinary' && next.ordinary === 'chief'))) ||
    isChiefTriad;

  if (showsChiefCharges) {
    const chiefSurface =
      next.ordinary === 'chief' && next.ordinaryColor
        ? next.ordinaryColor
        : next.fieldColor;
    const currentChiefColor = next.chiefChargeColor ?? next.chargeColor;

    if (next.ordinary !== 'chief' && fieldIsMixedKinds) {
      if (fieldTinctures.includes(currentChiefColor)) {
        next.chiefChargeColor = next.chargeColor;
      }
    } else if (!checkTinctureContrast(currentChiefColor, chiefSurface)) {
      next.chiefChargeColor =
        next.ordinary === 'chief' && checkTinctureContrast(next.fieldColor, chiefSurface)
          ? next.fieldColor
          : getPreferredContrastTincture(chiefSurface);
    }

    if (isChiefTriad) {
      const currentCenterColor =
        next.chiefCenterChargeColor ??
        getSecondaryMetal(
          isMetal(next.chargeColor) ? next.chargeColor : 'zilver'
        );

      if (next.ordinary !== 'chief' && fieldIsMixedKinds) {
        if (fieldTinctures.includes(currentCenterColor)) {
          next.chiefCenterChargeColor = next.chargeColor;
        }
      } else if (!checkTinctureContrast(currentCenterColor, chiefSurface)) {
        const preferred = getPreferredContrastTincture(chiefSurface);
        next.chiefCenterChargeColor =
          isMetal(preferred) && preferred === next.chiefChargeColor
            ? getSecondaryMetal(preferred)
            : preferred;
      }
    }
  }

  return next;
}
