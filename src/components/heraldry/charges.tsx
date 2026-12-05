import React from 'react';
import type { ChargeId, RenderMode, ShieldShape, TinctureId } from '@/types/heraldry';
import { resolveSurface } from './palette';

export interface ChargeRenderProps {
  charge: ChargeId;
  fill: string;
  stroke: string;
  detailStroke: string;
  highlight?: string;
  renderMode?: RenderMode;
  tincture?: TinctureId;
}

/**
 * Renders any of the 19 master-crafted heraldic charges centered at (0, 0)
 * inside a normalized [-50, 50] x [-50, 50] coordinate space.
 */
export function HeraldicChargeGlyph({
  charge,
  fill,
  stroke,
  detailStroke,
  highlight = '#FFFFFF',
  renderMode = 'color',
  tincture,
}: ChargeRenderProps) {
  const sw = 2.0;
  const dw = 1.25;
  const facetOpacity = renderMode === 'seal-ink' ? 0.28 : renderMode === 'seal-gold' ? 0.3 : 0.24;

  switch (charge) {
    /* 1. RAMPANT HERALDIC LION (Klimmende Leeuw, facing dexter/left) */
    case 'lion':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* S-curved heraldic tufted tail */}
          <path
            d="M 12 10 C 26 8, 36 -2, 34 -16 C 32 -28, 22 -33, 25 -40 C 29 -42, 37 -38, 36 -31 C 41 -30, 42 -22, 37 -18 C 40 -5, 32 14, 15 17 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Main rampant body, raised forepaws, braced hind legs, roaring head & mane */}
          <path
            d={[
              // Head & snout facing dexter (left)
              'M -14 -41',
              'C -18 -44, -24 -42, -25 -37',
              'L -31 -35 L -29 -31 L -22 -31',
              // Open roaring mouth & lower jaw
              'L -27 -27 L -21 -26 L -17 -28',
              // Upper raised dexter foreleg reaching up-left
              'C -19 -23, -24 -22, -32 -25',
              'L -37 -29 L -35 -23 L -40 -22 L -35 -18 L -38 -15 L -31 -16',
              'C -24 -15, -18 -14, -14 -16',
              // Lower sinister foreleg reaching forward-left
              'L -22 -9 L -31 -11 L -36 -7 L -30 -5 L -34 -1 L -27 -2',
              'C -20 -3, -15 -4, -11 -7',
              // Slender tucked lion waist & chest
              'C -8 0, -9 7, -14 13',
              // Raised dexter hind leg stepping forward
              'L -26 17 L -33 15 L -30 20 L -35 23 L -28 24 L -30 28 L -23 24',
              'C -16 21, -10 20, -6 22',
              // Lower sinister hind leg braced firmly at base
              'C -2 28, -2 36, -6 41',
              'L -14 43 L -9 46 L -3 45 L 3 45',
              'C 8 44, 11 40, 10 35',
              'C 9 28, 12 22, 16 14',
              // Arched back & haunches rising to mane
              'C 18 5, 13 -5, 11 -13',
              // Sculpted heraldic mane tufts along neck
              'C 16 -16, 18 -21, 13 -24',
              'C 18 -27, 17 -33, 10 -34',
              'C 13 -39, 7 -43, 1 -40',
              'C -2 -44, -8 -44, -10 -40',
              // Ear
              'L -12 -45 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved heraldic mane curls, rib lines & fierce eye */}
          <path
            d="M -6 -35 C 0 -33, 4 -29, 2 -23 M -2 -30 C 4 -28, 8 -23, 5 -17 M -7 -25 C -2 -23, 1 -18, -2 -13"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          <path
            d="M -4 3 C 2 2, 7 4, 10 9 M -5 10 C 1 10, 6 12, 8 17"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />
          <circle cx={-16} cy={-36.5} r={1.8} fill={detailStroke} />
          {/* Roaring tongue accent */}
          <path
            d="M -25 -30 C -29 -29, -31 -27, -28 -26"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.3}
          />
        </g>
      );

    /* 2. DISPLAYED HERALDIC EAGLE (Adelaar met uitgespreide vleugels) */
    case 'eagle':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Symmetric spread wings, body, head turned dexter, talons & fanned tail */}
          <path
            d={[
              // Head & hooked beak facing dexter (left)
              'M -2 -43',
              'C -7 -44, -12 -41, -13 -37',
              'L -19 -36 C -17 -33, -14 -32, -11 -32',
              'L -15 -30 L -10 -29',
              'C -8 -26, -7 -22, -8 -18',
              // Left (dexter) spread wing top arch
              'C -14 -28, -26 -35, -42 -33',
              // 5 primary scalloped pinion feathers (left)
              'C -44 -26, -38 -22, -31 -20',
              'C -39 -17, -44 -12, -39 -8',
              'C -33 -7, -28 -9, -24 -10',
              'C -33 -6, -39 0, -34 4',
              'C -28 5, -23 2, -19 0',
              'C -27 4, -31 10, -26 13',
              'C -21 13, -16 9, -12 7',
              // Left leg & grasping talons
              'L -15 17 L -24 22 L -19 25 L -26 30 L -18 28 L -15 35 L -12 27 L -8 24',
              // Fanned ornamental tail feathers
              'L -14 38 L -7 37 L -6 45 L 0 40 L 6 45 L 7 37 L 14 38',
              // Right leg & grasping talons
              'L 8 24 L 12 27 L 15 35 L 18 28 L 26 30 L 19 25 L 24 22 L 15 17',
              // Right (sinister) spread wing bottom to top
              'L 12 7',
              'C 16 9, 21 13, 26 13',
              'C 31 10, 27 4, 19 0',
              'C 23 2, 28 5, 34 4',
              'C 39 0, 33 -6, 24 -10',
              'C 28 -9, 33 -7, 39 -8',
              'C 44 -12, 39 -17, 31 -20',
              'C 38 -22, 44 -26, 42 -33',
              'C 26 -35, 14 -28, 8 -18',
              // Neck hackles back to crown
              'C 8 -25, 9 -32, 6 -38',
              'C 4 -42, 1 -43, -2 -43 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved wing covert arcs & breast plumage */}
          <path
            d="M -11 -14 C -20 -20, -29 -24, -36 -25 M -11 -6 C -19 -11, -26 -14, -33 -13 M -10 1 C -16 -2, -22 -4, -27 -2"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          <path
            d="M 11 -14 C 20 -20, 29 -24, 36 -25 M 11 -6 C 19 -11, 26 -14, 33 -13 M 10 1 C 16 -2, 22 -4, 27 -2"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          <path
            d="M -6 -10 Q 0 -6 6 -10 M -7 -2 Q 0 2 7 -2 M -6 6 Q 0 10 6 6 M 0 25 L 0 39"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />
          <circle cx={-6.5} cy={-37.5} r={1.6} fill={detailStroke} />
        </g>
      );

    /* 3. GRACEFUL HERALDIC SWAN (Zwaan) */
    case 'swan':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Far elevated wing behind */}
          <path
            d="M -2 2 C -4 -14, 6 -30, 22 -34 C 26 -24, 24 -12, 16 -2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Main swan body, arched S-neck & nearer elevated wing */}
          <path
            d={[
              // Beak & head facing dexter
              'M -25 -34',
              'C -31 -34, -36 -31, -38 -27',
              'L -31 -26 C -29 -27, -27 -27, -25 -28',
              // Graceful S-curve neck down to buoyant chest
              'C -22 -24, -22 -14, -26 -5',
              'C -31 5, -32 16, -24 25',
              'C -15 33, 4 35, 21 31',
              // Pointed upturned tail feathers
              'C 30 29, 36 24, 41 18',
              'C 35 18, 30 16, 27 14',
              // Nearer raised arched heraldic wing
              'C 36 4, 41 -14, 34 -26',
              'C 23 -24, 15 -14, 10 -4',
              'C 5 4, -2 8, -11 8',
              // Back of S-curve neck rising to crown
              'C -15 3, -15 -6, -13 -14',
              'C -11 -23, -14 -33, -21 -35',
              'C -23 -35, -24 -34, -25 -34 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Layered wing feather engraving */}
          <path
            d="M 10 12 C 20 8, 28 -2, 32 -15 M 4 17 C 16 14, 25 6, 30 -4 M -2 22 C 10 21, 20 16, 27 9"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Beak division & knob + eye */}
          <path d="M -29 -32 L -31 -27" stroke={detailStroke} strokeWidth={1.6} />
          <circle cx={-25.5} cy={-31.5} r={1.5} fill={detailStroke} />
          {/* Subtle heraldic water ripple beneath swan */}
          <path
            d="M -30 37 Q -20 33 -10 37 T 10 37 T 30 37"
            fill="none"
            stroke={stroke}
            strokeWidth={1.8}
          />
        </g>
      );

    /* 4. NOBLE ANTLERED STAG HEAD (Hertenkop / Caboshed Stag) */
    case 'stag':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Symmetrical royal antlers */}
          <path
            d={[
              // Left antler main beam & tines
              'M -8 -14 C -16 -22, -26 -28, -32 -40',
              'C -34 -34, -30 -27, -25 -24',
              'C -34 -26, -40 -30, -43 -36',
              'C -43 -27, -36 -20, -26 -18',
              'C -33 -16, -39 -17, -43 -21',
              'C -40 -12, -30 -9, -18 -10',
              'C -14 -9, -11 -7, -9 -6 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw * 0.9}
          />
          <path
            d={[
              // Right antler mirror
              'M 8 -14 C 16 -22, 26 -28, 32 -40',
              'C 34 -34, 30 -27, 25 -24',
              'C 34 -26, 40 -30, 43 -36',
              'C 43 -27, 36 -20, 26 -18',
              'C 33 -16, 39 -17, 43 -21',
              'C 40 -12, 30 -9, 18 -10',
              'C 14 -9, 11 -7, 9 -6 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw * 0.9}
          />
          {/* Inner brow tines */}
          <path
            d="M -14 -16 C -15 -26, -11 -35, -15 -42 C -9 -37, -7 -26, -9 -14 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw * 0.85}
          />
          <path
            d="M 14 -16 C 15 -26, 11 -35, 15 -42 C 9 -37, 7 -26, 9 -14 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw * 0.85}
          />
          {/* Alert pointed ears */}
          <path
            d="M -12 -6 C -22 -10, -32 -7, -36 1 C -28 4, -19 4, -13 1 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d="M 12 -6 C 22 -10, 32 -7, 36 1 C 28 4, 19 4, 13 1 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Sculpted heraldic stag head & muzzle */}
          <path
            d={[
              'M 0 -13',
              'C 9 -13, 15 -8, 16 1',
              'C 17 9, 13 18, 10 26',
              'C 9 33, 6 41, 0 42',
              'C -6 41, -9 33, -10 26',
              'C -13 18, -17 9, -16 1',
              'C -15 -8, -9 -13, 0 -13 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved facial structure, eyes, nostrils, ear hollows */}
          <path
            d="M -29 0 Q -22 -2 -16 0 M 29 0 Q 22 -2 16 0"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          <path
            d="M -6 -6 L -4 14 M 6 -6 L 4 14 M -5 33 Q 0 36 5 33"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          <ellipse cx={-8.5} cy={7} rx={2.2} ry={3} fill={detailStroke} />
          <ellipse cx={8.5} cy={7} rx={2.2} ry={3} fill={detailStroke} />
          <circle cx={-3.5} cy={31} r={1.3} fill={detailStroke} />
          <circle cx={3.5} cy={31} r={1.3} fill={detailStroke} />
        </g>
      );

    /* 5. ROOTED HERALDIC OAK TREE (Uitgerukte Eik) */
    case 'oak':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Sturdy trunk & intertwined uprooted heraldic roots */}
          <path
            d={[
              'M -8 6',
              'C -7 16, -9 24, -14 30',
              'C -20 33, -27 33, -32 38',
              'C -24 40, -18 38, -13 35',
              'C -15 40, -18 43, -21 46',
              'C -13 45, -8 41, -4 36',
              'L 0 45 L 4 36',
              'C 8 41, 13 45, 21 46',
              'C 18 43, 15 40, 13 35',
              'C 18 38, 24 40, 32 38',
              'C 27 33, 20 33, 14 30',
              'C 9 24, 7 16, 8 6 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Rich symmetrical 7-lobed heraldic oak canopy */}
          <path
            d={[
              'M -12 12',
              'C -24 14, -36 8, -36 -3',
              'C -42 -11, -38 -24, -27 -27',
              'C -26 -38, -14 -44, -4 -40',
              'C 0 -46, 0 -46, 4 -40',
              'C 14 -44, 26 -38, 27 -27',
              'C 38 -24, 42 -11, 36 -3',
              'C 36 8, 24 14, 12 12',
              'C 6 15, -6 15, -12 12 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Interior foliage cluster engraving & bark lines */}
          <path
            d="M -22 -14 C -16 -22, -6 -22, -2 -14 M 2 -14 C 6 -22, 16 -22, 22 -14 M -14 0 C -6 -6, 6 -6, 14 0 M -2 15 L -3 30 M 2 15 L 3 30"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Three sculpted heraldic acorns in canopy */}
          {[
            { cx: -19, cy: -3 },
            { cx: 0, cy: -26 },
            { cx: 19, cy: -3 },
          ].map((a, idx) => (
            <g key={idx} transform={`translate(${a.cx}, ${a.cy})`}>
              <ellipse cx={0} cy={3} rx={3.5} ry={4.6} fill={fill} stroke={detailStroke} strokeWidth={1.3} />
              <path
                d="M -4.2 0 C -4 -4, 4 -4, 4.2 0 Z"
                fill={detailStroke}
                stroke={detailStroke}
                strokeWidth={0.8}
              />
            </g>
          ))}
        </g>
      );

    /* 6. HERALDIC WHEAT SHEAF (Korenschoof / Garb) */
    case 'wheat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Flaring lower stalks base */}
          <path
            d="M -10 10 L -25 40 C -14 44, 14 44, 25 40 L 10 10 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Seven fanning sculpted wheat ears rising from cinched waist */}
          {[
            { rot: -34, len: 34 },
            { rot: -22, len: 38 },
            { rot: -11, len: 42 },
            { rot: 0, len: 45 },
            { rot: 11, len: 42 },
            { rot: 22, len: 38 },
            { rot: 34, len: 34 },
          ].map((ear, i) => (
            <g key={i} transform={`translate(0, 8) rotate(${ear.rot})`}>
              <path
                d={`M -3.2 0 C -5 -12, -5.5 ${-ear.len * 0.65}, 0 ${-ear.len} C 5.5 ${-ear.len * 0.65}, 5 -12, 3.2 0 Z`}
                fill={fill}
                stroke={stroke}
                strokeWidth={1.65}
              />
              {/* Engraved wheat grain chevrons */}
              <path
                d={`M 0 -8 L 0 ${-ear.len + 4} M -2.8 -14 L 0 -18 L 2.8 -14 M -3 -22 L 0 -26 L 3 -22 M -2.5 -30 L 0 -34 L 2.5 -30`}
                fill="none"
                stroke={detailStroke}
                strokeWidth={1.0}
              />
            </g>
          ))}
          {/* Stalk engraving lines in base */}
          <path
            d="M -7 14 L -15 40 M -2 14 L -5 41 M 2 14 L 5 41 M 7 14 L 15 40"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Tied heraldic waist ribbon band */}
          <rect
            x={-13}
            y={5}
            width={26}
            height={8.5}
            rx={3}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1={-11} y1={9.2} x2={11} y2={9.2} stroke={detailStroke} strokeWidth={1.1} />
        </g>
      );

    /* 7. HERALDIC 5-PETAL ROSE (Heraldische / Gelderse Roos) */
    case 'rose': {
      const angles = [0, 72, 144, 216, 288];
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* 5 barbed pointed sepals peeking between petals */}
          {angles.map((a) => (
            <g key={`sep-${a}`} transform={`rotate(${a + 36})`}>
              <path
                d="M -6 -22 L 0 -44 L 6 -22 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw * 0.9}
              />
              <line x1={0} y1={-24} x2={0} y2={-38} stroke={detailStroke} strokeWidth={1.0} />
            </g>
          ))}
          {/* 5 broad scalloped outer heraldic petals */}
          {angles.map((a) => (
            <g key={`pet-${a}`} transform={`rotate(${a})`}>
              <path
                d="M 0 -8 C -14 -12, -24 -26, -15 -37 C -9 -43, -3 -39, 0 -34 C 3 -39, 9 -43, 15 -37 C 24 -26, 14 -12, 0 -8 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw}
              />
              <path
                d="M -7 -28 Q 0 -22 7 -28"
                fill="none"
                stroke={detailStroke}
                strokeWidth={dw * 0.9}
              />
            </g>
          ))}
          {/* 5 inner rosette petals */}
          {angles.map((a) => (
            <g key={`in-${a}`} transform={`rotate(${a + 36})`}>
              <path
                d="M 0 -4 C -7 -8, -11 -16, -5 -21 C -2 -23, 0 -20, 0 -18 C 0 -20, 2 -23, 5 -21 C 11 -16, 7 -8, 0 -4 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={1.45}
              />
            </g>
          ))}
          {/* Classic seeded heraldic center (geknopt) */}
          <circle cx={0} cy={0} r={9.5} fill={fill} stroke={stroke} strokeWidth={sw} />
          <circle cx={0} cy={0} r={2.2} fill={detailStroke} />
          {angles.map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <circle
                key={`seed-${a}`}
                cx={Math.cos(rad) * 5.2}
                cy={Math.sin(rad) * 5.2}
                r={1.4}
                fill={detailStroke}
              />
            );
          })}
        </g>
      );
    }

    /* 7b. HERALDIC PEONY (Pioen — lush layered rosette, geknopt van goud) */
    case 'peony': {
      const outerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
      const midAngles = [22, 76, 132, 186, 240, 296];
      const isGoldPeony = tincture === 'goud';

      const stamenBaseFill =
        renderMode === 'seal-gold'
          ? '#7B5712'
          : renderMode === 'seal-ink'
            ? detailStroke
            : isGoldPeony
              ? '#A67C14'
              : '#C9971E';
      const stamenTipFill =
        renderMode === 'seal-gold'
          ? '#FFF0BC'
          : renderMode === 'seal-ink'
            ? highlight
            : isGoldPeony
              ? '#FAF0BE'
              : '#F0D066';
      const stamenInk =
        renderMode === 'seal-gold' ? '#3B2806' : stroke;

      const stamens = [
        { x: -10, y: -3, h: 9 },
        { x: -7.5, y: -6, h: 11 },
        { x: -4.5, y: -8, h: 12 },
        { x: -1.5, y: -8.5, h: 12 },
        { x: 1.5, y: -8.5, h: 12 },
        { x: 4.5, y: -8, h: 12 },
        { x: 7.5, y: -6, h: 11 },
        { x: 10, y: -3, h: 9 },
        { x: -5.5, y: -2, h: 7 },
        { x: 0, y: -3, h: 8 },
        { x: 5.5, y: -2, h: 7 },
      ];

      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Outer ring: 8 lush ruffled peony petals */}
          {outerAngles.map((a) => (
            <g key={`peony-out-${a}`} transform={`rotate(${a})`}>
              <path
                d="M 0 -8 C -15 -12, -23 -25, -16 -36 C -11 -42, -5 -41, -1 -37 C 1 -43, 8 -43, 14 -37 C 22 -27, 16 -12, 0 -8 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={1.75}
              />
              {/* Subtle engraved petal fold veins */}
              <path
                d="M -6 -22 C -7 -28, -5 -33, -2 -35 M 5 -22 C 7 -28, 6 -33, 3 -35"
                fill="none"
                stroke={detailStroke}
                strokeWidth={0.95}
                strokeOpacity={0.48}
              />
            </g>
          ))}

          {/* Middle cupped layer: 6 broad overlapping scalloped petals */}
          {midAngles.map((a) => (
            <g key={`peony-mid-${a}`} transform={`rotate(${a})`}>
              <path
                d="M 0 -5 C -12 -9, -18 -20, -11 -29 C -6 -33, -1 -31, 0 -28 C 2 -32, 8 -33, 12 -28 C 18 -19, 12 -9, 0 -5 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={1.5}
              />
              <path
                d="M -5 -19 Q 0 -14 5 -19"
                fill="none"
                stroke={detailStroke}
                strokeWidth={0.9}
                strokeOpacity={0.42}
              />
            </g>
          ))}

          {/* Upper cupped chalice petals behind the golden stamen cluster */}
          <path
            d="M -18 -2 C -21 -15, -10 -24, 0 -22 C 10 -24, 21 -15, 18 -2 C 14 -9, 7 -13, 0 -13 C -7 -13, -14 -9, -18 -2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.45}
          />
          <path
            d="M -13 -8 C -8 -16, 8 -16, 13 -8"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.9}
            strokeOpacity={0.45}
          />

          {/* Golden Stamen Center (geknopt van goud) */}
          <ellipse
            cx={0}
            cy={-1}
            rx={13.5}
            ry={10.5}
            fill={stamenBaseFill}
            stroke={stamenInk}
            strokeWidth={1.3}
          />
          {stamens.map((s, idx) => (
            <g key={`stamen-${idx}`}>
              <line
                x1={s.x * 0.55}
                y1={5}
                x2={s.x}
                y2={s.y}
                stroke={stamenInk}
                strokeWidth={0.95}
              />
              <ellipse
                cx={s.x}
                cy={s.y}
                rx={1.85}
                ry={2.4}
                fill={stamenTipFill}
                stroke={stamenInk}
                strokeWidth={0.8}
              />
            </g>
          ))}

          {/* Front lower embracing cupped petals (signature lush peony silhouette) */}
          <path
            d="M -18 2 C -20 13, -11 21, -2 18 C -4 11, -9 5, -18 2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.45}
          />
          <path
            d="M 18 2 C 20 13, 11 21, 2 18 C 4 11, 9 5, 18 2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.45}
          />
          <path
            d="M -12 7 C -10 19, 10 19, 12 7 C 6 11, -6 11, -12 7 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.55}
          />
          <path
            d="M -5 12 Q 0 15 5 12"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.9}
            strokeOpacity={0.5}
          />
        </g>
      );
    }

    /* 8. CLASSIC FLEUR-DE-LIS (Franse Lelie) */
    case 'fleur-de-lis':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Lower tri-lobed base */}
          <path
            d={[
              'M -12 12',
              'C -14 23, -21 30, -29 28',
              'C -23 36, -12 34, -8 24',
              'C -7 33, -4 41, 0 46',
              'C 4 41, 7 33, 8 24',
              'C 12 34, 23 36, 29 28',
              'C 21 30, 14 23, 12 12 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Left recurved side petal */}
          <path
            d="M -7 12 C -12 -4, -18 -20, -31 -22 C -40 -23, -43 -11, -37 -4 C -33 0, -28 -2, -29 -7 C -31 -11, -26 -14, -22 -10 C -17 -4, -15 4, -14 12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Right recurved side petal */}
          <path
            d="M 7 12 C 12 -4, 18 -20, 31 -22 C 40 -23, 43 -11, 37 -4 C 33 0, 28 -2, 29 -7 C 31 -11, 26 -14, 22 -10 C 17 -4, 15 4, 14 12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Tall pointed central petal */}
          <path
            d="M 0 -46 C -11 -32, -14 -14, -8 12 L 8 12 C 14 -14, 11 -32, 0 -46 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Central ridge engraving */}
          <line x1={0} y1={-39} x2={0} y2={10} stroke={detailStroke} strokeWidth={dw} />
          <line x1={0} y1={21} x2={0} y2={40} stroke={detailStroke} strokeWidth={dw} />
          {/* Molded horizontal tying band */}
          <rect
            x={-20}
            y={9}
            width={40}
            height={9}
            rx={2.5}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1={-17} y1={13.5} x2={17} y2={13.5} stroke={detailStroke} strokeWidth={1.1} />
        </g>
      );

    /* 9. HERALDIC TRIPLE MOUNT (Drieberg — crisp pointed Flemish triangular peaks for icons/small placements) */
    case 'triple-mount':
      return (
        <g strokeLinejoin="miter" strokeLinecap="round">
          {/* Left flanking triangular peak */}
          <polygon
            points="-44,34 -24,-10 -4,34"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <polygon
            points="-24,-10 -4,34 -24,34"
            fill={detailStroke}
            fillOpacity={0.1}
          />
          {/* Right flanking triangular peak */}
          <polygon
            points="4,34 24,-10 44,34"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <polygon
            points="24,-10 44,34 24,34"
            fill={detailStroke}
            fillOpacity={0.1}
          />
          {/* Tall central pointed peak overlapping cleanly in foreground */}
          <polygon
            points="-22,34 0,-38 22,34"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Subtle sinister facet shading on center peak */}
          <polygon
            points="0,-38 22,34 0,34"
            fill={detailStroke}
            fillOpacity={0.11}
          />
          {/* Crisp horizontal base edge */}
          <line
            x1={-44}
            y1={34}
            x2={44}
            y2={34}
            stroke={stroke}
            strokeWidth={sw}
          />
        </g>
      );

    /* 10. HANSEATIC SAILING SHIP (Kogge / Zeilschip) */
    case 'ship':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Rigging shrouds */}
          <path
            d="M 0 -36 L -28 16 M 0 -36 L 28 16"
            fill="none"
            stroke={stroke}
            strokeWidth={1.4}
          />
          {/* Mast & crow's nest */}
          <rect x={-2.5} y={-41} width={5} height={60} fill={fill} stroke={stroke} strokeWidth={1.6} />
          <path d="M -8 -29 L 8 -29 L 6 -23 L -6 -23 Z" fill={fill} stroke={stroke} strokeWidth={1.6} />
          {/* Fluttering swallowtail pennant at masthead */}
          <path
            d="M 2 -41 C 12 -43, 20 -38, 28 -41 L 23 -36.5 L 28 -32 C 19 -35, 11 -31, 2 -33 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.6}
          />
          {/* Billowing square sail with yardarm */}
          <line x1={-28} y1={-20} x2={28} y2={-20} stroke={stroke} strokeWidth={2.6} />
          <path
            d="M -25 -19 C -32 -6, -32 5, -24 14 C -8 10, 8 10, 24 14 C 31 5, 31 -6, 25 -19 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Sail canvas seams */}
          <path
            d="M -12 -18 C -15 -6, -15 4, -11 11 M 0 -18 L 0 10 M 12 -18 C 15 -6, 15 4, 11 11"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />
          {/* Clinker-built hull with raised forecastle & sterncastle */}
          <path
            d={[
              'M -39 10 L -31 10 L -31 16 L -22 16 L -22 20',
              'L 22 20 L 22 16 L 31 16 L 31 10 L 39 10',
              'C 37 25, 29 35, 18 37',
              'L -18 37',
              'C -29 35, -37 25, -39 10 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Hull plank strakes & portholes */}
          <path
            d="M -33 25 Q 0 29 33 25 M -28 31 Q 0 34 28 31"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Heraldic wave beneath keel */}
          <path
            d="M -38 41 Q -28 36 -19 41 T 0 41 T 19 41 T 38 41"
            fill="none"
            stroke={stroke}
            strokeWidth={2.0}
          />
        </g>
      );

    /* 11. HERALDIC ANCHOR (Anker) */
    case 'anchor':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Top shackle ring */}
          <circle
            cx={0}
            cy={-35}
            r={7.5}
            fill="none"
            stroke={stroke}
            strokeWidth={4.8}
          />
          <circle
            cx={0}
            cy={-35}
            r={7.5}
            fill="none"
            stroke={fill}
            strokeWidth={2.4}
          />
          {/* Transverse stock (crossbar) */}
          <path
            d="M -26 -24 L 26 -24 L 24 -17 L -24 -17 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1={-16} y1={-24} x2={-16} y2={-17} stroke={detailStroke} strokeWidth={dw} />
          <line x1={16} y1={-24} x2={16} y2={-17} stroke={detailStroke} strokeWidth={dw} />
          {/* Central shank + curved arms + barbed flukes */}
          <path
            d={[
              'M -4 -27 L 4 -27 L 5 29',
              // Right curved arm to barbed fluke
              'C 16 29, 24 22, 28 11',
              'L 21 10 L 34 -3 L 38 15 L 32 13',
              'C 28 29, 17 39, 3 41',
              'L 0 45 L -3 41',
              // Left curved arm to barbed fluke
              'C -17 39, -28 29, -32 13',
              'L -38 15 L -34 -3 L -21 10 L -28 11',
              'C -24 22, -16 29, -5 29 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved center spine & fluke ribs */}
          <line x1={0} y1={-14} x2={0} y2={37} stroke={detailStroke} strokeWidth={dw} />
          <line x1={-33} y1={0} x2={-29} y2={11} stroke={detailStroke} strokeWidth={dw} />
          <line x1={33} y1={0} x2={29} y2={11} stroke={detailStroke} strokeWidth={dw} />
        </g>
      );

    /* 12. CRENELLATED STONE TOWER (Burchttoren) */
    case 'tower':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Embattled stone tower body with stepped plinth & 3 merlons */}
          <path
            d={[
              // Top 3 merlons & 2 embrasures
              'M -27 -41 L -15 -41 L -15 -31 L -6 -31 L -6 -41',
              'L 6 -41 L 6 -31 L 15 -31 L 15 -41 L 27 -41',
              // Overhanging corbel parapet
              'L 27 -20 L 21 -15',
              // Slightly battered tower walls to stepped plinth
              'L 25 35 L 30 35 L 30 42 L -30 42 L -30 35 L -25 35',
              'L -21 -15 L -27 -20 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Horizontal parapet moldings & ashlar stone courses */}
          <path
            d={[
              'M -27 -20 L 27 -20',
              'M -21 -15 L 21 -15',
              'M -22 -2 L 22 -2',
              'M -23 11 L 23 11',
              'M -24 24 L 24 24',
              // Vertical masonry joints
              'M -9 -15 L -9 -2 M 9 -15 L 9 -2',
              'M 0 -2 L 0 11 M -14 11 L -14 24 M 14 11 L 14 24',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
            strokeOpacity={0.75}
          />
          {/* Twin arrow-slit windows */}
          <path
            d="M -11 -11 L -11 -4 M 11 -11 L 11 -4"
            stroke={detailStroke}
            strokeWidth={2.6}
          />
          {/* Arched gate with iron portcullis */}
          <path
            d="M -10 42 L -10 24 C -10 15, 10 15, 10 24 L 10 42 Z"
            fill={detailStroke}
            stroke={stroke}
            strokeWidth={1.6}
          />
          <path
            d="M -4 18 L -4 41 M 4 18 L 4 41 M -9 27 L 9 27 M -9 34 L 9 34"
            stroke={fill}
            strokeWidth={1.1}
            strokeOpacity={0.7}
          />
        </g>
      );

    /* 13. THREE-ARCH STONE BRIDGE (Stenen Brug) */
    case 'bridge':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* 3-arch masonry bridge silhouette */}
          <path
            d={[
              // Crenellated/coped parapet top
              'M -44 -16 L -34 -16 L -34 -11 L -22 -11 L -22 -16 L -8 -16 L -8 -11',
              'L 8 -11 L 8 -16 L 22 -16 L 22 -11 L 34 -11 L 34 -16 L 44 -16',
              'L 44 26 L 37 26',
              // Right arch
              'L 37 14 C 37 3, 21 3, 21 14 L 21 26',
              'L 13 26',
              // Tall center arch
              'L 13 11 C 13 -3, -13 -3, -13 11 L -13 26',
              'L -21 26',
              // Left arch
              'L -21 14 C -21 3, -37 3, -37 14 L -37 26',
              'L -44 26 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Roadway cornice & ashlar masonry lines */}
          <path
            d={[
              'M -44 -5 L 44 -5',
              'M -44 1 L 44 1',
              'M -17 1 L -17 25 M 17 1 L 17 25',
              'M -29 -5 L -29 1 M 0 -5 L 0 1 M 29 -5 L 29 1',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Heraldic river waves below the arches */}
          <path
            d="M -42 32 Q -31 27 -21 32 T 0 32 T 21 32 T 42 32"
            fill="none"
            stroke={stroke}
            strokeWidth={2.0}
          />
          <path
            d="M -36 39 Q -27 35 -18 39 T 0 39 T 18 39 T 36 39"
            fill="none"
            stroke={stroke}
            strokeWidth={1.5}
            strokeOpacity={0.75}
          />
        </g>
      );

    /* 14. DUTCH / FLEMISH WINDMILL (Windmolen) */
    case 'windmill':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Tapered octagonal mill tower & conical cap */}
          <path
            d={[
              'M 0 -36',
              'C -9 -32, -13 -24, -14 -16',
              'L -21 38 L -25 38 L -25 43 L 25 43 L 25 38 L 21 38',
              'L 14 -16',
              'C 13 -24, 9 -32, 0 -36 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Mill gallery (stelling) & cap cornice */}
          <rect x={-23} y={13} width={46} height={4.5} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.6} />
          <line x1={-14} y1={-16} x2={14} y2={-16} stroke={detailStroke} strokeWidth={dw} />
          {/* Arched door & window */}
          <path d="M -5 43 L -5 30 C -5 25, 5 25, 5 30 L 5 43 Z" fill={detailStroke} />
          <rect x={-3} y={-2} width={6} height={8} rx={1} fill={detailStroke} />
          {/* Four diagonal wooden lattice sails (wieken) */}
          {[45, 135, 225, 315].map((angle) => (
            <g key={angle} transform={`translate(0, -14) rotate(${angle})`}>
              {/* Main wooden stock spar */}
              <rect x={-2.2} y={-36} width={4.4} height={36} fill={fill} stroke={stroke} strokeWidth={1.5} />
              {/* Sail lattice frame */}
              <rect
                x={2.2}
                y={-35}
                width={9.5}
                height={27}
                fill={fill}
                fillOpacity={0.85}
                stroke={stroke}
                strokeWidth={1.4}
              />
              {/* Lattice crossbars */}
              <path
                d="M 2.2 -29 L 11.7 -29 M 2.2 -23 L 11.7 -23 M 2.2 -17 L 11.7 -17 M 2.2 -11 L 11.7 -11 M 7 -35 L 7 -8"
                stroke={detailStroke}
                strokeWidth={0.9}
              />
            </g>
          ))}
          {/* Center hub */}
          <circle cx={0} cy={-14} r={4.2} fill={fill} stroke={stroke} strokeWidth={1.8} />
          <circle cx={0} cy={-14} r={1.6} fill={detailStroke} />
        </g>
      );

    /* 15. ORNATE HERALDIC KEY (Sleutel) */
    case 'key':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Ornate trefoil gothic bow at bottom + turned shaft + notched ward bit at top */}
          <path
            d={[
              // Shaft top finial
              'M -4 -43 L 4 -43 L 4 -38',
              // Intricate heraldic ward bit extending right
              'L 23 -38 L 23 -29 L 15 -29 L 15 -33 L 11 -33 L 11 -24 L 22 -24 L 22 -15 L 4 -15',
              // Vertical shaft down to gothic bow
              'L 4 14',
              // Right lobe of trefoil bow
              'C 16 14, 24 22, 21 32',
              'C 19 39, 11 41, 6 38',
              // Bottom lobe of trefoil bow
              'C 5 43, 3 45, 0 45',
              'C -3 45, -5 43, -6 38',
              // Left lobe of trefoil bow
              'C -11 41, -19 39, -21 32',
              'C -24 22, -16 14, -4 14 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Pierced gothic quatrefoil opening inside bow */}
          <path
            d="M 0 20 C 8 20, 14 25, 12 31 C 10 35, 5 35, 0 33 C -5 35, -10 35, -12 31 C -14 25, -8 20, 0 20 Z"
            fill={detailStroke}
            fillOpacity={0.28}
            stroke={stroke}
            strokeWidth={1.6}
          />
          {/* Decorative collar rings on shaft */}
          <rect x={-7.5} y={-11} width={15} height={4.5} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.5} />
          <rect x={-7.5} y={6} width={15} height={4.5} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.5} />
          <line x1={0} y1={-39} x2={0} y2={13} stroke={detailStroke} strokeWidth={dw} />
        </g>
      );

    /* 16. FACETED 8-POINTED HERALDIC STAR (Achtpuntige Ster — crisp Flemish faceted compass star) */
    case 'star-8': {
      const cardinalR = 46;
      const diagR = 37;
      const innerR = 11.5;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 16; i++) {
        const angle = (i * Math.PI) / 8 - Math.PI / 2;
        const isTip = i % 2 === 0;
        const isCardinal = i % 4 === 0;
        const r = isTip ? (isCardinal ? cardinalR : diagR) : innerR;
        pts.push([Math.cos(angle) * r, Math.sin(angle) * r]);
      }
      const polyPoints = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

      return (
        <g strokeLinejoin="miter">
          {/* Base faceted star silhouette */}
          <polygon points={polyPoints} fill={fill} stroke={stroke} strokeWidth={1.75} />

          {/* Alternating bright/shaded half-ray facets (signature Flemish compass-star gleam) */}
          {Array.from({ length: 8 }).map((_, i) => {
            const tip = pts[i * 2];
            const rightValley = pts[(i * 2 + 1) % 16];
            const leftValley = pts[(i * 2 + 15) % 16];
            return (
              <g key={`facet-${i}`}>
                {/* Bright dexter facet */}
                <polygon
                  points={`0,0 ${leftValley[0].toFixed(1)},${leftValley[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)}`}
                  fill={highlight}
                  fillOpacity={renderMode === 'seal-ink' ? 0 : 0.22}
                />
                {/* Shaded sinister facet */}
                <polygon
                  points={`0,0 ${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${rightValley[0].toFixed(1)},${rightValley[1].toFixed(1)}`}
                  fill={detailStroke}
                  fillOpacity={facetOpacity}
                />
              </g>
            );
          })}

          {/* Crisp central ridge spines to every tip and valley */}
          {Array.from({ length: 16 }).map((_, i) => {
            const pt = pts[i];
            const isTip = i % 2 === 0;
            return (
              <line
                key={`spine-${i}`}
                x1={0}
                y1={0}
                x2={pt[0]}
                y2={pt[1]}
                stroke={stroke}
                strokeWidth={isTip ? 0.95 : 0.75}
                strokeOpacity={isTip ? 0.72 : 0.48}
              />
            );
          })}

          {/* Crisp outer contour on top so miters stay razor-sharp */}
          <polygon points={polyPoints} fill="none" stroke={stroke} strokeWidth={1.75} />
        </g>
      );
    }

    /* 17. HERALDIC CROWN (Bladerkroon / Gravenkroon) */
    case 'crown':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Rising 5 fleurons & curved jeweled circlet */}
          <path
            d={[
              'M -35 20',
              'L -41 -14 L -26 -2 L -21 -22 L -11 -4',
              'L 0 -29 L 11 -4 L 21 -22 L 26 -2 L 41 -14',
              'L 35 20',
              'C 16 28, -16 28, -35 20 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Pearl tips atop the 5 points */}
          {[
            { cx: -41, cy: -17, r: 3.6 },
            { cx: -21, cy: -25, r: 3.8 },
            { cx: 0, cy: -33, r: 4.5 },
            { cx: 21, cy: -25, r: 3.8 },
            { cx: 41, cy: -17, r: 3.6 },
          ].map((p, idx) => (
            <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} fill={fill} stroke={stroke} strokeWidth={1.6} />
          ))}
          {/* Curved circlet double rim */}
          <path
            d="M -35 9 C -15 16, 15 16, 35 9 M -35 20 C -15 27, 15 27, 35 20"
            fill="none"
            stroke={stroke}
            strokeWidth={1.8}
          />
          {/* Engraved circlet jewels (diamonds & cabochons) */}
          <polygon points="0,12 5,17 0,22 -5,17" fill={detailStroke} fillOpacity={0.45} stroke={detailStroke} strokeWidth={1.1} />
          <ellipse cx={-16} cy={16} rx={3.8} ry={2.8} fill={detailStroke} fillOpacity={0.45} stroke={detailStroke} strokeWidth={1.1} />
          <ellipse cx={16} cy={16} rx={3.8} ry={2.8} fill={detailStroke} fillOpacity={0.45} stroke={detailStroke} strokeWidth={1.1} />
          <circle cx={-28} cy={13.5} r={2} fill={detailStroke} />
          <circle cx={28} cy={13.5} r={2} fill={detailStroke} />
        </g>
      );

    /* 18. OPEN CHRONICLE BOOK (Open Boek) */
    case 'book':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Bookmark ribbon tail hanging below spine */}
          <path
            d="M -4 25 L -4 41 L 0 36 L 4 41 L 4 25 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.6}
          />
          {/* Bound leather cover boards peeking beneath pages */}
          <path
            d="M -43 -18 L -43 26 C -26 24, -10 26, 0 32 C 10 26, 26 24, 43 26 L 43 -18 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Open curved left parchment page */}
          <path
            d="M 0 -22 C -10 -30, -26 -30, -38 -24 L -38 20 C -25 16, -10 18, 0 26 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Open curved right parchment page */}
          <path
            d="M 0 -22 C 10 -30, 26 -30, 38 -24 L 38 20 C 25 16, 10 18, 0 26 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved manuscript ruled lines & illuminated drop cap */}
          <rect
            x={-32}
            y={-18}
            width={9}
            height={10}
            rx={1}
            fill={detailStroke}
            fillOpacity={0.28}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <path
            d={[
              // Left page text lines
              'M -20 -16 C -14 -17, -9 -16, -5 -13',
              'M -20 -10 C -14 -11, -9 -10, -5 -7',
              'M -32 -2 C -21 -4, -12 -3, -5 0',
              'M -32 4 C -21 2, -12 3, -5 6',
              'M -32 10 C -21 8, -12 9, -5 12',
              // Right page text lines
              'M 5 -13 C 12 -17, 22 -18, 32 -15',
              'M 5 -7 C 12 -11, 22 -12, 32 -9',
              'M 5 0 C 12 -3, 22 -4, 32 -1',
              'M 5 6 C 12 3, 22 2, 32 5',
              'M 5 12 C 12 9, 22 8, 32 11',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Page-edge thickness lines */}
          <path
            d="M -41 23 C -26 20, -10 22, 0 29 C 10 22, 26 20, 41 23"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.1}
          />
        </g>
      );
  }
}

