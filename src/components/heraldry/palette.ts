import type {
  CoatOfArmsConfig,
  RenderMode,
  TinctureId,
  TinctureKind,
} from '@/types/heraldry';

export interface TinctureVisual {
  id: TinctureId;
  kind: TinctureKind;
  hex: string;
  lightHex: string;
  darkHex: string;
  inkStroke: string;
  detailStroke: string;
  accentHex: string;
  /** Value tier for seal-gold embossed relief differentiation */
  goldTier: 'bright' | 'mid' | 'deep';
  /** Petra Sancta heraldic engraving hatch pattern key for seal-ink mode */
  hatchType: 'plain' | 'dots' | 'vertical' | 'horizontal' | 'bend' | 'bend-sinister' | 'crosshatch';
}

export const TINCTURE_VISUALS: Record<TinctureId, TinctureVisual> = {
  goud: {
    id: 'goud',
    kind: 'metal',
    hex: '#D4A72C',
    lightHex: '#EDD06B',
    darkHex: '#A67C14',
    inkStroke: '#1C1E21',
    detailStroke: '#5E4409',
    accentHex: '#FAF0BE',
    goldTier: 'bright',
    hatchType: 'dots',
  },
  zilver: {
    id: 'zilver',
    kind: 'metal',
    hex: '#EAECEF',
    lightHex: '#F8F9FA',
    darkHex: '#C7CCD4',
    inkStroke: '#1C1E21',
    detailStroke: '#555C68',
    accentHex: '#FFFFFF',
    goldTier: 'bright',
    hatchType: 'plain',
  },
  keel: {
    id: 'keel',
    kind: 'colour',
    hex: '#A6262C',
    lightHex: '#C83E45',
    darkHex: '#78181D',
    inkStroke: '#1C1E21',
    detailStroke: '#420B0E',
    accentHex: '#E68B90',
    goldTier: 'deep',
    hatchType: 'vertical',
  },
  azuur: {
    id: 'azuur',
    kind: 'colour',
    hex: '#264B96',
    lightHex: '#3A64B8',
    darkHex: '#18336B',
    inkStroke: '#1C1E21',
    detailStroke: '#0F2147',
    accentHex: '#89A7E0',
    goldTier: 'deep',
    hatchType: 'horizontal',
  },
  sinopel: {
    id: 'sinopel',
    kind: 'colour',
    hex: '#1F6341',
    lightHex: '#308258',
    darkHex: '#13422B',
    inkStroke: '#1C1E21',
    detailStroke: '#0A2618',
    accentHex: '#77BD99',
    goldTier: 'mid',
    hatchType: 'bend',
  },
  sabel: {
    id: 'sabel',
    kind: 'colour',
    hex: '#1C1E21',
    lightHex: '#363A40',
    darkHex: '#0E1012',
    inkStroke: '#141517',
    detailStroke: '#7D828C',
    accentHex: '#6B707A',
    goldTier: 'deep',
    hatchType: 'crosshatch',
  },
  purper: {
    id: 'purper',
    kind: 'colour',
    hex: '#5E2D68',
    lightHex: '#7E438A',
    darkHex: '#3E1A45',
    inkStroke: '#1C1E21',
    detailStroke: '#240D29',
    accentHex: '#B584BF',
    goldTier: 'mid',
    hatchType: 'bend-sinister',
  },
};

export const ARCHIVAL_INK = '#1C1E21';
export const SEAL_INK_FG = '#1C1E21';
export const SEAL_INK_BG = '#FAF9F6';
export const SEAL_GOLD_BG = '#151B28';

export function isMetal(tincture: TinctureId): boolean {
  return getTinctureVisual(tincture).kind === 'metal';
}

export function getTinctureVisual(tincture: TinctureId): TinctureVisual {
  return TINCTURE_VISUALS[tincture] ?? TINCTURE_VISUALS.azuur;
}

/**
 * Resolves the authentic primary colour (for outer mantling, ribbon) and
 * primary metal (for mantling lining, torse twists) from the shield.
 */
export function resolveMantlingTinctures(config: CoatOfArmsConfig): {
  colour: TinctureId;
  metal: TinctureId;
} {
  const candidates: TinctureId[] = [
    config.fieldColor,
    config.chargeColor,
    ...(config.secondaryFieldColor ? [config.secondaryFieldColor] : []),
    ...(config.ordinaryColor ? [config.ordinaryColor] : []),
    ...(config.chiefChargeColor ? [config.chiefChargeColor] : []),
    ...(config.chiefCenterChargeColor ? [config.chiefCenterChargeColor] : []),
  ];

  const foundColour = candidates.find((t) => !isMetal(t));
  const foundMetal = candidates.find((t) => isMetal(t));

  return {
    colour: foundColour ?? 'azuur',
    metal: foundMetal ?? 'zilver',
  };
}

/**
 * Resolves the appropriate tincture for the crest (helmteken):
 * matches chiefCenterChargeColor or chiefChargeColor when the crest repeats that motif,
 * otherwise inherits chargeColor.
 */
