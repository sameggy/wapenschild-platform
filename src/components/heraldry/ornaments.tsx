import React from 'react';
import type {
  ChargeId,
  CoatOfArmsConfig,
  RenderMode,
  TinctureId,
} from '@/types/heraldry';
import {
  ARCHIVAL_INK,
  SEAL_INK_BG,
  SEAL_INK_FG,
  getTinctureVisual,
  resolveMantlingTinctures,
  resolveSurface,
} from './palette';
import { HeraldicChargeGlyph } from './charges';

interface MantlingProps {
  colour: TinctureId;
  metal: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
}

/**
 * Symmetrical Flemish-Dutch acanthus dekkleden (mantling) flowing naturally from
 * behind the torse and helmet around both flanks of the shield.
 * Outer fronds in primary colour, turned-back inner curls in primary metal.
 */
export function HeraldicMantling({
  colour,
  metal,
  renderMode,
  idPrefix,
}: MantlingProps) {
  const outer = resolveSurface(colour, renderMode, 'mantlingOuter', idPrefix);
  const inner = resolveSurface(metal, renderMode, 'mantlingInner', idPrefix);
  const colourVisual = getTinctureVisual(colour);
  const strokeW = renderMode === 'seal-ink' ? 1.75 : 1.65;

  const shadeFill =
    renderMode === 'color'
      ? colourVisual.darkHex
      : renderMode === 'seal-gold'
        ? '#4D350A'
        : SEAL_INK_FG;
  const shadeOpacity = renderMode === 'color' ? 0.34 : renderMode === 'seal-gold' ? 0.35 : 0.16;
  const innerShadeOpacity = renderMode === 'color' ? 0.16 : 0.14;

  const renderHalf = (mirror: boolean) => (
    <g
      transform={mirror ? 'translate(500, 0) scale(-1, 1)' : undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* 1. Upper sweeping scroll tendril rising alongside the helmet crown */}
      <path
        d={[
          'M 208 124',
          'C 186 112, 160 108, 144 118',
          'C 134 124, 134 134, 144 138',
          'C 152 141, 158 134, 152 126',
          'C 146 119, 134 122, 132 132',
          'C 130 144, 144 152, 162 150',
          'C 178 148, 194 142, 212 138 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
      />
      {/* Coiled silver/metal acanthus bud at tip of upper tendril */}
      <path
        d={[
          'M 122 124',
          'C 116 112, 128 99, 144 103',
          'C 154 106, 155 118, 146 125',
          'C 138 130, 126 128, 122 124 Z',
        ].join(' ')}
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW * 0.92}
      />
      <path
        d="M 128 114 C 134 108, 144 109, 147 116 M 126 120 C 133 116, 140 118, 144 122"
        fill="none"
        stroke={inner.detailStroke}
        strokeWidth={0.95}
        strokeOpacity={0.55}
      />

      {/* 2. Upper billowing shoulder plume behind helmet & wrapping shield top corner */}
      <path
        d={[
          'M 224 124',
          'C 202 128, 178 138, 156 154',
          'C 142 142, 122 138, 108 148',
          'C 96 156, 94 172, 106 180',
          'C 90 180, 76 190, 74 204',
          'C 86 202, 98 206, 106 214',
          'C 84 212, 62 224, 52 246',
          'C 64 242, 76 244, 86 250',
          'C 68 258, 56 274, 54 294',
          'C 66 286, 80 282, 94 284',
          'L 132 244',
          'L 136 202',
          'C 164 192, 198 182, 226 172 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
      />
      {/* Upper shoulder fold depth shadow */}
      <path
        d={[
          'M 218 140',
          'C 192 146, 166 158, 144 176',
          'C 162 174, 184 172, 214 164 Z',
        ].join(' ')}
        fill={shadeFill}
        fillOpacity={shadeOpacity}
      />

      {/* Upper turned-back metal acanthus scroll nestled in shoulder plume */}
      <path
        d={[
          'M 152 162',
          'C 132 154, 112 160, 102 174',
          'C 94 186, 98 202, 112 208',
          'C 104 198, 108 186, 118 182',
          'C 110 194, 114 208, 126 212',
          'C 138 206, 148 194, 158 184',
          'C 166 176, 162 166, 152 162 Z',
        ].join(' ')}
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW * 0.9}
      />

      {/* 3. Grand mid-flank outer colour acanthus sweep curving down past shield side */}
      <path
        d={[
          'M 134 218',
          'C 104 224, 72 242, 56 274',
          'C 44 298, 48 328, 66 348',
          'C 58 326, 62 302, 76 286',
          'C 88 272, 108 264, 128 264',
          'C 108 280, 96 306, 96 336',
          'C 96 364, 108 388, 128 398',
          'L 138 242 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
      />
      {/* Mid-flank secondary outer lobe accent */}
      <path
        d={[
          'M 86 244',
          'C 66 246, 52 256, 46 270',
          'C 58 268, 70 272, 78 280',
          'C 84 266, 94 254, 108 248 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW * 0.92}
      />

      {/* 4. Rich silver/metal turned-back acanthus leaves hugging the shield flank cleanly */}
      <path
        d={[
          'M 128 256',
          'C 106 264, 86 282, 78 308',
          'C 72 326, 76 346, 88 358',
          'C 74 358, 64 368, 64 382',
          'C 76 380, 86 384, 92 394',
          'C 84 402, 84 416, 98 424',
          'C 110 430, 124 426, 132 414',
          'C 120 412, 114 402, 118 390',
          'C 122 378, 130 368, 136 356',
          'C 124 352, 116 342, 118 328',
          'C 120 314, 128 304, 136 296 Z',
        ].join(' ')}
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW}
      />
      {/* Subtle shaded fold along inner metal acanthus spine */}
      <path
        d={[
          'M 124 274',
          'C 106 286, 94 308, 92 332',
          'C 90 352, 98 372, 112 384',
          'C 104 364, 104 338, 112 316',
          'C 118 300, 124 288, 130 280 Z',
        ].join(' ')}
        fill={inner.detailStroke}
        fillOpacity={innerShadeOpacity}
      />

      {/* Fine curled lower-inner metal flourish tucked cleanly at shield mid-side */}
      <path
        d={[
          'M 128 294',
          'C 114 300, 104 314, 106 328',
          'C 108 338, 118 342, 126 336',
          'C 120 330, 118 322, 124 316',
          'C 128 312, 132 304, 134 298 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW * 0.88}
      />

      {/* 5. Crisp engraved acanthus rib veins */}
      <path
        d={[
          'M 192 146 C 162 154, 136 168, 114 190',
          'M 118 242 C 92 258, 74 282, 68 312',
          'M 116 312 C 102 334, 98 362, 106 388',
          'M 106 388 C 104 402, 108 412, 118 418',
        ].join(' ')}
        fill="none"
        stroke={outer.detailStroke}
        strokeWidth={1.05}
        strokeOpacity={0.55}
      />
    </g>
  );

  return (
    <g>
      {renderHalf(false)}
      {renderHalf(true)}
    </g>
  );
}

interface HelmetProps {
  colour: TinctureId;
  metal: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
}

/**
 * Dignified front-facing steel steekhelm (tilting helmet) with metallic shading,
 * horizontal visor slits, curved gorget with brass rivets, and an arched
 * two-tone wrong (torse) hugging the crown.
 */
export function TiltingHelmet({
  colour,
  metal,
  renderMode,
  idPrefix,
}: HelmetProps) {
  const outer = resolveSurface(colour, renderMode, 'mantlingOuter', idPrefix);
  const inner = resolveSurface(metal, renderMode, 'mantlingInner', idPrefix);

  const steelFill =
    renderMode === 'color'
      ? `url(#${idPrefix}-steel-grad)`
      : renderMode === 'seal-gold'
        ? `url(#${idPrefix}-gold-raised)`
        : SEAL_INK_BG;

  const steelDarkFill =
    renderMode === 'color'
      ? `url(#${idPrefix}-steel-shadow)`
      : renderMode === 'seal-gold'
        ? `url(#${idPrefix}-gold-mid)`
        : `url(#${idPrefix}-hatch-engraved)`;

  const visorRecessFill =
    renderMode === 'color'
      ? '#3B281E'
      : renderMode === 'seal-gold'
        ? '#261804'
        : SEAL_INK_FG;

  const leatherLiningFill =
    renderMode === 'color'
      ? '#8F5E38'
      : renderMode === 'seal-gold'
        ? '#6B4B0A'
        : `url(#${idPrefix}-hatch-engraved)`;

  const rivetFill =
    renderMode === 'color'
      ? '#D4A72C'
      : renderMode === 'seal-gold'
        ? '#FFF0BE'
        : SEAL_INK_FG;

  const helmetStroke =
    renderMode === 'seal-gold' ? '#2E1F05' : renderMode === 'seal-ink' ? SEAL_INK_FG : ARCHIVAL_INK;

  // Arched 7-twist torse hugging the rounded crown of the helmet
  const twists = [
    { cx: 211, cy: 113, rot: -32 },
    { cx: 223, cy: 105, rot: -20 },
    { cx: 236, cy: 100, rot: -10 },
    { cx: 250, cy: 98, rot: 0 },
    { cx: 264, cy: 100, rot: 10 },
    { cx: 277, cy: 105, rot: 20 },
    { cx: 289, cy: 113, rot: 32 },
  ];

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 1. Arched two-tone Torse (Wrong) sitting snugly over the crown */}
      <g>
        {twists.map((t, idx) => {
          const isColourTwist = idx % 2 === 1;
          const surf = isColourTwist ? outer : inner;
          return (
            <g key={`torse-${idx}`} transform={`translate(${t.cx}, ${t.cy}) rotate(${t.rot})`}>
              <path
                d="M -9 4 C -8 -5, 4 -7, 9 -3 C 10 4, 2 7, -9 4 Z"
                fill={surf.fill}
                stroke={helmetStroke}
                strokeWidth={1.55}
              />
              <path
                d="M -5 1 C -1 -2, 3 -2, 6 -1"
                fill="none"
                stroke={surf.detailStroke}
                strokeWidth={0.85}
                strokeOpacity={0.45}
              />
            </g>
          );
        })}
      </g>

      {/* 2. Flared curved Gorget (neck guard) with warm inner lining resting over shield top */}
      {/* Inner flared leather lining visible at left and right undersides */}
      <path
        d="M 200 180 C 202 196, 218 205, 236 205 L 222 174 Z"
        fill={leatherLiningFill}
        stroke={helmetStroke}
        strokeWidth={1.65}
      />
      <path
        d="M 300 180 C 298 196, 282 205, 264 205 L 278 174 Z"
        fill={leatherLiningFill}
        stroke={helmetStroke}
        strokeWidth={1.65}
      />
      {/* Main curved steel gorget collar */}
      <path
        d={[
          'M 216 164',
          'C 212 172, 206 178, 200 180',
          'C 212 195, 230 205, 250 205',
          'C 270 205, 288 195, 300 180',
          'C 294 178, 288 172, 284 164 Z',
        ].join(' ')}
        fill={steelFill}
        stroke={helmetStroke}
        strokeWidth={1.85}
      />
      {/* Sinister gorget shading */}
      <path
        d="M 250 164 L 284 164 C 288 172, 294 178, 300 180 C 288 195, 270 205, 250 205 Z"
        fill={steelDarkFill}
        fillOpacity={renderMode === 'seal-ink' ? 0.45 : 0.36}
      />
      {/* Engraved rolled border along gorget rim */}
      <path
        d="M 205 181 C 216 194, 232 201, 250 201 C 268 201, 284 194, 295 181"
        fill="none"
        stroke={helmetStroke}
        strokeWidth={1.0}
        strokeOpacity={0.55}
      />
      {/* 5 antique brass gorget rivets */}
      {[
        { cx: 218, cy: 187 },
        { cx: 233, cy: 194 },
        { cx: 250, cy: 197 },
        { cx: 267, cy: 194 },
        { cx: 282, cy: 187 },
      ].map((r, i) => (
        <g key={`rivet-${i}`}>
          <circle
            cx={r.cx}
            cy={r.cy}
            r={2.5}
            fill={rivetFill}
            stroke={helmetStroke}
            strokeWidth={0.95}
          />
          {renderMode === 'color' && (
            <circle cx={r.cx - 0.7} cy={r.cy - 0.7} r={0.75} fill="#FAF0BE" />
          )}
        </g>
      ))}

      {/* 3. Sculpted Lower Faceguard / Chin (Bevor) */}
      <path
        d={[
          'M 213 138',
          'L 218 168',
          'C 226 178, 238 184, 250 187',
          'C 262 184, 274 178, 282 168',
          'L 287 138 Z',
        ].join(' ')}
        fill={steelFill}
        stroke={helmetStroke}
        strokeWidth={1.85}
      />
      {/* Sinister cheek shading on bevor */}
      <path
        d="M 250 138 L 287 138 L 282 168 C 274 178, 262 184, 250 187 Z"
        fill={steelDarkFill}
        fillOpacity={renderMode === 'seal-ink' ? 0.5 : 0.42}
      />

      {/* 4. Domed Helmet Skull & Upper Brow */}
      <path
        d={[
          'M 207 131',
          'C 206 112, 224 102, 250 102',
          'C 276 102, 294 112, 293 131',
          'C 292 141, 286 149, 278 153',
          'C 268 157, 258 159, 250 160',
          'C 242 159, 232 157, 222 153',
          'C 214 149, 208 141, 207 131 Z',
        ].join(' ')}
        fill={steelFill}
        stroke={helmetStroke}
        strokeWidth={1.95}
      />
      {/* Sinister shading facet on helmet dome */}
      <path
        d="M 250 102 C 276 102, 294 112, 293 131 C 292 141, 286 149, 278 153 C 268 157, 258 159, 250 160 Z"
        fill={steelDarkFill}
        fillOpacity={renderMode === 'seal-ink' ? 0.5 : 0.38}
      />
      {/* Specular steel highlight sheen on dexter brow */}
      {renderMode === 'color' && (
        <path
          d="M 224 111 C 231 107, 240 106, 245 107 L 245 124 C 236 124, 226 126, 219 129 C 218 120, 220 114, 224 111 Z"
          fill="#FFFFFF"
          fillOpacity={0.34}
        />
      )}

      {/* 5. Protruding Brow Ridge & Recessed Visor Grille with Horizontal Slits */}
      {/* Visor dark recessed opening */}
      <path
        d={[
          'M 218 131',
          'C 230 135, 241 136, 250 136',
          'C 259 136, 270 135, 282 131',
          'L 279 148',
          'C 268 152, 258 154, 250 155',
          'C 242 154, 232 152, 221 148 Z',
        ].join(' ')}
        fill={visorRecessFill}
        stroke={helmetStroke}
        strokeWidth={1.6}
      />
      {/* Three crisp horizontal metallic visor bars */}
      {[137.5, 142.5, 147.5].map((y, idx) => (
        <path
          key={`bar-${idx}`}
          d={`M ${220 + idx * 1.2} ${y} Q 250 ${y + 4.5} ${280 - idx * 1.2} ${y}`}
          fill="none"
          stroke={renderMode === 'color' ? '#C9CFD8' : renderMode === 'seal-gold' ? '#E5BC5B' : SEAL_INK_BG}
          strokeWidth={1.7}
        />
      ))}

      {/* Upper overhanging brow visor lip */}
      <path
        d="M 209 130 C 224 134, 238 136, 250 136 C 262 136, 276 134, 291 130"
        fill="none"
        stroke={helmetStroke}
        strokeWidth={2.0}
      />
      {/* Central vertical helmet keel ridge (forehead + lower chin) */}
      <line x1={250} y1={103} x2={250} y2={135} stroke={helmetStroke} strokeWidth={1.65} />
      <line x1={250} y1={155} x2={250} y2={186} stroke={helmetStroke} strokeWidth={1.65} />

      {/* Side visor hinge rivets */}
      <circle cx={213} cy={132} r={2.2} fill={rivetFill} stroke={helmetStroke} strokeWidth={0.95} />
      <circle cx={287} cy={132} r={2.2} fill={rivetFill} stroke={helmetStroke} strokeWidth={0.95} />

      {/* Fine archival engraved shading hatch lines on cheeks and temples */}
      <path
        d={[
          'M 224 161 L 228 173',
          'M 230 163 L 233 175',
          'M 276 161 L 272 173',
          'M 270 163 L 267 175',
          'M 272 114 C 276 118, 278 122, 279 127',
          'M 278 117 C 281 120, 283 124, 284 128',
        ].join(' ')}
        fill="none"
        stroke={helmetStroke}
        strokeWidth={0.95}
        strokeOpacity={0.5}
      />
    </g>
  );
}

interface CrestProps {
  crestCharge: ChargeId;
  chargeColor: TinctureId;
  colour: TinctureId;
  metal: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
}

/**
 * Refined standalone Helmteken (Crest) rising cleanly above the torse —
 * crisp, iconic silhouette without cluttering wings.
 */
export function HeraldicCrest({
  crestCharge,
  chargeColor,
  renderMode,
  idPrefix,
}: CrestProps) {
  const chargeSurf = resolveSurface(chargeColor, renderMode, 'charge', idPrefix);

  return (
    <g transform="translate(250, 48) scale(0.88)">
      <HeraldicChargeGlyph
        charge={crestCharge}
        fill={chargeSurf.fill}
        stroke={chargeSurf.stroke}
        detailStroke={chargeSurf.detailStroke}
        highlight={chargeSurf.highlight}
        renderMode={renderMode}
        tincture={chargeColor}
      />
    </g>
  );
}

interface MottoRibbonProps {
  motto: string;
  config: CoatOfArmsConfig;
  renderMode: RenderMode;
  idPrefix: string;
  yOffset?: number;
}

/**
 * Sleek curved Flemish-Dutch heraldic motto scroll ribbon below the shield:
 * deep primary-colour cloth band with curled scroll ends, double antique-gold
 * edge trim borders, and crisp uppercase serif lettering.
 */
export function MottoRibbon({
  motto,
  config,
  renderMode,
  idPrefix,
  yOffset = 0,
}: MottoRibbonProps) {
  const trimmed = motto.trim();
  if (!trimmed) return null;

  const { colour } = resolveMantlingTinctures(config);
  const colourVisual = getTinctureVisual(colour);

  let ribbonFill = colourVisual.hex;
  let ribbonFoldFill = colourVisual.darkHex;
  let ribbonStroke = ARCHIVAL_INK;
  let goldTrim = '#D4A72C';
  let textColor = '#E8C55B';

  if (renderMode === 'seal-gold') {
    ribbonFill = `url(#${idPrefix}-gold-field-dark)`;
    ribbonFoldFill = '#221805';
    ribbonStroke = '#D9AF52';
    goldTrim = '#E8C466';
    textColor = '#FBE8AC';
  } else if (renderMode === 'seal-ink') {
    ribbonFill = SEAL_INK_BG;
    ribbonFoldFill = '#DCD9D0';
    ribbonStroke = SEAL_INK_FG;
    goldTrim = SEAL_INK_FG;
    textColor = SEAL_INK_FG;
  }

  // Adaptive typography scale so shorter & longer Dutch/Latin mottos stay crisp and balanced
  const upperMotto = trimmed.toUpperCase();
  const len = upperMotto.length;
  const fontSize = len > 36 ? 9.8 : len > 28 ? 11.2 : len > 21 ? 12.6 : 14;
  const letterSpacing = len > 30 ? '0.06em' : len > 22 ? '0.09em' : '0.13em';

  return (
    <g transform={`translate(0, ${yOffset})`} strokeLinejoin="round" strokeLinecap="round">
      {/* Left curled parchment scroll end */}
      <g>
        {/* Rolled upright scroll cylinder */}
        <path
          d="M 88 476 C 84 492, 78 508, 70 524 C 78 532, 92 528, 96 518 L 106 488 C 102 480, 94 474, 88 476 Z"
          fill={ribbonFoldFill}
          stroke={ribbonStroke}
          strokeWidth={1.7}
        />
        {/* Upper gold spiral curl */}
        <path
          d="M 88 476 C 85 468, 98 465, 104 471 C 108 476, 105 483, 98 483 C 93 483, 91 479, 95 476"
          fill={goldTrim}
          stroke={ribbonStroke}
          strokeWidth={1.5}
        />
        {/* Lower curled scroll spiral */}
        <path
          d="M 70 524 C 66 530, 74 538, 84 536 C 92 534, 96 527, 94 520 C 89 526, 80 527, 76 523 Z"
          fill={goldTrim}
          stroke={ribbonStroke}
          strokeWidth={1.5}
        />
        <circle cx={81} cy={529} r={2.2} fill={ribbonFoldFill} stroke={ribbonStroke} strokeWidth={0.9} />
      </g>

      {/* Right curled parchment scroll end (symmetric mirror) */}
      <g transform="translate(500, 0) scale(-1, 1)">
        <path
          d="M 88 476 C 84 492, 78 508, 70 524 C 78 532, 92 528, 96 518 L 106 488 C 102 480, 94 474, 88 476 Z"
          fill={ribbonFoldFill}
          stroke={ribbonStroke}
          strokeWidth={1.7}
        />
        <path
          d="M 88 476 C 85 468, 98 465, 104 471 C 108 476, 105 483, 98 483 C 93 483, 91 479, 95 476"
          fill={goldTrim}
          stroke={ribbonStroke}
          strokeWidth={1.5}
        />
        <path
          d="M 70 524 C 66 530, 74 538, 84 536 C 92 534, 96 527, 94 520 C 89 526, 80 527, 76 523 Z"
          fill={goldTrim}
          stroke={ribbonStroke}
          strokeWidth={1.5}
        />
        <circle cx={81} cy={529} r={2.2} fill={ribbonFoldFill} stroke={ribbonStroke} strokeWidth={0.9} />
      </g>

      {/* Graceful curved foreground motto cloth band */}
      <path
        d={[
          'M 94 484',
          'Q 250 522 406 484',
          'L 396 520',
          'Q 250 558 104 520',
          'Z',
        ].join(' ')}
        fill={ribbonFill}
        stroke={ribbonStroke}
        strokeWidth={1.9}
      />

      {/* Double antique-gold edge trim stripes along upper and lower curves */}
      <path
        d="M 96 488 Q 250 525 404 488"
        fill="none"
        stroke={goldTrim}
        strokeWidth={2.4}
      />
      <path
        d="M 103 516 Q 250 553 397 516"
        fill="none"
        stroke={goldTrim}
        strokeWidth={2.4}
      />
      {/* Crisp hairline ink definition inside the gold trim */}
      <path
        d="M 97 491 Q 250 528 403 491"
        fill="none"
        stroke={ribbonStroke}
        strokeWidth={0.75}
        strokeOpacity={0.65}
      />
      <path
        d="M 102 513 Q 250 550 398 513"
        fill="none"
        stroke={ribbonStroke}
        strokeWidth={0.75}
        strokeOpacity={0.65}
      />

      {/* Curved text path optically centered inside the banner */}
      <defs>
        <path id={`${idPrefix}-motto-arc`} d="M 104 508 Q 250 545 396 508" />
      </defs>

      <text
        fill={textColor}
        fontSize={fontSize}
        fontWeight={600}
        letterSpacing={letterSpacing}
        fontFamily="var(--font-serif), 'Newsreader', Georgia, 'Times New Roman', serif"
      >
        <textPath
          href={`#${idPrefix}-motto-arc`}
          startOffset="50%"
          textAnchor="middle"
        >
          {upperMotto}
        </textPath>
      </text>
    </g>
  );
}
