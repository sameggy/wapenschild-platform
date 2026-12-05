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
    hex: '#D4A024',
    lightHex: '#ECC75E',
    darkHex: '#A67812',
    inkStroke: '#1A1816',
    detailStroke: '#593F08',
    accentHex: '#F7E29C',
    goldTier: 'bright',
    hatchType: 'dots',
  },
  zilver: {
    id: 'zilver',
    kind: 'metal',
    hex: '#F4F2EC',
    lightHex: '#FFFFFF',
    darkHex: '#D8D3C6',
    inkStroke: '#1A1816',
    detailStroke: '#4D4944',
    accentHex: '#FFFFFF',
    goldTier: 'bright',
    hatchType: 'plain',
  },
  keel: {
    id: 'keel',
    kind: 'colour',
    hex: '#B3262A',
    lightHex: '#D14549',
    darkHex: '#7D171B',
    inkStroke: '#1A1816',
    detailStroke: '#38090B',
    accentHex: '#E88B8D',
    goldTier: 'deep',
    hatchType: 'vertical',
  },
  azuur: {
    id: 'azuur',
    kind: 'colour',
    hex: '#1C4E80',
    lightHex: '#2F6CA8',
    darkHex: '#113154',
    inkStroke: '#1A1816',
    detailStroke: '#0A1E36',
    accentHex: '#7BA9D6',
    goldTier: 'deep',
    hatchType: 'horizontal',
  },
  sinopel: {
    id: 'sinopel',
    kind: 'colour',
    hex: '#236B43',
    lightHex: '#358C5B',
    darkHex: '#15452A',
    inkStroke: '#1A1816',
    detailStroke: '#0B2918',
    accentHex: '#7AC49A',
    goldTier: 'mid',
    hatchType: 'bend',
  },
  sabel: {
    id: 'sabel',
    kind: 'colour',
    hex: '#1E1E22',
    lightHex: '#3A3A42',
    darkHex: '#0E0E11',
    inkStroke: '#141312',
    detailStroke: '#7A766E',
    accentHex: '#6E6B65',
    goldTier: 'deep',
    hatchType: 'crosshatch',
  },
  purper: {
    id: 'purper',
    kind: 'colour',
    hex: '#6A2E6E',
    lightHex: '#8C4591',
    darkHex: '#461B49',
    inkStroke: '#1A1816',
    detailStroke: '#240B26',
    accentHex: '#BC84C0',
    goldTier: 'mid',
    hatchType: 'bend-sinister',
  },
};

export const ARCHIVAL_INK = '#1A1816';
export const SEAL_INK_FG = '#1C1917';
export const SEAL_INK_BG = '#F7F3EB';
export const SEAL_GOLD_BG = '#171C26';

export function isMetal(tincture: TinctureId): boolean {
  return TINCTURE_VISUALS[tincture].kind === 'metal';
}

export function getTinctureVisual(tincture: TinctureId): TinctureVisual {
  return TINCTURE_VISUALS[tincture] ?? TINCTURE_VISUALS.azuur;
}

/**
 * Resolves the authentic primary colour (for outer mantling, ribbon) and
 * primary metal (for mantling lining, torse twists, ribbon lettering) from the shield.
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
  ];

  const foundColour = candidates.find((t) => !isMetal(t));
  const foundMetal = candidates.find((t) => isMetal(t));

  return {
    colour: foundColour ?? 'azuur',
    metal: foundMetal ?? 'goud',
  };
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
    return {
      fill: visual.hex,
      stroke: isSabel && role === 'charge' ? '#4A4742' : ARCHIVAL_INK,
      detailStroke: isSabel ? '#8B867E' : visual.detailStroke,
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
    fill: metal ? SEAL_INK_BG : '#2B2724',
    stroke: SEAL_INK_FG,
    detailStroke: metal ? SEAL_INK_FG : '#E7E0D2',
    highlight: SEAL_INK_BG,
  };
}