export function resolveCrestTincture(config: CoatOfArmsConfig): TinctureId {
  const crest = config.crestCharge ?? config.mainCharge;
  if (
    config.chiefCenterCharge &&
    crest === config.chiefCenterCharge &&
    config.chiefCenterChargeColor
  ) {
    return config.chiefCenterChargeColor;
  }
  if (
    config.chiefCharge &&
    crest === config.chiefCharge &&
    config.chiefChargeColor
  ) {
    return config.chiefChargeColor;
  }
  return config.chargeColor;
}

/**
 * Resolves the motto string to display on the heraldic ribbon:
 * honours `useLatinMotto` when a Latin translation is provided, with clean fallback to `motto`.
 */
export function resolveDisplayMotto(config: CoatOfArmsConfig): string {
  if (config.useLatinMotto && config.mottoLatin && config.mottoLatin.trim().length > 0) {
    return config.mottoLatin.trim();
  }
  return config.motto?.trim() ?? '';
}

export interface ResolvedSurface {
  fill: string;
  stroke: string;
  detailStroke: string;
  highlight: string;
}

/**
 * Resolves fill/stroke/detail colors for any heraldic surface (field, ordinary, charge, ornament)
 * across 'color', 'seal-gold', and 'seal-ink' render modes.
 */
export function resolveSurface(
  tincture: TinctureId,
  mode: RenderMode,
  role: 'field' | 'secondaryField' | 'ordinary' | 'charge' | 'mantlingOuter' | 'mantlingInner',
  idPrefix: string
): ResolvedSurface {
  const visual = getTinctureVisual(tincture);

  if (mode === 'color') {
    const isSabel = tincture === 'sabel';
    let fill = visual.hex;
    if (idPrefix) {
      if (tincture === 'zilver') {
        fill = `url(#${idPrefix}-silver-grad)`;
      } else if (tincture === 'goud') {
        fill = `url(#${idPrefix}-gold-grad)`;
      }
    }
    return {
      fill,
      stroke: isSabel && role === 'charge' ? '#4B5058' : ARCHIVAL_INK,
      detailStroke: isSabel ? '#8A909A' : visual.detailStroke,
      highlight: visual.lightHex,
    };
  }

  if (mode === 'seal-gold') {
    const metal = isMetal(tincture);
    if (role === 'field') {
      return {
        fill: metal ? `url(#${idPrefix}-gold-field-light)` : `url(#${idPrefix}-gold-field-dark)`,
        stroke: '#E4BD62',
        detailStroke: '#8F6A1D',
        highlight: '#F6DE99',
      };
    }
    if (role === 'secondaryField') {
      return {
        fill: metal ? `url(#${idPrefix}-gold-field-mid)` : `url(#${idPrefix}-gold-field-deep)`,
        stroke: '#D9AE4E',
        detailStroke: '#7A5714',
        highlight: '#F2D37E',
      };
    }
    if (role === 'ordinary') {
      return {
        fill: metal ? `url(#${idPrefix}-gold-raised)` : `url(#${idPrefix}-gold-mid)`,
        stroke: '#3A2807',
        detailStroke: '#573D0B',
        highlight: '#FBE8AC',
      };
    }
    if (role === 'mantlingOuter') {
      return {
        fill: `url(#${idPrefix}-gold-mid)`,
        stroke: '#2F2006',
        detailStroke: '#4D350A',
        highlight: '#F3D278',
      };
    }
    if (role === 'mantlingInner') {
      return {
        fill: `url(#${idPrefix}-gold-raised)`,
        stroke: '#2F2006',
        detailStroke: '#664810',
        highlight: '#FFF0BE',
      };
    }
    // charge
    return {
      fill: `url(#${idPrefix}-gold-raised)`,
      stroke: '#2C1D04',
      detailStroke: '#5E420D',
      highlight: '#FFF1C2',
    };
  }

  // mode === 'seal-ink' (archival copperplate engraving with Petra Sancta tincture hatching)
  const metal = isMetal(tincture);
  if (role === 'field' || role === 'secondaryField') {
    return {
      fill:
        visual.hatchType === 'plain'
          ? SEAL_INK_BG
          : `url(#${idPrefix}-hatch-${visual.hatchType})`,
      stroke: SEAL_INK_FG,
      detailStroke: SEAL_INK_FG,
      highlight: SEAL_INK_BG,
    };
  }

  if (role === 'ordinary') {
    return {
      fill: metal ? SEAL_INK_BG : `url(#${idPrefix}-hatch-${visual.hatchType})`,
      stroke: SEAL_INK_FG,
      detailStroke: SEAL_INK_FG,
      highlight: SEAL_INK_BG,
    };
  }

  if (role === 'mantlingOuter') {
    return {
      fill: `url(#${idPrefix}-hatch-engraved)`,
      stroke: SEAL_INK_FG,
      detailStroke: SEAL_INK_FG,
      highlight: SEAL_INK_BG,
    };
  }

  if (role === 'mantlingInner') {
    return {
      fill: SEAL_INK_BG,
      stroke: SEAL_INK_FG,
      detailStroke: SEAL_INK_FG,
      highlight: SEAL_INK_BG,
    };
  }

  // charge in seal-ink: crisp silhouette contrasting with field
  return {
    fill: metal ? SEAL_INK_BG : '#26292E',
    stroke: SEAL_INK_FG,
    detailStroke: metal ? SEAL_INK_FG : '#E5E7EB',
    highlight: SEAL_INK_BG,
  };
}
