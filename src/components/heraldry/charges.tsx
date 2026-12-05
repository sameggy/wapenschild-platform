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
  accentFill?: string;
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
  accentFill,
}: ChargeRenderProps) {
  const sw = 1.85;
  const dw = 1.05;
  const facetOpacity = renderMode === 'seal-ink' ? 0.28 : renderMode === 'seal-gold' ? 0.3 : 0.24;

  // Classical Flemish heraldic accent (getongd & genageld: gules by default, azure on gules charge)
  const resolvedAccent =
    accentFill ??
    (renderMode === 'seal-ink'
      ? detailStroke
      : renderMode === 'seal-gold'
        ? '#7B5712'
        : tincture === 'keel'
          ? '#264B96'
          : '#A6262C');

  const isInkMode = renderMode === 'seal-ink';

  switch (charge) {
    /* 1. RAMPANT HERALDIC LION (Klimmende Vlaamse Leeuw, facing dexter/left) */
    case 'lion':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Iconic tall S-curved tufted heraldic tail rising behind the back */}
          <path
            d={[
              'M 9 14',
              'C 22 14, 30 6, 30 -5',
              'C 30 -11, 26 -15, 23 -20',
              // Mid-tail outward flame tuft
              'C 27 -20, 32 -17, 34 -11',
              'C 37 -17, 34 -24, 26 -26',
              // Upper S-curve sweeping into full twin-flame crown tuft
              'C 25 -32, 29 -39, 37 -43',
              'C 33 -47, 26 -46, 21 -41',
              'C 25 -42, 27 -39, 25 -35',
              'C 19 -39, 14 -34, 15 -28',
              'C 18 -31, 21 -30, 21 -27',
              'C 18 -19, 21 -12, 24 -5',
              'C 25 3, 19 9, 9 9 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved tail shaft & tuft flow lines */}
          <path
            d="M 14 11 C 23 9, 27 2, 26 -5 C 24 -13, 21 -20, 23 -29 C 25 -35, 29 -40, 33 -42"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.85}
            strokeOpacity={0.75}
          />

          {/* Sharp curved heraldic claws (genageld) positioned behind paw tips */}
          <g fill={resolvedAccent} stroke={stroke} strokeWidth={0.95}>
            {/* Upper high-raised forepaw claws */}
            <path d="M -36 -33 C -40 -37, -44 -36, -45 -33 C -42 -33, -39 -31, -36 -30 Z" />
            <path d="M -39 -28 C -43 -30, -47 -28, -47 -25 C -44 -26, -41 -25, -38 -25 Z" />
            <path d="M -38 -23 C -42 -23, -45 -21, -44 -18 C -42 -19, -40 -20, -37 -20 Z" />
            <path d="M -34 -19 C -37 -18, -39 -15, -37 -13 C -36 -15, -34 -16, -32 -17 Z" />
            {/* Lower forward-thrusting forepaw claws */}
            <path d="M -35 -6 C -39 -9, -43 -8, -44 -5 C -41 -5, -38 -4, -35 -3 Z" />
            <path d="M -37 -1 C -41 -2, -44 0, -44 3 C -42 2, -39 2, -36 2 Z" />
            <path d="M -35 4 C -38 4, -41 6, -40 9 C -38 7, -36 6, -33 6 Z" />
            {/* Raised stepping hind paw claws */}
            <path d="M -31 16 C -35 14, -39 15, -40 18 C -37 17, -34 18, -31 19 Z" />
            <path d="M -33 21 C -37 20, -40 22, -39 25 C -37 24, -34 23, -31 23 Z" />
            <path d="M -29 25 C -33 26, -35 28, -33 31 C -31 29, -29 27, -27 26 Z" />
            {/* Planted supporting hind foot claws */}
            <path d="M -10 42 C -14 41, -17 43, -17 46 C -14 45, -11 45, -8 45 Z" />
            <path d="M -4 44 C -7 45, -9 47, -7 48 C -5 47, -3 46, -1 46 Z" />
            <path d="M 2 44 C 0 46, -1 48, 1 48 C 3 47, 4 46, 5 45 Z" />
          </g>

          {/* Curling roaring heraldic tongue (getongd) */}
          <path
            d="M -20 -33 C -25 -34, -30 -35, -34 -33 C -36 -32, -37 -29, -34 -28 C -32 -28, -32 -30, -33 -31 C -30 -32, -25 -31, -20 -30 Z"
            fill={resolvedAccent}
            stroke={stroke}
            strokeWidth={1.05}
          />

          {/* Main rampant lion silhouette: proud roaring head, high-reaching forepaw, taut feline waist, braced haunches */}
          <path
            d={[
              // Alert pointed ear & noble raised brow
              'M -8 -47',
              'L -11 -42',
              'C -16 -44, -22 -43, -25 -40',
              'L -30 -39 C -31 -36, -29 -33, -25 -33',
              // Upper canine fang & wide roaring gape
              'L -26 -30 L -23 -33 L -18 -33',
              // Lower jaw & lower canine fang
              'L -22 -29 L -25 -31 L -25 -28',
              'C -28 -27, -27 -24, -23 -24',
              'C -19 -24, -16 -25, -14 -26',
              // Proud chest curve into high-reaching dexter foreleg
              'C -17 -24, -23 -26, -29 -29',
              'L -34 -33 C -36 -33, -38 -31, -37 -29',
              'L -40 -27 C -40 -25, -38 -24, -36 -24',
              'L -39 -21 C -38 -19, -36 -19, -34 -20',
              'L -35 -17 C -33 -16, -30 -17, -28 -19',
              'C -23 -20, -18 -19, -14 -17',
              // Lower forward-thrusting sinister foreleg (clear breathing space below upper paw!)
              'C -15 -11, -20 -7, -28 -5',
              'L -34 -7 C -36 -6, -37 -4, -35 -2',
              'L -38 0 C -38 2, -36 3, -34 2',
              'L -36 5 C -34 6, -31 5, -29 3',
              'C -22 2, -16 1, -11 -2',
              // Broad chest tapering sharply into taut feline waist
              'C -7 2, -4 6, -2 10',
              // Raised dexter hind leg stepping forward-left
              'C -9 12, -17 14, -24 17',
              'L -30 15 C -32 16, -33 18, -31 20',
              'L -34 22 C -33 24, -31 24, -29 23',
              'L -30 26 C -28 27, -25 26, -23 24',
              'C -16 21, -10 19, -3 20',
              // Tucked belly & powerful planted sinister hind leg
              'C 2 21, 5 24, 6 29',
              'C 6 33, 3 37, -2 40',
              'L -9 41 C -11 42, -11 44, -8 45',
              'L -3 45 L 3 45',
              'C 8 45, 13 42, 13 37',
              // Muscular hock with heraldic tuft
              'C 13 32, 15 28, 18 25',
              'C 16 23, 15 20, 16 16',
              // Powerful rounded haunch curving into taut hollow back
              'C 18 10, 14 3, 9 -2',
              'C 8 -6, 9 -11, 11 -15',
              // Sculpted flame-lock heraldic mane cascading down back & crown
              'C 16 -15, 19 -17, 21 -21',
              'C 17 -21, 14 -22, 12 -24',
              'C 17 -25, 20 -28, 21 -33',
              'C 16 -32, 13 -32, 10 -33',
              'C 14 -36, 16 -40, 14 -44',
              'C 10 -42, 7 -40, 4 -40',
              'C 6 -44, 4 -48, 0 -48',
              'C -2 -46, -4 -44, -6 -43',
              'C -6 -45, -7 -47, -8 -47 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Layered heraldic mane flame locks overlapping the shoulder & neck */}
          <path
            d={[
              'M -12 -26 C -7 -24, -2 -21, 3 -16 C 0 -15, -4 -16, -7 -18',
              'M -9 -32 C -3 -31, 3 -28, 8 -22 C 4 -22, 0 -23, -4 -25',
              'M -6 -38 C 0 -38, 6 -35, 11 -29',
              'M -2 -43 C 4 -42, 8 -39, 11 -35',
              'M -9 -19 C -3 -16, 2 -12, 6 -7',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />

          {/* Crisp anatomical engraving: ribcage, taut waist, shoulder & thigh muscles */}
          <path
            d={[
              'M -2 -3 C 3 -2, 6 1, 8 5',
              'M -2 3 C 3 4, 6 7, 7 11',
              'M -1 9 C 3 10, 5 12, 7 15',
              'M 5 16 C 11 16, 14 21, 12 28',
              'M -17 -22 C -22 -23, -26 -25, -30 -27',
              'M -14 -5 C -19 -4, -24 -3, -28 -3',
              'M -10 16 C -15 17, -20 18, -24 20',
              'M 9 30 C 9 35, 7 39, 2 42',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
            strokeOpacity={0.82}
          />

          {/* Fierce leonine brow, almond eye, nostril & ear hollow */}
          <path
            d="M -22 -41 C -20 -42.5, -17 -42.5, -15 -41"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.2}
          />
          <ellipse cx={-18.5} cy={-39.8} rx={2.1} ry={1.3} fill={detailStroke} />
          <circle cx={-27.5} cy={-37.8} r={1.0} fill={detailStroke} />
          <path
            d="M -9 -45 L -10 -41.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.0}
          />
        </g>
      );

    /* 2. DISPLAYED IMPERIAL HERALDIC EAGLE (Adelaar met uitgespreide vleugels) */
    case 'eagle':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Fierce roaring eagle tongue (getongd) */}
          <path
            d="M -14 -36 C -18 -36, -22 -35, -24 -32.5 C -21 -31.5, -18 -32.5, -14 -33.5 Z"
            fill={resolvedAccent}
            stroke={stroke}
            strokeWidth={0.95}
          />

          {/* Main displayed eagle: crested head dexter, 7-pinion outspread wings, wide splayed talons, fanned tail */}
          <path
            d={[
              // Head crown & fierce hooked raptor beak facing dexter (left)
              'M -1 -46',
              'C -6 -47, -11 -44, -13 -40',
              'C -18 -40, -22 -38, -25 -33',
              'C -21 -35, -18 -36, -14 -36',
              // Lower mandible
              'L -19 -32.5 C -16 -31.5, -12 -31.5, -10 -32.5',
              // Feathered neck ruff descending to wing shoulder
              'C -9 -28, -8 -24, -9 -19',
              // Dexter (left) sweeping arched wing shoulder (kleestok)
              'C -15 -29, -27 -37, -43 -37',
              // 7 distinct sharp fanned primary & secondary pinion feathers (left wing)
              'C -45 -32, -41 -28, -33 -25',
              'C -41 -24, -46 -20, -45 -16',
              'C -40 -16, -34 -17, -28 -17',
              'C -37 -14, -43 -10, -41 -6',
              'C -36 -6, -30 -8, -25 -10',
              'C -34 -5, -39 0, -36 4',
              'C -31 4, -25 1, -21 -2',
              'C -29 3, -34 8, -30 12',
              'C -25 11, -20 8, -17 5',
              'C -23 9, -27 14, -23 17',
              'C -18 16, -15 12, -12 9',
              // Dexter feathered thigh (broek), wide splayed leg & 4 razor talons
              'C -14 14, -19 19, -26 21',
              'L -33 21 L -28 24 L -36 28 L -28 28 L -31 35 L -24 30 L -19 36 L -18 27 L -10 23',
              // Ornate 5-plume imperial fanned tail
              'C -11 29, -15 35, -18 40',
              'C -13 41, -10 39, -8 37',
              'C -9 41, -9 44, -6 47',
              'C -3 45, -2 41, 0 38',
              'C 2 41, 3 45, 6 47',
              'C 9 44, 9 41, 8 37',
              'C 10 39, 13 41, 18 40',
              'C 15 35, 11 29, 10 23',
              // Sinister feathered thigh, wide splayed leg & 4 razor talons
              'L 18 27 L 19 36 L 24 30 L 31 35 L 28 28 L 36 28 L 28 24 L 33 21',
              'C 19 19, 14 14, 12 9',
              // Sinister (right) 7 fanned pinion feathers rising to wing shoulder
              'C 15 12, 18 16, 23 17',
              'C 27 14, 23 9, 17 5',
              'C 20 8, 25 11, 30 12',
              'C 34 8, 29 3, 21 -2',
              'C 25 1, 31 4, 36 4',
              'C 39 0, 34 -5, 25 -10',
              'C 30 -8, 36 -6, 41 -6',
              'C 43 -10, 37 -14, 28 -17',
              'C 34 -17, 40 -16, 45 -16',
              'C 46 -20, 41 -24, 33 -25',
              'C 41 -28, 45 -32, 43 -37',
              'C 27 -37, 15 -29, 9 -19',
              // Feathered nape hackles & sharp heraldic head crest
              'C 11 -24, 10 -30, 7 -34',
              'C 10 -37, 10 -41, 6 -42',
              'C 9 -44, 7 -47, 3 -45',
              'C 2 -46, 0 -46, -1 -46 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Wing covert plumage arcs & pinion feather shaft engravings (dexter) */}
          <path
            d={[
              'M -10 -15 C -19 -23, -30 -29, -40 -31',
              'M -12 -10 C -20 -17, -29 -22, -39 -21',
              'M -12 -4 C -19 -9, -27 -13, -36 -11',
              'M -11 2 C -17 -1, -24 -4, -31 0',
              'M -13 -13 C -16 -10, -21 -11, -23 -15 C -26 -12, -31 -13, -33 -17',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />
          {/* Wing covert plumage arcs & pinion feather shaft engravings (sinister) */}
          <path
            d={[
              'M 10 -15 C 19 -23, 30 -29, 40 -31',
              'M 12 -10 C 20 -17, 29 -22, 39 -21',
              'M 12 -4 C 19 -9, 27 -13, 36 -11',
              'M 11 2 C 17 -1, 24 -4, 31 0',
              'M 13 -13 C 16 -10, 21 -11, 23 -15 C 26 -12, 31 -13, 33 -17',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />

          {/* Layered breast plumage, neck hackles, thigh feathers & tail spines */}
          <path
            d={[
              'M -6 -24 Q 0 -20 6 -24',
              'M -8 -16 Q 0 -11 8 -16',
              'M -8 -8 Q 0 -3 8 -8',
              'M -7 0 Q 0 5 7 0',
              'M -6 8 Q 0 12 6 8',
              'M -5 16 Q 0 19 5 16',
              'M 0 24 L 0 38',
              'M -4 24 L -12 38',
              'M 4 24 L 12 38',
              'M -2 24 L -6 44',
              'M 2 24 L 6 44',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.85}
          />

          {/* Fierce brow ridge, eagle eye & cere division */}
          <path
            d="M -11 -41 L -5 -42 M -13.5 -40 L -13.5 -36"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.15}
          />
          <circle cx={-8.2} cy={-39.8} r={1.55} fill={detailStroke} />
        </g>
      );

    /* 3. GRACEFUL HERALDIC SWAN (Zwaan met opgeheven vleugels) */
    case 'swan':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Far elevated heraldic wing with fanned primary flight feathers */}
          <path
            d={[
              'M -4 2',
              'C -5 -13, 2 -27, 15 -37',
              'C 19 -34, 19 -28, 16 -23',
              'C 22 -27, 25 -23, 22 -17',
              'C 26 -18, 28 -14, 24 -9',
              'C 26 -9, 27 -5, 22 -1',
              'L 10 5 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw * 0.92}
          />
          <path
            d="M 4 -8 C 8 -17, 12 -25, 15 -31 M 8 -4 C 13 -11, 17 -17, 20 -21"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.85}
          />

          {/* Graceful swan body, slender arched S-neck, sculpted head & nearer fanned wing */}
          <path
            d={[
              // Sculpted swan head & beak facing dexter
              'M -25 -36',
              'C -29 -37, -33 -35, -36 -32',
              'L -41 -28 C -39 -26, -35 -26, -31 -27',
              'C -28 -27, -26 -28, -25 -29',
              // Elegant slender S-curved neck
              'C -21 -25, -20 -16, -24 -7',
              'C -29 2, -33 11, -28 21',
              // Buoyant curved breast & keel
              'C -23 30, -9 34, 9 33',
              'C 21 32, 31 28, 39 20',
              // Pointed upturned tail feathers
              'C 34 20, 30 18, 27 15',
              // Nearer dramatic elevated wing with 5 fanned primary feather blades
              'C 34 11, 40 5, 42 -1',
              'C 37 0, 33 -1, 30 -3',
              'C 37 -5, 42 -11, 42 -17',
              'C 37 -15, 32 -14, 28 -14',
              'C 35 -18, 39 -24, 37 -31',
              'C 26 -28, 17 -19, 11 -9',
              'C 6 0, -1 6, -11 7',
              // Back of slender S-neck rising to crown
              'C -16 2, -16 -6, -13 -14',
              'C -11 -22, -13 -32, -20 -36',
              'C -22 -37, -23 -36, -25 -36 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Detailed layered wing plumage & feather quills */}
          <path
            d={[
              'M 9 6 C 20 1, 29 -10, 35 -24',
              'M 4 13 C 16 9, 27 1, 36 -12',
              'M -2 19 C 11 17, 23 12, 34 2',
              'M -14 24 C -4 26, 8 26, 20 22',
              // Wing covert scallops
              'M 6 2 C 11 0, 15 -4, 17 -9',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />

          {/* Characteristic swan lore (facial mask), beak knob, bill line & eye */}
          <path
            d="M -33 -33 C -31 -34, -29 -33, -29 -30 L -34 -29 Z"
            fill={detailStroke}
          />
          <path
            d="M -40 -28 L -32 -28.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.95}
          />
          <circle cx={-27.5} cy={-32.5} r={1.45} fill={detailStroke} />

          {/* Crisp double heraldic water ripples beneath swan */}
          <path
            d="M -34 38 Q -24 34 -14 38 T 6 38 T 26 38 T 38 37"
            fill="none"
            stroke={stroke}
            strokeWidth={1.7}
          />
          <path
            d="M -26 43 Q -17 40 -8 43 T 10 43 T 28 43"
            fill="none"
            stroke={stroke}
            strokeWidth={1.2}
            strokeOpacity={0.75}
          />
        </g>
      );

    /* 4. NOBLE ROYAL STAG HEAD (Hertenkop met 10-ends gewei / Caboshed Stag) */
    case 'stag':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Symmetrical 10-point royal antlers (left & right beams with 5 crisp tines each) */}
          {[-1, 1].map((dir) => (
            <g key={`antler-${dir}`} transform={`scale(${dir}, 1)`}>
              {/* Main sweeping antler beam + brow, bez, trez & royal crown tines */}
              <path
                d={[
                  'M 7 -13',
                  // Inner brow tine rising sharply
                  'C 9 -22, 8 -32, 13 -40',
                  'C 13 -32, 14 -24, 14 -18',
                  // Sweeping main beam outward & upward
                  'C 20 -24, 27 -33, 29 -45',
                  // Upper royal fork (crown tines)
                  'C 32 -39, 31 -32, 29 -28',
                  'C 34 -33, 39 -38, 43 -42',
                  'C 42 -34, 37 -27, 30 -23',
                  // Trez tine sweeping outward
                  'C 36 -25, 42 -26, 46 -29',
                  'C 44 -21, 37 -17, 27 -16',
                  // Lower bez tine
                  'C 34 -14, 40 -13, 44 -15',
                  'C 40 -9, 31 -8, 19 -10',
                  'C 14 -10, 10 -8, 8 -6 Z',
                ].join(' ')}
                fill={fill}
                stroke={stroke}
                strokeWidth={sw * 0.85}
              />
              {/* Pearled coronet burr at antler base */}
              <path
                d="M 6 -11 C 9 -13, 13 -12, 15 -9"
                fill="none"
                stroke={detailStroke}
                strokeWidth={1.5}
              />
              {/* Antler beam groove engraving */}
              <path
                d="M 11 -13 C 19 -17, 27 -24, 32 -32"
                fill="none"
                stroke={detailStroke}
                strokeWidth={dw * 0.8}
                strokeOpacity={0.75}
              />
            </g>
          ))}

          {/* Alert sculpted ears with inner auricle engraving */}
          {[-1, 1].map((dir) => (
            <g key={`ear-${dir}`} transform={`scale(${dir}, 1)`}>
              <path
                d="M 11 -6 C 21 -11, 32 -9, 38 -1 C 31 5, 21 5, 13 2 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw}
              />
              <path
                d="M 16 -2 C 22 -5, 29 -4, 33 -1 C 28 2, 22 2, 16 0"
                fill="none"
                stroke={detailStroke}
                strokeWidth={dw}
              />
            </g>
          ))}

          {/* Noble sculpted stag head, cheekbones & tapered muzzle */}
          <path
            d={[
              'M 0 -13',
              'C 8 -13, 14 -8, 16 0',
              'C 17 7, 15 13, 12 19',
              'C 10 26, 9 33, 6 39',
              'C 4 42, 2 43, 0 43',
              'C -2 43, -4 42, -6 39',
              'C -9 33, -10 26, -12 19',
              'C -15 13, -17 7, -16 0',
              'C -14 -8, -8 -13, 0 -13 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Refined copperplate facial planes, nasal bridge, brow hair & muzzle */}
          <path
            d={[
              // Forehead crown hair tuft
              'M -5 -8 Q 0 -5 5 -8',
              'M -3 -5 L 0 -2 L 3 -5',
              // Sculpted nasal bridge ridges
              'M -6 -2 C -5 8, -4 18, -5 28',
              'M 6 -2 C 5 8, 4 18, 5 28',
              // Cheekbone contour lines
              'M -13 6 C -11 12, -9 16, -8 21',
              'M 13 6 C 11 12, 9 16, 8 21',
              // Chin & lip crease
              'M -5 36 Q 0 39 5 36',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />
          {/* Alert almond stag eyes */}
          <path
            d="M -12.5 5.5 C -10.5 3.2, -7.5 3.5, -6.5 6.5 C -8 8.8, -11 8.5, -12.5 5.5 Z"
            fill={detailStroke}
          />
          <path
            d="M 12.5 5.5 C 10.5 3.2, 7.5 3.5, 6.5 6.5 C 8 8.8, 11 8.5, 12.5 5.5 Z"
            fill={detailStroke}
          />
          {/* Sculpted nose pad & nostrils */}
          <path
            d="M -5.5 31 C -3 29.5, 3 29.5, 5.5 31 C 4.5 34.5, 2 35.5, 0 35.5 C -2 35.5, -4.5 34.5, -5.5 31 Z"
            fill={detailStroke}
            fillOpacity={0.25}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <ellipse cx={-3.2} cy={32.2} rx={1.3} ry={0.9} fill={detailStroke} />
          <ellipse cx={3.2} cy={32.2} rx={1.3} ry={0.9} fill={detailStroke} />
        </g>
      );

    /* 5. ROOTED HERALDIC OAK TREE (Uitgerukte Eik met eikels) */
    case 'oak':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Gnarled muscular trunk & 5 intertwined uprooted heraldic roots */}
          <path
            d={[
              'M -7 6',
              'C -6 15, -8 23, -13 29',
              // Outer left sweeping root
              'C -20 31, -28 31, -34 36',
              'C -28 39, -20 37, -14 34',
              // Lower left root
              'C -17 39, -20 43, -23 46',
              'C -15 46, -9 41, -5 35',
              // Center taproot
              'C -3 40, -1 44, 0 47',
              'C 1 44, 3 40, 5 35',
              // Lower right root
              'C 9 41, 15 46, 23 46',
              'C 20 43, 17 39, 14 34',
              // Outer right sweeping root
              'C 20 37, 28 39, 34 36',
              'C 28 31, 20 31, 13 29',
              'C 8 23, 6 15, 7 6 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Engraved gnarled bark grain & root ribs */}
          <path
            d={[
              'M -3 12 C -2 20, -4 26, -9 32',
              'M 3 12 C 2 20, 4 26, 9 32',
              'M 0 14 L 0 36',
              'M -14 32 C -20 34, -25 35, -30 36',
              'M 14 32 C 20 34, 25 35, 30 36',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />

          {/* Rich scalloped multi-lobed heraldic oak-leaf canopy */}
          <path
            d={[
              'M -10 11',
              'C -18 15, -28 14, -33 7',
              'C -41 4, -44 -5, -38 -12',
              'C -43 -19, -39 -29, -30 -31',
              'C -30 -40, -21 -45, -12 -42',
              'C -7 -47, 7 -47, 12 -42',
              'C 21 -45, 30 -40, 30 -31',
              'C 39 -29, 43 -19, 38 -12',
              'C 44 -5, 41 4, 33 7',
              'C 28 14, 18 15, 10 11',
              'C 4 14, -4 14, -10 11 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />

          {/* Layered interior scalloped oak foliage clusters & radiating boughs */}
          <path
            d={[
              // Interior bough forks rising from trunk
              'M 0 11 L 0 -6 M 0 4 L -13 -5 M 0 4 L 13 -5',
              // Scalloped leaf cluster tiers
              'M -28 -18 C -24 -25, -15 -26, -10 -20 C -5 -26, 5 -26, 10 -20 C 15 -26, 24 -25, 28 -18',
              'M -31 -2 C -25 -9, -15 -9, -10 -3 C -4 -9, 4 -9, 10 -3 C 15 -9, 25 -9, 31 -2',
              'M -18 -32 C -12 -38, -4 -38, 0 -33 C 4 -38, 12 -38, 18 -32',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />

          {/* Five sculpted heraldic acorns (eikels) nestled in the oak crown */}
          {[
            { cx: -24, cy: -14, rot: -18 },
            { cx: 24, cy: -14, rot: 18 },
            { cx: 0, cy: -31, rot: 0 },
            { cx: -17, cy: 1, rot: -10 },
            { cx: 17, cy: 1, rot: 10 },
          ].map((a, idx) => (
            <g key={idx} transform={`translate(${a.cx}, ${a.cy}) rotate(${a.rot})`}>
              {/* Acorn stem */}
              <line x1={0} y1={-6.5} x2={0} y2={-3.5} stroke={detailStroke} strokeWidth={1.1} />
              {/* Smooth ovoid nut with apical tip */}
              <path
                d="M -3.4 -0.5 C -3.8 4.2, -2 7.2, 0 8.2 C 2 7.2, 3.8 4.2, 3.4 -0.5 Z"
                fill={fill}
                stroke={detailStroke}
                strokeWidth={1.25}
              />
              {/* Textured cupule (acorn cap) */}
              <path
                d="M -4.4 -0.5 C -4.2 -4.2, 4.2 -4.2, 4.4 -0.5 Z"
                fill={detailStroke}
                fillOpacity={0.78}
                stroke={detailStroke}
                strokeWidth={0.9}
              />
            </g>
          ))}
        </g>
      );

    /* 6. HERALDIC WHEAT SHEAF (Korenschoof / Garb) */
    case 'wheat':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Fine radiating wheat awns (beards) behind ear tips */}
          {[
            { rot: -38, len: 39 },
            { rot: -28, len: 43 },
            { rot: -18, len: 47 },
            { rot: -9, len: 50 },
            { rot: 0, len: 52 },
            { rot: 9, len: 50 },
            { rot: 18, len: 47 },
            { rot: 28, len: 43 },
            { rot: 38, len: 39 },
          ].map((awn, i) => (
            <g key={`awn-${i}`} transform={`translate(0, 10) rotate(${awn.rot})`}>
              <line
                x1={0}
                y1={-awn.len + 10}
                x2={0}
                y2={-awn.len}
                stroke={stroke}
                strokeWidth={1.0}
              />
            </g>
          ))}

          {/* Lush flaring lower straw stalks base */}
          <path
            d="M -10 10 C -14 22, -20 32, -27 40 C -14 45, 14 45, 27 40 C 20 32, 14 22, 10 10 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Cut stalk engraving lines */}
          <path
            d="M -7 14 L -18 41 M -3.5 14 L -9 42 M 0 14 L 0 43 M 3.5 14 L 9 42 M 7 14 L 18 41"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />

          {/* Nine fanning sculpted wheat ears with engraved grain chevrons */}
          {[
            { rot: -38, len: 32 },
            { rot: -28, len: 36 },
            { rot: -18, len: 40 },
            { rot: -9, len: 43 },
            { rot: 0, len: 45 },
            { rot: 9, len: 43 },
            { rot: 18, len: 40 },
            { rot: 28, len: 36 },
            { rot: 38, len: 32 },
          ].map((ear, i) => (
            <g key={i} transform={`translate(0, 10) rotate(${ear.rot})`}>
              <path
                d={`M -2.7 0 C -4.4 -10, -4.8 ${-ear.len * 0.68}, 0 ${-ear.len} C 4.8 ${-ear.len * 0.68}, 4.4 -10, 2.7 0 Z`}
                fill={fill}
                stroke={stroke}
                strokeWidth={1.45}
              />
              <path
                d={`M 0 -7 L 0 ${-ear.len + 3} M -2.4 -13 L 0 -16 L 2.4 -13 M -2.7 -20 L 0 -23 L 2.7 -20 M -2.3 -27 L 0 -30 L 2.3 -27`}
                fill="none"
                stroke={detailStroke}
                strokeWidth={0.9}
              />
            </g>
          ))}

          {/* Ornate twisted heraldic binding band with fluttering ribbon ends */}
          <path
            d="M -12 10 C -17 14, -21 20, -23 25 L -18 23 L -15 27 C -14 21, -11 16, -8 12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.4}
          />
          <path
            d="M 12 10 C 17 14, 21 20, 23 25 L 18 23 L 15 27 C 14 21, 11 16, 8 12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.4}
          />
          <rect
            x={-13.5}
            y={5}
            width={27}
            height={8.5}
            rx={3}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d="M -10 5.5 L -5 13 M -3 5.5 L 2 13 M 4 5.5 L 9 13"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.0}
          />
        </g>
      );

    /* 7. HERALDIC 5-PETAL ROSE (Heraldische / Gelderse Roos) */
    case 'rose': {
      const angles = [0, 72, 144, 216, 288];
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* 5 sharp barbed sepals (kelkbladeren) peeking between petals */}
          {angles.map((a) => (
            <g key={`sep-${a}`} transform={`rotate(${a + 36})`}>
              <path
                d="M -6.5 -20 C -5 -30, -2.5 -38, 0 -45 C 2.5 -38, 5 -30, 6.5 -20 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw * 0.9}
              />
              <path
                d="M 0 -22 L 0 -40 M -2.5 -28 L 0 -32 L 2.5 -28"
                fill="none"
                stroke={detailStroke}
                strokeWidth={0.95}
              />
            </g>
          ))}
          {/* 5 broad ruffled outer heraldic petals */}
          {angles.map((a) => (
            <g key={`pet-${a}`} transform={`rotate(${a})`}>
              <path
                d="M 0 -8 C -14 -11, -25 -25, -16 -37 C -10 -44, -3 -40, 0 -34 C 3 -40, 10 -44, 16 -37 C 25 -25, 14 -11, 0 -8 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw}
              />
              {/* Delicate copperplate petal fold & radial veins */}
              <path
                d="M -8 -29 Q 0 -22 8 -29 M -5 -16 L -9 -26 M 0 -15 L 0 -26 M 5 -16 L 9 -26"
                fill="none"
                stroke={detailStroke}
                strokeWidth={dw * 0.85}
                strokeOpacity={0.78}
              />
            </g>
          ))}
          {/* 5 sculpted inner rosette petals */}
          {angles.map((a) => (
            <g key={`in-${a}`} transform={`rotate(${a + 36})`}>
              <path
                d="M 0 -4 C -7.5 -7.5, -12 -16, -6 -22 C -2.5 -24, 0 -20.5, 0 -18 C 0 -20.5, 2.5 -24, 6 -22 C 12 -16, 7.5 -7.5, 0 -4 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={1.45}
              />
              <path
                d="M -3.5 -15 Q 0 -12 3.5 -15"
                fill="none"
                stroke={detailStroke}
                strokeWidth={0.85}
                strokeOpacity={0.65}
              />
            </g>
          ))}
          {/* Classic seeded heraldic center (geknopt) */}
          <circle cx={0} cy={0} r={9.5} fill={fill} stroke={stroke} strokeWidth={sw} />
          <circle cx={0} cy={0} r={6.8} fill="none" stroke={detailStroke} strokeWidth={0.8} strokeDasharray="1.8 1.8" />
          <circle cx={0} cy={0} r={2.3} fill={detailStroke} />
          {angles.map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <circle
                key={`seed-${a}`}
                cx={Math.cos(rad) * 5.2}
                cy={Math.sin(rad) * 5.2}
                r={1.45}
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
          {/* Lower tri-lobed base with recurved tips */}
          <path
            d={[
              'M -12 13',
              'C -14 24, -21 31, -30 28',
              'C -25 37, -13 36, -8 25',
              'C -7 34, -4 42, 0 47',
              'C 4 42, 7 34, 8 25',
              'C 13 36, 25 37, 30 28',
              'C 21 31, 14 24, 12 13 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Left & right gracefully recurved lateral petals */}
          {[-1, 1].map((dir) => (
            <g key={`fdl-${dir}`} transform={`scale(${dir}, 1)`}>
              <path
                d="M 6 12 C 11 -5, 17 -21, 31 -23 C 41 -24, 44 -11, 38 -3 C 34 2, 27 0, 28 -6 C 29 -10, 24 -13, 20 -9 C 16 -4, 14 4, 13 12 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={sw}
              />
              <path
                d="M 10 9 C 15 -5, 22 -16, 33 -17 C 37 -16, 38 -11, 35 -7"
                fill="none"
                stroke={detailStroke}
                strokeWidth={dw * 0.9}
                strokeOpacity={0.78}
              />
            </g>
          ))}
          {/* Tall pointed lancet central petal with subtle heraldic facet shading */}
          <path
            d="M 0 -47 C -12 -31, -14 -13, -8 12 L 8 12 C 14 -13, 12 -31, 0 -47 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {!isInkMode && (
            <path
              d="M 0 -47 C 12 -31, 14 -13, 8 12 L 0 12 Z"
              fill={detailStroke}
              fillOpacity={0.11}
            />
          )}
          {/* Central ridge & lower-petal engraving */}
          <path
            d="M 0 -42 L 0 10 M 0 21 L 0 42 M -10 21 C -13 28, -19 32, -25 31 M 10 21 C 13 28, 19 32, 25 31"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Molded horizontal binding band (dwarsband) with beaded trim */}
          <rect
            x={-21}
            y={9}
            width={42}
            height={9.5}
            rx={2.5}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1={-18} y1={12.2} x2={18} y2={12.2} stroke={detailStroke} strokeWidth={0.95} />
          <line x1={-18} y1={15.5} x2={18} y2={15.5} stroke={detailStroke} strokeWidth={0.95} />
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

    /* 10. HISTORIC FLEMISH / HANSEATIC COG (Kogge / Zeilschip) */
    case 'ship':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Standing rigging shrouds, forestay & backstay with ratlines */}
          <path
            d={[
              'M 0 -38 L -34 11 M 0 -38 L 34 11',
              'M 0 -30 L -25 17 M 0 -30 L 25 17',
              // Fine horizontal ratline rungs on shrouds
              'M -20 6 L -15 6 M -23 11 L -17 11',
              'M 15 6 L 20 6 M 17 11 L 23 11',
            ].join(' ')}
            fill="none"
            stroke={stroke}
            strokeWidth={1.15}
          />

          {/* Tapered timber mast */}
          <path
            d="M -2 -44 L 2 -44 L 3 21 L -3 21 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.5}
          />
          {/* Masthead finial */}
          <circle cx={0} cy={-45} r={2} fill={fill} stroke={stroke} strokeWidth={1.2} />

          {/* Billowing swallowtail heraldic pennant */}
          <path
            d="M 2 -44 C 13 -47, 22 -40, 33 -43 L 26 -38 L 33 -33 C 22 -36, 13 -31, 2 -34 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.55}
          />
          <path
            d="M 6 -39 C 13 -40, 19 -38, 24 -38"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.9}
          />

          {/* Staved wooden crow's nest (mars) */}
          <path
            d="M -9 -31 L 9 -31 L 6.5 -24 L -6.5 -24 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.55}
          />
          <path
            d="M -5 -31 L -4 -24 M 0 -31 L 0 -24 M 5 -31 L 4 -24"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.9}
          />

          {/* Heavy horizontal yardarm */}
          <path
            d="M -31 -21 L 31 -21 L 29 -18.5 L -29 -18.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.4}
          />

          {/* Full billowing square sail with vertical canvas seams & horizontal reef bands */}
          <path
            d="M -27 -19 C -34 -7, -34 4, -26 14 C -9 9, 9 9, 26 14 C 33 4, 33 -7, 27 -19 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Sail canvas seams & two horizontal reef-point bands */}
          <path
            d={[
              'M -14 -18 C -18 -7, -18 3, -13 11',
              'M 0 -18 L 0 10',
              'M 14 -18 C 18 -7, 18 3, 13 11',
              // Horizontal reef bands
              'M -30 -9 C -10 -12, 10 -12, 30 -9',
              'M -30 2 C -10 -1, 10 -1, 30 2',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.85}
          />

          {/* Clinker-planked curved cog hull with crenellated forecastle & sterncastle */}
          <path
            d={[
              // Forecastle crenellations (left)
              'M -41 8 L -36 8 L -36 11 L -31 11 L -31 8 L -26 8 L -26 11 L -22 11',
              'L -22 18 L 22 18 L 22 11',
              // Sterncastle crenellations (right)
              'L 26 11 L 26 8 L 31 8 L 31 11 L 36 11 L 36 8 L 41 8',
              // Sweeping curved hull down to keel
              'C 39 24, 31 35, 19 38',
              'L -19 38',
              'C -31 35, -39 24, -41 8 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Clinker plank strakes, castle deck lines & timber ribs */}
          <path
            d={[
              'M -40 16 L -22 16 M 22 16 L 40 16',
              'M -37 23 Q 0 28 37 23',
              'M -32 29 Q 0 33 32 29',
              'M -25 34 Q 0 37 25 34',
              // Decorative shield-rail ports on waist
              'M -12 18 L -12 24 M 0 18 L 0 24 M 12 18 L 12 24',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Crisp double heraldic waves beneath keel */}
          <path
            d="M -41 42 Q -31 37 -21 42 T 0 42 T 21 42 T 41 42"
            fill="none"
            stroke={stroke}
            strokeWidth={1.85}
          />
          <path
            d="M -32 46.5 Q -23 43 -15 46.5 T 2 46.5 T 19 46.5 T 32 46.5"
            fill="none"
            stroke={stroke}
            strokeWidth={1.2}
            strokeOpacity={0.7}
          />
        </g>
      );

    /* 11. FORGED HERALDIC ANCHOR (Anker) */
    case 'anchor':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Forged top shackle ring */}
          <circle
            cx={0}
            cy={-36}
            r={7.5}
            fill="none"
            stroke={stroke}
            strokeWidth={5.0}
          />
          <circle
            cx={0}
            cy={-36}
            r={7.5}
            fill="none"
            stroke={fill}
            strokeWidth={2.5}
          />
          {/* Beveled wooden stock (crossbar) with iron banding */}
          <path
            d="M -28 -25 L 28 -25 L 25 -17.5 L -25 -17.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d="M -18 -25 L -18 -17.5 M -15 -25 L -15 -17.5 M 15 -25 L 15 -17.5 M 18 -25 L 18 -17.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
          {/* Tapered shank, sweeping curved arms & sharp barbed flukes */}
          <path
            d={[
              'M -4 -28 L 4 -28 L 5.2 28',
              // Right arm & barbed fluke
              'C 16 28, 24 21, 28 10',
              'L 21 9 L 35 -5 L 39 14 L 32 12',
              'C 28 29, 17 39, 3.5 41',
              'L 0 46 L -3.5 41',
              // Left arm & barbed fluke
              'C -17 39, -28 29, -32 12',
              'L -39 14 L -35 -5 L -21 9 L -28 10',
              'C -24 21, -16 28, -5.2 28 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Forged central ridge, crown collar & fluke bevel lines */}
          <path
            d={[
              'M 0 -24 L 0 42',
              'M -34 -1 L -29 10 M 34 -1 L 29 10',
              'M -5 32 Q 0 35 5 32',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
        </g>
      );

    /* 12. CRENELLATED STONE TOWER (Burchttoren) */
    case 'tower':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Embattled medieval Flemish stone tower with 4 merlons, corbels & stepped plinth */}
          <path
            d={[
              // Top 4 crenellations (merlons) & 3 embrasures
              'M -29 -42 L -20 -42 L -20 -33 L -12 -33 L -12 -42',
              'L -3 -42 L -3 -33 L 3 -33 L 3 -42',
              'L 12 -42 L 12 -33 L 20 -33 L 20 -42 L 29 -42',
              // Overhanging corbeled parapet
              'L 29 -21 L 22 -15',
              // Battered stone walls down to stepped plinth
              'L 26 35 L 32 35 L 32 43 L -32 43 L -32 35 L -26 35',
              'L -22 -15 L -29 -21 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Corbel brackets, stringcourse & staggered ashlar stone masonry */}
          <path
            d={[
              'M -29 -21 L 29 -21',
              'M -22 -15 L 22 -15',
              // Machicolation corbels
              'M -22 -21 L -22 -16 M -14 -21 L -14 -16 M -6 -21 L -6 -16 M 6 -21 L 6 -16 M 14 -21 L 14 -16 M 22 -21 L 22 -16',
              // Horizontal ashlar courses
              'M -23 -3 L 23 -3',
              'M -24 9 L 24 9',
              'M -25 21 L 25 21',
              'M -26 35 L 26 35',
              // Vertical staggered mortar joints
              'M -9 -15 L -9 -3 M 9 -15 L 9 -3',
              'M 0 -3 L 0 9 M -15 9 L -15 21 M 15 9 L 15 21',
              'M -17 21 L -17 35 M 17 21 L 17 35',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
            strokeOpacity={0.78}
          />
          {/* Twin cruciform arrow-slit windows */}
          <path
            d="M -12 -12 L -12 -5 M -14.5 -9 L -9.5 -9 M 12 -12 L 12 -5 M 9.5 -9 L 14.5 -9"
            stroke={detailStroke}
            strokeWidth={1.8}
          />
          {/* Recessed pointed-arch gothic gateway with iron portcullis */}
          <path
            d="M -11 43 L -11 23 C -11 16, -5 12, 0 11 C 5 12, 11 16, 11 23 L 11 43 Z"
            fill={detailStroke}
            stroke={stroke}
            strokeWidth={1.6}
          />
          <path
            d="M -5 14 L -5 42 M 0 12 L 0 42 M 5 14 L 5 42 M -10 23 L 10 23 M -10 31 L 10 31 M -10 38 L 10 38"
            stroke={fill}
            strokeWidth={1.0}
            strokeOpacity={0.72}
          />
        </g>
      );

    /* 13. THREE-ARCH STONE BRIDGE (Stenen Brug) */
    case 'bridge':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* 3-arch masonry bridge silhouette with crenellated parapet & cutwater piers */}
          <path
            d={[
              'M -44 -17 L -35 -17 L -35 -12 L -23 -12 L -23 -17 L -9 -17 L -9 -12',
              'L 9 -12 L 9 -17 L 23 -17 L 23 -12 L 35 -12 L 35 -17 L 44 -17',
              'L 44 26 L 37 26',
              // Right arch
              'L 37 14 C 37 3, 21 3, 21 14 L 21 26',
              'L 13 26',
              // Tall center arch
              'L 13 10 C 13 -4, -13 -4, -13 10 L -13 26',
              'L -21 26',
              // Left arch
              'L -21 14 C -21 3, -37 3, -37 14 L -37 26',
              'L -44 26 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Roadway cornice, voussoir arch rings, cutwater ridges & ashlar joints */}
          <path
            d={[
              'M -44 -6 L 44 -6',
              'M -44 0 L 44 0',
              // Cutwater pier ridges
              'M -17 0 L -17 26 M 17 0 L 17 26',
              'M -20 12 L -17 9 L -14 12 M 14 12 L 17 9 L 20 12',
              // Staggered parapet joints
              'M -29 -6 L -29 0 M -14 -6 L -14 0 M 0 -6 L 0 0 M 14 -6 L 14 0 M 29 -6 L 29 0',
              // Arch voussoir ticks
              'M 0 -4 L 0 -1 M -8 -1 L -6 2 M 8 -1 L 6 2',
              'M -29 3 L -29 6 M 29 3 L 29 6',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.95}
          />
          {/* Crisp double heraldic river waves below arches */}
          <path
            d="M -43 32 Q -32 27 -21.5 32 T 0 32 T 21.5 32 T 43 32"
            fill="none"
            stroke={stroke}
            strokeWidth={1.9}
          />
          <path
            d="M -36 39 Q -27 35 -18 39 T 0 39 T 18 39 T 36 39"
            fill="none"
            stroke={stroke}
            strokeWidth={1.4}
            strokeOpacity={0.75}
          />
        </g>
      );

    /* 14. CLASSIC FLEMISH POST WINDMILL (Standerdmolen) */
    case 'windmill':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Diagonal timber tailpole (staart) & wooden access stairs descending sinister */}
          <path
            d="M 10 8 L 29 41 L 24 41 L 8 12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.45}
          />
          <path
            d="M 14 15 L 18 15 M 17 21 L 21 21 M 20 27 L 24 27 M 23 33 L 27 33"
            fill="none"
            stroke={detailStroke}
            strokeWidth={0.95}
          />

          {/* Stepped timber trestle base (kruisplaten & schoren) on brick piers */}
          <path
            d={[
              // Central oak post (standerd) & flared diagonal timber braces
              'M -4 14 L -4 38 L 4 38 L 4 14 Z',
              'M -4 18 L -21 38 L -14 38 L -4 26 Z',
              'M 4 18 L 21 38 L 14 38 L 4 26 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={1.55}
          />
          {/* Horizontal timber crossbeam & stepped brick base piers (teerlingen) */}
          <rect x={-26} y={38} width={52} height={5.5} rx={1} fill={fill} stroke={stroke} strokeWidth={sw} />
          <path
            d="M -18 38 L -18 43.5 M 0 38 L 0 43.5 M 18 38 L 18 43.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />

          {/* Shingled wooden mill house (kast) with peaked gable roof & finial */}
          <path
            d={[
              'M 0 -33',
              'L -15 -20',
              'L -14 16',
              'L 14 16',
              'L 15 -20 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Roof ridge finial & overhanging gable eaves */}
          <line x1={0} y1={-33} x2={0} y2={-38} stroke={stroke} strokeWidth={1.6} />
          <path
            d="M -17 -18 L 0 -33 L 17 -18"
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Vertical timber board siding & gable shingle courses */}
          <path
            d={[
              'M -14 -18 L 14 -18',
              'M -9 -18 L -9 16 M -3 -18 L -3 16 M 3 -18 L 3 16 M 9 -18 L 9 16',
              'M -9 -24 L 9 -24 M -4 -28 L 4 -28',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.8}
            strokeOpacity={0.72}
          />
          {/* Small arched miller's loft window */}
          <path d="M -3.5 10 L -3.5 2 C -3.5 -1, 3.5 -1, 3.5 2 L 3.5 10 Z" fill={detailStroke} />

          {/* Four crisp diagonal Flemish lattice-grid sails (wieken) */}
          {[45, 135, 225, 315].map((angle) => (
            <g key={angle} transform={`translate(0, -14) rotate(${angle})`}>
              {/* Leading-edge windboard & main tapered stock spar (roede) */}
              <path
                d="M -2.2 0 L -1.6 -37 L 1.8 -37 L 2.2 0 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={1.35}
              />
              {/* Lattice sail grid frame (hekwerk) */}
              <rect
                x={2.0}
                y={-36}
                width={9.2}
                height={27}
                fill={fill}
                fillOpacity={0.88}
                stroke={stroke}
                strokeWidth={1.3}
              />
              {/* Fine lattice crossbars & longitudinal lath */}
              <path
                d="M 2 -31 L 11.2 -31 M 2 -26 L 11.2 -26 M 2 -21 L 11.2 -21 M 2 -16 L 11.2 -16 M 2 -11 L 11.2 -11 M 6.6 -36 L 6.6 -9"
                stroke={detailStroke}
                strokeWidth={0.85}
              />
            </g>
          ))}
          {/* Bolted iron windshaft hub (askop) */}
          <circle cx={0} cy={-14} r={4.2} fill={fill} stroke={stroke} strokeWidth={1.7} />
          <circle cx={0} cy={-14} r={1.6} fill={detailStroke} />
        </g>
      );

    /* 15. ORNATE GOTHIC HERALDIC KEY (Sleutel) */
    case 'key':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Gothic trefoil bow, turned shaft & intricate cruciform ward bit */}
          <path
            d={[
              // Finial cap at top of barrel
              'M -4 -44 L 4 -44 L 4 -39',
              // Detailed heraldic ward bit extending right
              'L 24 -39 L 24 -30 L 16 -30 L 16 -34 L 11 -34 L 11 -25 L 17 -25 L 17 -28 L 23 -28 L 23 -15 L 4 -15',
              // Cylindrical shaft down to Gothic bow
              'L 4 13',
              // Right lobe of Gothic trefoil bow
              'C 17 13, 25 21, 22 32',
              'C 20 39, 12 41, 6.5 38',
              // Pointed lower lobe
              'C 5.5 43.5, 3 46, 0 46',
              'C -3 46, -5.5 43.5, -6.5 38',
              // Left lobe of Gothic trefoil bow
              'C -12 41, -20 39, -22 32',
              'C -25 21, -17 13, -4 13 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Pierced Gothic quatrefoil opening with cusped tracery */}
          <path
            d="M 0 19 C 8 19, 15 24.5, 13 31 C 11 35.5, 5.5 35.5, 0 33 C -5.5 35.5, -11 35.5, -13 31 C -15 24.5, -8 19, 0 19 Z"
            fill={detailStroke}
            fillOpacity={0.28}
            stroke={stroke}
            strokeWidth={1.55}
          />
          {/* Turned decorative baluster collar rings on shaft */}
          <rect x={-7.5} y={-11.5} width={15} height={4.5} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.45} />
          <rect x={-7.5} y={5.5} width={15} height={4.5} rx={1.5} fill={fill} stroke={stroke} strokeWidth={1.45} />
          {/* Engraved shaft flute & ward bevels */}
          <path
            d="M 0 -40 L 0 12 M 8 -36 L 20 -36 M 8 -19 L 19 -19"
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw}
          />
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

    /* 17. CLASSICAL FLEMISH HERALDIC CROWN (Bladerkroon / Gravenkroon) */
    case 'crown':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Main crown body with 3 sculpted strawberry-leaf fleurons & 2 raised pearl stalks */}
          <path
            d={[
              'M -35 20',
              // Left outer trefoil fleuron
              'L -36 5 C -43 2, -45 -7, -39 -11 C -41 -17, -35 -21, -31 -16 C -27 -11, -28 -3, -30 3',
              // Left pearl stalk
              'L -22 3 C -21 -5, -21 -14, -19 -18 L -16 -18 C -14 -14, -14 -5, -13 3',
              // Tall central trefoil fleuron (acanthus leaf)
              'L -6 3 C -12 -4, -14 -14, -7 -19 C -6 -27, 6 -27, 7 -19 C 14 -14, 12 -4, 6 3',
              // Right pearl stalk
              'L 13 3 C 14 -5, 14 -14, 16 -18 L 19 -18 C 21 -14, 21 -5, 22 3',
              // Right outer trefoil fleuron
              'L 30 3 C 28 -3, 27 -11, 31 -16 C 35 -21, 41 -17, 39 -11 C 45 -7, 43 2, 36 5',
              'L 35 20',
              // Curved jeweled circlet base
              'C 16 29, -16 29, -35 20 Z',
            ].join(' ')}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          {/* Raised pearls atop the two intermediate stalks & finial on center leaf */}
          <circle cx={-17.5} cy={-21} r={4.0} fill={fill} stroke={stroke} strokeWidth={1.6} />
          <circle cx={17.5} cy={-21} r={4.0} fill={fill} stroke={stroke} strokeWidth={1.6} />
          <circle cx={0} cy={-29} r={3.2} fill={fill} stroke={stroke} strokeWidth={1.45} />

          {/* Fleuron acanthus leaf vein engravings */}
          <path
            d={[
              'M 0 -21 L 0 2 M -5 -12 L 0 -7 L 5 -12',
              'M -35 -12 L -33 3 M 35 -12 L 33 3',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.9}
          />

          {/* Curved circlet double molded rims */}
          <path
            d="M -35 7 C -15 15, 15 15, 35 7 M -35 19 C -15 27, 15 27, 35 19"
            fill="none"
            stroke={stroke}
            strokeWidth={1.75}
          />
          {/* Faceted lozenge & oval cabochon jewels on circlet */}
          <polygon
            points="0,12 5.5,17.5 0,23 -5.5,17.5"
            fill={detailStroke}
            fillOpacity={0.42}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <ellipse
            cx={-17}
            cy={16}
            rx={4.2}
            ry={2.8}
            fill={detailStroke}
            fillOpacity={0.42}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <ellipse
            cx={17}
            cy={16}
            rx={4.2}
            ry={2.8}
            fill={detailStroke}
            fillOpacity={0.42}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <circle cx={-29} cy={13.5} r={2.0} fill={detailStroke} />
          <circle cx={29} cy={13.5} r={2.0} fill={detailStroke} />
        </g>
      );

    /* 18. ILLUMINATED CHRONICLE BOOK (Open Boek) */
    case 'book':
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Bifurcated silk bookmark ribbon hanging below spine */}
          <path
            d="M -4.2 25 L -4.2 42 L 0 36.5 L 4.2 42 L 4.2 25 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.55}
          />
          {/* Bound leather cover boards with corner bosses peeking beneath pages */}
          <path
            d="M -43 -19 L -43 26 C -26 24, -10 26, 0 32 C 10 26, 26 24, 43 26 L 43 -19 Z"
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
          {/* Illuminated drop-cap initial box & flourished letter */}
          <rect
            x={-32}
            y={-19}
            width={10}
            height={11}
            rx={1}
            fill={detailStroke}
            fillOpacity={0.22}
            stroke={detailStroke}
            strokeWidth={1.1}
          />
          <path
            d="M -29 -10 L -27 -17 L -25 -10 M -28.5 -12.5 L -25.5 -12.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.15}
          />
          {/* Calligraphic manuscript ruled lines */}
          <path
            d={[
              'M -19 -17 C -13 -18, -9 -17, -5 -14',
              'M -19 -11 C -13 -12, -9 -11, -5 -8',
              'M -32 -3 C -21 -5, -12 -4, -5 -1',
              'M -32 3 C -21 1, -12 2, -5 5',
              'M -32 9 C -21 7, -12 8, -5 11',
              'M 5 -14 C 12 -18, 22 -19, 32 -16',
              'M 5 -8 C 12 -12, 22 -13, 32 -10',
              'M 5 -1 C 12 -4, 22 -5, 32 -2',
              'M 5 5 C 12 2, 22 1, 32 4',
              'M 5 11 C 12 8, 22 7, 32 10',
            ].join(' ')}
            fill="none"
            stroke={detailStroke}
            strokeWidth={dw * 0.95}
          />
          {/* Layered page-block edge lines */}
          <path
            d="M -41 22.5 C -26 19.5, -10 21.5, 0 28.5 C 10 21.5, 26 19.5, 41 22.5"
            fill="none"
            stroke={detailStroke}
            strokeWidth={1.05}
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
