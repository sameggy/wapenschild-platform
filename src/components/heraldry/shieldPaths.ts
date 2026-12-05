import type {
  ChargeId,
  CoatOfArmsConfig,
  ShieldShape,
  TinctureId,
} from '@/types/heraldry';

/**
 * Unified Shield Coordinate Box (inside 500x580 canvas):
 * Left = 125, Right = 375 (width = 250)
 * Top  = 200, Bottom = 476 (height = 276)
 * Center X = 250
 * Chief triad line at ~31% height = 286
 */
export const SHIELD_BOX = {
  left: 125,
  right: 375,
  top: 200,
  bottom: 476,
  width: 250,
  height: 276,
  cx: 250,
  cy: 332,
  chiefBottom: 276,
  chiefTriadY: 286,
} as const;

export interface ShieldGeometry {
  id: ShieldShape;
  path: string;
  innerRimPath: string;
  centerX: number;
  centerY: number;
  /** Multiplier for charge scale so charges fit gracefully inside narrower shapes */
  chargeScaleFactor: number;
}

export const SHIELD_GEOMETRIES: Record<ShieldShape, ShieldGeometry> = {
  /**
   * Spaans schild: classic broad Iberian/Low Countries shield with full semicircular base.
   */
  spanish: {
    id: 'spanish',
    path: [
      'M 125 204',
      'Q 125 200 129 200',
      'L 371 200',
      'Q 375 200 375 204',
      'L 375 348',
      'C 375 424 322 474 250 474',
      'C 178 474 125 424 125 348',
      'Z',
    ].join(' '),
    innerRimPath: [
      'M 131 207',
      'L 369 207',
      'L 369 347',
      'C 369 419 318 467 250 467',
      'C 182 467 131 419 131 347',
      'Z',
    ].join(' '),
    centerX: 250,
    centerY: 326,
    chargeScaleFactor: 1,
  },

  /**
   * Frans schild: classic 17th-century Flemish & Dutch shield with crisp square top
   * and graceful accolade base point.
   */
  french: {
    id: 'french',
    path: [
      'M 125 202',
      'Q 125 200 127 200',
      'L 373 200',
      'Q 375 200 375 202',
      'L 375 376',
      'C 375 436 334 452 288 456',
      'C 268 458 256 466 250 476',
      'C 244 466 232 458 212 456',
      'C 166 452 125 436 125 376',
      'Z',
    ].join(' '),
    innerRimPath: [
      'M 131 206',
      'L 369 206',
      'L 369 374',
      'C 369 430 330 446 286 450',
      'C 266 452 255 459 250 468',
      'C 245 459 234 452 214 450',
      'C 170 446 131 430 131 374',
      'Z',
    ].join(' '),
    centerX: 250,
    centerY: 326,
    chargeScaleFactor: 1,
  },

  /**
   * Engels (Heater) schild: classic medieval Gothic triangle-arch shield tapering to a crisp point.
   */
  english: {
    id: 'english',
    path: [
      'M 125 204',
      'Q 125 200 129 200',
      'L 371 200',
      'Q 375 200 375 204',
      'L 375 282',
      'C 375 376 318 442 250 476',
      'C 182 442 125 376 125 282',
      'Z',
    ].join(' '),
    innerRimPath: [
      'M 131 207',
      'L 369 207',
      'L 369 282',
      'C 369 370 314 434 250 467',
      'C 186 434 131 370 131 282',
      'Z',
    ].join(' '),
    centerX: 250,
    centerY: 318,
    chargeScaleFactor: 0.94,
  },

  /**
   * Ruit (Lozenge): traditional heraldic diamond shield.
   */
  lozenge: {
    id: 'lozenge',
    path: 'M 250 198 L 372 338 L 250 478 L 128 338 Z',
    innerRimPath: 'M 250 208 L 363 338 L 250 468 L 137 338 Z',
    centerX: 250,
    centerY: 338,
    chargeScaleFactor: 0.78,
  },
};

export interface ChargePlacement {
  charge: ChargeId;
  tincture: TinctureId;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  /** When true and charge is 'triple-mount', CoatOfArmsSvg renders dramatic base-anchored peaks */
  baseAnchored?: boolean;
  /** Hints whether a chief occupies the top ~31% of the shield (for base-anchored peak height) */
  hasChiefAbove?: boolean;
}

/**
 * Computes balanced, non-overlapping heraldic coordinates for every combination of
 * chargeLayout, shieldShape, and ordinary.
 */
