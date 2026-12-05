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
 * Symmetrical lush flowing acanthus dekkleden (mantling) cascading from the helmet
 * down both flanks of the shield. Outer face in primary colour, lining in primary metal.
 */
export function HeraldicMantling({
  colour,
  metal,
  renderMode,
  idPrefix,
}: MantlingProps) {
  const outer = resolveSurface(colour, renderMode, 'mantlingOuter', idPrefix);
  const inner = resolveSurface(metal, renderMode, 'mantlingInner', idPrefix);
  const strokeW = renderMode === 'seal-ink' ? 1.85 : 1.7;

  const renderHalf = (mirror: boolean) => (
    <g transform={mirror ? 'translate(500, 0) scale(-1, 1)' : undefined}>
      {/* Upper sweeping mantling scroll (outer colour) */}
      <path
        d={[
          'M 232 132',
          'C 188 122, 134 132, 92 162',
          'C 64 182, 46 214, 52 248',
          'C 58 274, 82 284, 98 270',
          'C 80 264, 72 246, 80 226',
          'C 88 206, 112 194, 138 198',
          'C 118 214, 108 242, 112 272',
          'C 116 300, 128 320, 140 330',
          'L 164 212',
          'C 188 194, 212 184, 236 178 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      {/* Upper turned-back acanthus lining curl (primary metal) */}
      <path
        d={[
          'M 192 146',
          'C 154 146, 114 162, 88 188',
          'C 70 206, 62 232, 72 252',
          'C 82 242, 86 226, 98 214',
          'C 116 196, 146 186, 184 182 Z',
        ].join(' ')}
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW * 0.9}
        strokeLinejoin="round"
      />

      {/* Mid flanking cascading leaf curl (outer colour) */}
      <path
        d={[
          'M 136 224',
          'C 96 238, 62 274, 56 322',
          'C 52 356, 70 388, 102 396',
          'C 118 400, 128 390, 124 376',
          'C 104 374, 92 358, 94 336',
          'C 96 312, 116 296, 136 290 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      {/* Mid turned-back inner lining (primary metal) */}
      <path
        d={[
          'M 124 252',
          'C 94 268, 76 298, 74 330',
          'C 73 352, 84 372, 102 380',
          'C 92 362, 92 338, 102 318',
          'C 110 302, 122 290, 134 282 Z',
        ].join(' ')}
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW * 0.85}
        strokeLinejoin="round"
      />

      {/* Lower tapering acanthus tail curl (outer colour + metal tip) */}
      <path
        d={[
          'M 132 326',
          'C 104 344, 86 380, 96 416',
          'C 104 440, 128 452, 152 444',
          'C 138 432, 134 414, 142 396',
          'C 148 382, 158 372, 166 364 Z',
        ].join(' ')}
        fill={outer.fill}
        stroke={outer.stroke}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      <path
        d="M 122 362 C 108 380, 104 404, 114 424 C 124 434, 138 438, 146 436 C 134 424, 132 406, 138 388 Z"
        fill={inner.fill}
        stroke={inner.stroke}
        strokeWidth={strokeW * 0.85}
        strokeLinejoin="round"
      />

      {/* Crisp engraved acanthus leaf rib veins */}
      <path
        d={[
          'M 186 158 C 148 164, 112 182, 86 212',
          'M 116 266 C 92 288, 80 318, 84 352',
          'M 126 376 C 118 394, 118 412, 128 426',
        ].join(' ')}
        fill="none"
        stroke={outer.detailStroke}
        strokeWidth={1.1}
        strokeOpacity={0.65}
        strokeLinecap="round"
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
 * Dignified closed steel steekhelm (tilting helmet) with 6-twist torse (wrong).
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

  const rivetFill =
    renderMode === 'color'
      ? '#D4A024'
      : renderMode === 'seal-gold'
        ? '#FFF0BE'
        : SEAL_INK_FG;

  const helmetStroke =
    renderMode === 'seal-gold' ? '#2E1F05' : renderMode === 'seal-ink' ? SEAL_INK_FG : ARCHIVAL_INK;

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* Contoured gorget / neck guard resting cleanly on the shield rim */}
      <path
        d="M 206 184 C 218 196, 234 202, 250 202 C 266 202, 282 196, 294 184 L 284 166 L 216 166 Z"
        fill={steelDarkFill}
        stroke={helmetStroke}
        strokeWidth={1.8}
      />
      {/* Lower chin & neck plate */}
      <path
        d="M 214 148 L 212 178 C 224 190, 238 194, 250 194 C 262 194, 276 190, 288 178 L 286 148 Z"
        fill={steelFill}
        stroke={helmetStroke}
        strokeWidth={1.9}
      />
      {/* Main domed skull & pointed tilting visor */}
      <path
        d={[
          'M 210 144',
          'C 208 122, 224 106, 250 106',
          'C 276 106, 292 122, 290 144',
          'L 285 154',
          'C 272 161, 259 164, 250 165',
          'C 241 164, 228 161, 215 154 Z',
        ].join(' ')}
        fill={steelFill}
        stroke={helmetStroke}
        strokeWidth={2.0}
      />
      {/* Sinister shading facet on helmet dome */}
      <path
        d="M 250 106 C 276 106, 292 122, 290 144 L 285 154 C 272 161, 259 164, 250 165 Z"
        fill={steelDarkFill}
        fillOpacity={renderMode === 'seal-ink' ? 0.55 : 0.4}
      />
      {/* Central vertical helmet keel ridge */}
      <line x1={250} y1={108} x2={250} y2={192} stroke={helmetStroke} strokeWidth={1.6} />

      {/* Horizontal ocularium / visor sight slit */}
      <path
        d="M 218 145 C 230 149, 240 150, 250 150 C 260 150, 270 149, 282 145 L 280 150 C 269 154, 259 155, 250 155 C 241 155, 231 154, 220 150 Z"
        fill={helmetStroke}
      />

      {/* Subtle breathing apertures (breaths) on visor cheeks */}
      {[-22, -14, 14, 22].map((dx, i) => (
        <line
          key={i}
          x1={250 + dx}
          y1={162}
          x2={250 + dx}
          y2={170}
          stroke={helmetStroke}
          strokeWidth={1.5}
        />
      ))}

      {/* Decorative brass/gold collar rivets along gorget rim */}
      {[-30, -18, -6, 6, 18, 30].map((dx, i) => (
        <circle
          key={`riv-${i}`}
          cx={250 + dx}
          cy={186 + (Math.abs(dx) < 12 ? 3 : Math.abs(dx) < 24 ? 1 : -2)}
          r={2.1}
          fill={rivetFill}
          stroke={helmetStroke}
          strokeWidth={0.9}
        />
      ))}

      {/* Ornamental medallion pendant at center of collar */}
      <circle cx={250} cy={196} r={5.2} fill={rivetFill} stroke={helmetStroke} strokeWidth={1.4} />
      <circle cx={250} cy={196} r={2} fill={helmetStroke} />

      {/* 6-twist Heraldic Torse (Wrong) alternating Metal and Colour */}
      <g>
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const x = 211 + idx * 13;
          const isMetalTwist = idx % 2 === 0;
          const twistSurf = isMetalTwist ? inner : outer;
          return (
            <path
              key={`twist-${idx}`}
              d={`M ${x} 113 C ${x + 3} 102, ${x + 12} 102, ${x + 15} 112 C ${x + 12} 119, ${x + 3} 119, ${x} 113 Z`}
              fill={twistSurf.fill}
              stroke={helmetStroke}
              strokeWidth={1.6}
            />
          );
        })}
      </g>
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
 * Full Helmteken (Crest) rising from the torse:
 * Pair of graceful heraldic wings (vlucht) framing the crest charge.
 */