export interface BaseAnchoredTripleMountProps {
  tincture: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
  shieldShape: ShieldShape;
  hasChiefAbove?: boolean;
}

/**
 * Dramatic Flemish base-anchored Drieberg (triple mount):
 * Three sharp, crisp triangular peaks rising cleanly from the lower shield contour
 * (designed to be rendered inside the shield clipPath).
 */
export function BaseAnchoredTripleMount({
  tincture,
  renderMode,
  idPrefix,
  shieldShape,
  hasChiefAbove = false,
}: BaseAnchoredTripleMountProps) {
  const surface = resolveSurface(tincture, renderMode, 'charge', idPrefix);
  const isLozenge = shieldShape === 'lozenge';
  const strokeW = renderMode === 'seal-ink' ? 2.1 : 1.95;
  const shadowOpacity = renderMode === 'seal-ink' ? 0.12 : renderMode === 'seal-gold' ? 0.2 : 0.085;
  const sheenOpacity = renderMode === 'seal-ink' ? 0 : 0.22;

  // Peak geometry calibrated to SHIELD_BOX (left=125, right=375, top=200, bottom=476, cx=250)
  let centerApexY: number;
  let centerLeftX: number;
  let centerRightX: number;
  let sideApexY: number;
  let leftApexX: number;
  let rightApexX: number;
  let leftOuterFootX: number;
  let rightOuterFootX: number;
  let baseY: number;

  if (isLozenge) {
    baseY = 486;
    if (hasChiefAbove) {
      centerApexY = 326;
      centerLeftX = 196;
      centerRightX = 304;
      sideApexY = 368;
      leftApexX = 196;
      rightApexX = 304;
      leftOuterFootX = 146;
      rightOuterFootX = 354;
    } else {
      centerApexY = 276;
      centerLeftX = 188;
      centerRightX = 312;
      sideApexY = 336;
      leftApexX = 192;
      rightApexX = 308;
      leftOuterFootX = 140;
      rightOuterFootX = 360;
    }
  } else {
    baseY = 488;
    if (hasChiefAbove) {
      // Classic Eggermont proportions below the ~31% chief line (y = 286)
      centerApexY = 304;
      centerLeftX = 176;
      centerRightX = 324;
      sideApexY = 360;
      leftApexX = 170;
      rightApexX = 330;
      leftOuterFootX = 114;
      rightOuterFootX = 386;
    } else {
      // Sole majestic triple mount filling the shield
      centerApexY = 252;
      centerLeftX = 166;
      centerRightX = 334;
      sideApexY = 324;
      leftApexX = 166;
      rightApexX = 334;
      leftOuterFootX = 110;
      rightOuterFootX = 390;
    }
  }

  const leftInnerFootX = 228;
  const rightInnerFootX = 272;

  return (
    <g strokeLinejoin="miter" strokeLinecap="round">
      {/* Left flanking peak */}
      <polygon
        points={`${leftOuterFootX},${baseY} ${leftApexX},${sideApexY} ${leftInnerFootX},${baseY}`}
        fill={surface.fill}
        stroke={surface.stroke}
        strokeWidth={strokeW}
      />
      {/* Left peak subtle two-tone facet shading */}
      <polygon
        points={`${leftApexX},${sideApexY} ${leftInnerFootX},${baseY} ${leftApexX},${baseY}`}
        fill={surface.detailStroke}
        fillOpacity={shadowOpacity}
      />

      {/* Right flanking peak */}
      <polygon
        points={`${rightInnerFootX},${baseY} ${rightApexX},${sideApexY} ${rightOuterFootX},${baseY}`}
        fill={surface.fill}
        stroke={surface.stroke}
        strokeWidth={strokeW}
      />
      {/* Right peak subtle two-tone facet shading */}
      <polygon
        points={`${rightApexX},${sideApexY} ${rightOuterFootX},${baseY} ${rightApexX},${baseY}`}
        fill={surface.detailStroke}
        fillOpacity={shadowOpacity}
      />

      {/* Tall central peak rising cleanly in foreground */}
      <polygon
        points={`${centerLeftX},${baseY} 250,${centerApexY} ${centerRightX},${baseY}`}
        fill={surface.fill}
        stroke={surface.stroke}
        strokeWidth={strokeW}
      />
      {/* Subtle dexter silver highlight & sinister facet shading on central peak */}
      <polygon
        points={`${centerLeftX},${baseY} 250,${centerApexY} 250,${baseY}`}
        fill={surface.highlight}
        fillOpacity={sheenOpacity}
      />
      <polygon
        points={`250,${centerApexY} ${centerRightX},${baseY} 250,${baseY}`}
        fill={surface.detailStroke}
        fillOpacity={shadowOpacity}
      />

      {/* Crisp foreground central peak ridge outline */}
      <polyline
        points={`${centerLeftX},${baseY} 250,${centerApexY} ${centerRightX},${baseY}`}
        fill="none"
        stroke={surface.stroke}
        strokeWidth={strokeW}
      />
    </g>
  );
}