export function getChargePlacements(config: CoatOfArmsConfig): ChargePlacement[] {
  const geom = SHIELD_GEOMETRIES[config.shieldShape] ?? SHIELD_GEOMETRIES.french;
  const sf = geom.chargeScaleFactor;
  const isLozenge = config.shieldShape === 'lozenge';
  const main = config.mainCharge;
  const mainColor = config.chargeColor;
  const chief = config.chiefCharge ?? main;
  const chiefColor = config.chiefChargeColor ?? mainColor;
  const ord = config.ordinary;
  const isMount = main === 'triple-mount';

  switch (config.chargeLayout) {
    case 'chief-triad': {
      // Classic Flemish chief-triad: subtle chief at ~31% height holding 2 flanking chiefCharges
      // and 1 central chiefCenterCharge (defaulting to star-8 in goud), above the main base charge.
      const flankCharge: ChargeId = config.chiefCharge ?? 'peony';
      const flankColor: TinctureId = config.chiefChargeColor ?? mainColor;
      const centerCharge: ChargeId = config.chiefCenterCharge ?? 'star-8';
      const centerColor: TinctureId = config.chiefCenterChargeColor ?? 'goud';

      if (isLozenge) {
        return [
          { charge: flankCharge, tincture: flankColor, x: 204, y: 294, scale: 0.42 },
          { charge: centerCharge, tincture: centerColor, x: 250, y: 274, scale: 0.48 },
          { charge: flankCharge, tincture: flankColor, x: 296, y: 294, scale: 0.42 },
          {
            charge: main,
            tincture: mainColor,
            x: 250,
            y: 376,
            scale: 0.88,
            baseAnchored: isMount,
            hasChiefAbove: true,
          },
        ];
      }

      const chiefY = 243;
      return [
        {
          charge: main,
          tincture: mainColor,
          x: 250,
          y: 378,
          scale: 1.26 * sf,
          baseAnchored: isMount && (ord === 'none' || ord === 'chief'),
          hasChiefAbove: true,
        },
        { charge: flankCharge, tincture: flankColor, x: 173, y: chiefY, scale: 0.61 * sf },
        { charge: centerCharge, tincture: centerColor, x: 250, y: chiefY, scale: 0.72 * sf },
        { charge: flankCharge, tincture: flankColor, x: 327, y: chiefY, scale: 0.61 * sf },
      ];
    }

    case 'single': {
      if (ord === 'chief') {
        return [
          {
            charge: main,
            tincture: mainColor,
            x: 250,
            y: isLozenge ? 356 : 368,
            scale: 1.24 * sf,
            baseAnchored: isMount,
            hasChiefAbove: true,
          },
        ];
      }
      if (ord === 'chevron') {
        return [
          {
            charge: main,
            tincture: mainColor,
            x: 250,
            y: isLozenge ? 358 : 374,
            scale: 0.96 * sf,
          },
        ];
      }
      if (ord === 'fess' || ord === 'fess-wavy') {
        return [
          {
            charge: main,
            tincture: mainColor,
            x: 250,
            y: geom.centerY,
            scale: 1.28 * sf,
          },
        ];
      }
      return [
        {
          charge: main,
          tincture: mainColor,
          x: geom.centerX,
          y: geom.centerY,
          scale: 1.52 * sf,
          baseAnchored: isMount && ord === 'none',
          hasChiefAbove: false,
        },
      ];
    }

    case 'three-2-1': {
      if (isLozenge) {
        return [
          { charge: main, tincture: mainColor, x: 212, y: 314, scale: 0.62 },
          { charge: main, tincture: mainColor, x: 288, y: 314, scale: 0.62 },
          { charge: main, tincture: mainColor, x: 250, y: 392, scale: 0.62 },
        ];
      }
      if (ord === 'chief') {
        return [
          { charge: main, tincture: mainColor, x: 196, y: 324, scale: 0.72 * sf },
          { charge: main, tincture: mainColor, x: 304, y: 324, scale: 0.72 * sf },
          { charge: main, tincture: mainColor, x: 250, y: 408, scale: 0.72 * sf },
        ];
      }
      if (ord === 'chevron') {
        // Textbook heraldic 2-above-chevron, 1-below-chevron
        return [
          { charge: main, tincture: mainColor, x: 186, y: 264, scale: 0.72 * sf },
          { charge: main, tincture: mainColor, x: 314, y: 264, scale: 0.72 * sf },
          { charge: main, tincture: mainColor, x: 250, y: 404, scale: 0.72 * sf },
        ];
      }
      if (ord === 'fess' || ord === 'fess-wavy') {
        // Textbook heraldic 2-in-chief, 1-in-base flanking the fess
        return [
          { charge: main, tincture: mainColor, x: 192, y: 252, scale: 0.68 * sf },
          { charge: main, tincture: mainColor, x: 308, y: 252, scale: 0.68 * sf },
          { charge: main, tincture: mainColor, x: 250, y: 406, scale: 0.68 * sf },
        ];
      }
      return [
        { charge: main, tincture: mainColor, x: 194, y: 282, scale: 0.82 * sf },
        { charge: main, tincture: mainColor, x: 306, y: 282, scale: 0.82 * sf },
        { charge: main, tincture: mainColor, x: 250, y: 388, scale: 0.82 * sf },
      ];
    }

    case 'in-chief-two': {
      if (isLozenge) {
        return [
          { charge: chief, tincture: chiefColor, x: 214, y: 296, scale: 0.48 },
          { charge: chief, tincture: chiefColor, x: 286, y: 296, scale: 0.48 },
          {
            charge: main,
            tincture: mainColor,
            x: 250,
            y: 374,
            scale: 0.86,
            baseAnchored: isMount,
            hasChiefAbove: true,
          },
        ];
      }
      const chiefY = ord === 'chief' ? 242 : 246;
      const mainY = ord === 'chief' ? 372 : 368;
      return [
        {
          charge: main,
          tincture: mainColor,
          x: 250,
          y: mainY,
          scale: 1.2 * sf,
          baseAnchored: isMount && (ord === 'none' || ord === 'chief'),
          hasChiefAbove: true,
        },
        { charge: chief, tincture: chiefColor, x: 184, y: chiefY, scale: 0.56 * sf },
        { charge: chief, tincture: chiefColor, x: 316, y: chiefY, scale: 0.56 * sf },
      ];
    }

    case 'with-ordinary': {
      switch (ord) {
        case 'chief':
          // 3 heraldic charges neatly ranged across the chief + primary charge below
          if (isLozenge) {
            return [
              { charge: chief, tincture: chiefColor, x: 250, y: 250, scale: 0.48 },
              {
                charge: main,
                tincture: mainColor,
                x: 250,
                y: 362,
                scale: 0.96,
                baseAnchored: isMount,
                hasChiefAbove: true,
              },
            ];
          }
          return [
            {
              charge: main,
              tincture: mainColor,
              x: 250,
              y: 374,
              scale: 1.2 * sf,
              baseAnchored: isMount,
              hasChiefAbove: true,
            },
            { charge: chief, tincture: chiefColor, x: 175, y: 242, scale: 0.52 * sf },
            { charge: chief, tincture: chiefColor, x: 250, y: 242, scale: 0.52 * sf },
            { charge: chief, tincture: chiefColor, x: 325, y: 242, scale: 0.52 * sf },
          ];

        case 'fess':
        case 'fess-wavy':
          // 3 charges ranged along the fess (or flanking if wavy)
          if (ord === 'fess-wavy') {
            return [
              { charge: main, tincture: mainColor, x: 250, y: isLozenge ? 276 : 254, scale: 0.78 * sf },
              { charge: chief, tincture: chiefColor, x: 250, y: isLozenge ? 398 : 408, scale: 0.72 * sf },
            ];
          }
          return [
            { charge: main, tincture: mainColor, x: isLozenge ? 196 : 178, y: 328, scale: 0.52 * sf },
            { charge: main, tincture: mainColor, x: 250, y: 328, scale: 0.52 * sf },
            { charge: main, tincture: mainColor, x: isLozenge ? 304 : 322, y: 328, scale: 0.52 * sf },
          ];

        case 'pale':
          // 3 charges ranged vertically down the pale
          return [
            { charge: main, tincture: mainColor, x: 250, y: 256, scale: 0.52 * sf },
            { charge: main, tincture: mainColor, x: 250, y: 332, scale: 0.52 * sf },
            { charge: main, tincture: mainColor, x: 250, y: 408, scale: 0.52 * sf },
          ];

        case 'bend':
          // 3 charges ranged diagonally along the bend
          return [
            { charge: main, tincture: mainColor, x: isLozenge ? 208 : 192, y: isLozenge ? 290 : 268, scale: 0.5 * sf },
            { charge: main, tincture: mainColor, x: 250, y: 332, scale: 0.5 * sf },
            { charge: main, tincture: mainColor, x: isLozenge ? 292 : 308, y: isLozenge ? 374 : 396, scale: 0.5 * sf },
          ];

        case 'chevron':
          // 2 chief charges above chevron + main charge nestled below chevron
          return [
            { charge: chief, tincture: chiefColor, x: isLozenge ? 210 : 186, y: isLozenge ? 294 : 262, scale: 0.62 * sf },
            { charge: chief, tincture: chiefColor, x: isLozenge ? 290 : 314, y: isLozenge ? 294 : 262, scale: 0.62 * sf },
            { charge: main, tincture: mainColor, x: 250, y: isLozenge ? 392 : 402, scale: 0.78 * sf },
          ];

        case 'cross':
          // Main charge centered on the heart of the cross
          return [
            { charge: main, tincture: mainColor, x: 250, y: 328, scale: 0.76 * sf },
          ];

        case 'none':
        default:
          return [
            {
              charge: main,
              tincture: mainColor,
              x: geom.centerX,
              y: geom.centerY,
              scale: 1.52 * sf,
              baseAnchored: isMount,
              hasChiefAbove: false,
            },
          ];
      }
    }
  }
}