export function HeraldicCrest({
  crestCharge,
  chargeColor,
  colour,
  metal,
  renderMode,
  idPrefix,
}: CrestProps) {
  const wingOuter = resolveSurface(colour, renderMode, 'mantlingOuter', idPrefix);
  const wingInner = resolveSurface(metal, renderMode, 'mantlingInner', idPrefix);
  const chargeSurf = resolveSurface(chargeColor, renderMode, 'charge', idPrefix);

  const renderWing = (mirror: boolean) => (
    <g transform={mirror ? 'translate(500, 0) scale(-1, 1)' : undefined}>
      {/* Sweeping stylized heraldic wing */}
      <path
        d={[
          'M 232 104',
          'C 206 98, 180 74, 174 44',
          'C 172 32, 178 22, 186 20',
          'C 188 30, 194 36, 202 38',
          'C 192 42, 188 50, 196 56',
          'C 204 58, 210 58, 214 58',
          'C 204 64, 202 72, 210 76',
          'C 218 78, 224 78, 228 80',
          'C 220 86, 220 94, 228 98 Z',
        ].join(' ')}
        fill={mirror ? wingInner.fill : wingOuter.fill}
        stroke={wingOuter.stroke}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Feather engraving ribs */}
      <path
        d="M 183 34 C 194 46, 210 62, 226 86 M 192 52 C 204 62, 216 74, 228 92"
        fill="none"
        stroke={mirror ? wingInner.detailStroke : wingOuter.detailStroke}
        strokeWidth={1.1}
        strokeOpacity={0.6}
      />
    </g>
  );

  return (
    <g>
      {renderWing(false)}
      {renderWing(true)}
      {/* Rising crest charge centered proudly between the wings */}
      <g transform="translate(250, 66) scale(0.76)">
        <HeraldicChargeGlyph
          charge={crestCharge}
          fill={chargeSurf.fill}
          stroke={chargeSurf.stroke}
          detailStroke={chargeSurf.detailStroke}
          highlight={chargeSurf.highlight}
          renderMode={renderMode}
        />
      </g>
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
 * Flowing folded archival heraldic scroll ribbon below the shield.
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

  const { colour, metal } = resolveMantlingTinctures(config);
  const colourVisual = getTinctureVisual(colour);
  const metalVisual = getTinctureVisual(metal);

  let ribbonFill = colourVisual.hex;
  let ribbonFoldFill = colourVisual.darkHex;
  let ribbonStroke = ARCHIVAL_INK;
  let borderAccent = metalVisual.hex;
  let textColor = metalVisual.hex;

  if (renderMode === 'seal-gold') {
    ribbonFill = `url(#${idPrefix}-gold-field-dark)`;
    ribbonFoldFill = '#221805';
    ribbonStroke = '#D9AF52';
    borderAccent = '#F3D47E';
    textColor = '#FBE8AC';
  } else if (renderMode === 'seal-ink') {
    ribbonFill = SEAL_INK_BG;
    ribbonFoldFill = '#D7CFC0';
    ribbonStroke = SEAL_INK_FG;
    borderAccent = SEAL_INK_FG;
    textColor = SEAL_INK_FG;
  }

  // Adaptive typography scale so long mottos stay sharp and never overflow the scroll
  const upperMotto = trimmed.toUpperCase();
  const len = upperMotto.length;
  const fontSize = len > 34 ? 10.5 : len > 26 ? 12 : len > 19 ? 13.5 : 15;
  const letterSpacing = len > 28 ? '0.07em' : len > 20 ? '0.11em' : '0.15em';

  return (
    <g transform={`translate(0, ${yOffset})`} strokeLinejoin="round" strokeLinecap="round">
      {/* Left & Right forked swallowtail ends behind the main scroll */}
      <path
        d="M 52 503 L 106 503 L 106 537 L 52 537 L 68 520 Z"
        fill={ribbonFill}
        stroke={ribbonStroke}
        strokeWidth={1.7}
      />
      <path
        d="M 448 503 L 394 503 L 394 537 L 448 537 L 432 520 Z"
        fill={ribbonFill}
        stroke={ribbonStroke}
        strokeWidth={1.7}
      />

      {/* Folded underside shadow gussets */}
      <path
        d="M 92 503 L 114 495 L 114 529 L 92 537 Z"
        fill={ribbonFoldFill}
        stroke={ribbonStroke}
        strokeWidth={1.6}
      />
      <path
        d="M 408 503 L 386 495 L 386 529 L 408 537 Z"
        fill={ribbonFoldFill}
        stroke={ribbonStroke}
        strokeWidth={1.6}
      />

      {/* Graceful arched foreground scroll banner */}
      <path
        d={[
          'M 92 496',
          'Q 250 512 408 496',
          'L 408 534',
          'Q 250 550 92 534',
          'Z',
        ].join(' ')}
        fill={ribbonFill}
        stroke={ribbonStroke}
        strokeWidth={1.9}
      />

      {/* Fine inner ornamental border rule */}
      <path
        d={[
          'M 97 501',
          'Q 250 516 403 501',
          'L 403 529',
          'Q 250 544 97 529',
          'Z',
        ].join(' ')}
        fill="none"
        stroke={borderAccent}
        strokeWidth={0.95}
        strokeOpacity={0.75}
      />

      {/* Curved text path along the center of the banner */}
      <defs>
        <path id={`${idPrefix}-motto-arc`} d="M 104 520 Q 250 535 396 520" />
      </defs>

      <text
        fill={textColor}
        fontSize={fontSize}
        fontWeight={600}
        letterSpacing={letterSpacing}
        fontFamily="var(--font-display), 'Cinzel', 'Cormorant Garamond', Georgia, 'Times New Roman', serif"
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
