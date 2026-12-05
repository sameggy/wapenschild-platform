'use client';

import React, { useId } from 'react';
import type { CoatOfArmsConfig, RenderMode } from '@/types/heraldry';
import {
  ARCHIVAL_INK,
  SEAL_GOLD_BG,
  SEAL_INK_BG,
  SEAL_INK_FG,
  resolveMantlingTinctures,
  resolveSurface,
} from './palette';
import { SHIELD_GEOMETRIES, getChargePlacements } from './shieldPaths';
import { ShieldDivision } from './divisions';
import { ShieldOrdinary } from './ordinaries';
import { HeraldicChargeGlyph } from './charges';
import {
  HeraldicCrest,
  HeraldicMantling,
  MottoRibbon,
  TiltingHelmet,
} from './ornaments';

export interface CoatOfArmsSvgProps {
  config: CoatOfArmsConfig;
  renderMode?: RenderMode;
  className?: string;
  id?: string;
  showSubtitle?: boolean;
  blazonText?: string;
  ref?: React.Ref<SVGSVGElement>;
}

/**
 * Museum-grade archival vector Coat of Arms SVG renderer.
 * Supports all 4 shield shapes, 6 divisions, 8 ordinaries, 18 hand-crafted charges,
 * 4 charge layouts, full external ornaments (steekhelm, wrong, dekkleden, vlucht + helmteken,
 * wapenspreuklint), and 3 render modes ('color', 'seal-gold', 'seal-ink').
 */
export function CoatOfArmsSvg({
  config,
  renderMode = 'color',
  className,
  id,
  showSubtitle = false,
  blazonText,
  ref,
}: CoatOfArmsSvgProps) {
  const rawUid = useId();
  // Sanitize React useId() so SVG url(#...) references remain valid in standalone exports
  const uid = `wa-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const shieldGeom = SHIELD_GEOMETRIES[config.shieldShape] ?? SHIELD_GEOMETRIES.french;
  const { colour: mantlingColour, metal: mantlingMetal } = resolveMantlingTinctures(config);
  const placements = getChargePlacements(config);

  const hasMotto = Boolean(config.showMotto && config.motto && config.motto.trim().length > 0);
  const showHelmet = config.ornaments === 'helmet' || config.ornaments === 'full';
  const showCrest = config.ornaments === 'full';

  // Optical framing transform inside unified 0 0 500 580 viewBox
  let groupTransform: string | undefined;
  let mottoYOffset = 0;

  if (renderMode === 'seal-gold') {
    // Frame neatly inside the circular antique gold signet medallion (center 250, 286)
    if (showCrest) {
      groupTransform = 'translate(250, 286) scale(0.71) translate(-250, -296)';
    } else if (showHelmet) {
      groupTransform = 'translate(250, 286) scale(0.76) translate(-250, -328)';
    } else {
      groupTransform = 'translate(250, 286) scale(0.92) translate(-250, -352)';
      mottoYOffset = -4;
    }
  } else {
    if (config.ornaments === 'none') {
      if (hasMotto) {
        groupTransform = 'translate(250, 250) scale(1.16) translate(-250, -338)';
        mottoYOffset = -2;
      } else {
        groupTransform = 'translate(250, 284) scale(1.28) translate(-250, -338)';
      }
    } else if (config.ornaments === 'helmet') {
      groupTransform = hasMotto ? 'translate(0, 18)' : 'translate(0, 34)';
    } else {
      // ornaments === 'full'
      groupTransform = hasMotto ? 'translate(0, 2)' : 'translate(0, 20)';
    }
  }

  const shieldOutlineColor =
    renderMode === 'seal-gold'
      ? '#E7C266'
      : renderMode === 'seal-ink'
        ? SEAL_INK_FG
        : ARCHIVAL_INK;

  const titleText = config.familyName?.trim()
    ? `Familiewapen ${config.familyName.trim()}`
    : 'Familiewapen';

  const descText =
    blazonText?.trim() ||
    `Heraldisch familiewapen${config.familyName ? ` van ${config.familyName}` : ''}`;

  const subtitleLabel = config.familyName?.trim()
    ? config.foundedYear?.trim()
      ? `${config.familyName.trim().toUpperCase()}  •  EST. ${config.foundedYear.trim()}`
      : config.familyName.trim().toUpperCase()
    : '';

  const sealLegend = config.familyName?.trim()
    ? `FAMILIEWAPEN  •  ${config.familyName.trim().toUpperCase()}`
    : 'WAPENATELIER  •  SIGILLUM';

  return (
    <svg
      ref={ref}
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 580"
      role="img"
      aria-label={titleText}
      className={className}
      data-render-mode={renderMode}
    >
      <title>{titleText}</title>
      <desc>{descText}</desc>

      <defs>
        {/* Active Shield Clip Path */}
        <clipPath id={`${uid}-shield-clip`}>
          <path d={shieldGeom.path} />
        </clipPath>

        {/* Subtle Archival Gouache / Enamel Lighting Overlay for Color Mode */}
        <radialGradient id={`${uid}-shield-sheen`} cx="36%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#120E0A" stopOpacity="0.15" />
        </radialGradient>

        {/* Metallic Steel Gradients for the Tilting Helmet (Steekhelm) */}
        <linearGradient id={`${uid}-steel-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2F0EB" />
          <stop offset="32%" stopColor="#C8C4BC" />
          <stop offset="68%" stopColor="#8E8B84" />
          <stop offset="100%" stopColor="#56544F" />
        </linearGradient>
        <linearGradient id={`${uid}-steel-shadow`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A6A29A" />
          <stop offset="55%" stopColor="#6E6B65" />
          <stop offset="100%" stopColor="#3B3936" />
        </linearGradient>

        {/* Antique Gold Signet / Wax Seal Gradients (seal-gold mode) */}
        <radialGradient id={`${uid}-seal-backdrop`} cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#262E3D" />
          <stop offset="65%" stopColor={SEAL_GOLD_BG} />
          <stop offset="100%" stopColor="#0D1017" />
        </radialGradient>
        <linearGradient id={`${uid}-gold-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E29A" />
          <stop offset="35%" stopColor="#D4A024" />
          <stop offset="70%" stopColor="#9C7114" />
          <stop offset="100%" stopColor="#E6BE58" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-raised`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FFF0BC" />
          <stop offset="35%" stopColor="#E4B84A" />
          <stop offset="78%" stopColor="#B8881C" />
          <stop offset="100%" stopColor="#8C620D" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-mid`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6A93B" />
          <stop offset="55%" stopColor="#9C7217" />
          <stop offset="100%" stopColor="#6B4B0A" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-field-light`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5C4516" />
          <stop offset="100%" stopColor="#38290C" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-field-mid`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#463412" />
          <stop offset="100%" stopColor="#291E09" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-field-dark`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2A241A" />
          <stop offset="100%" stopColor="#161411" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-field-deep`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1F1C18" />
          <stop offset="100%" stopColor="#100F0E" />
        </linearGradient>

        {/* Petra Sancta Authentic Heraldic Engraving Hatching Patterns (seal-ink mode) */}
        {/* Goud (Or): fine stippled dots */}
        <pattern id={`${uid}-hatch-dots`} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill={SEAL_INK_BG} />
          <circle cx="2" cy="2" r="0.95" fill={SEAL_INK_FG} />
          <circle cx="5.5" cy="5.5" r="0.95" fill={SEAL_INK_FG} />
        </pattern>
        {/* Keel (Gules): crisp vertical engraving lines */}
        <pattern id={`${uid}-hatch-vertical`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={SEAL_INK_BG} />
          <line x1="2.5" y1="0" x2="2.5" y2="5" stroke={SEAL_INK_FG} strokeWidth="0.95" />
        </pattern>
        {/* Azuur (Azure): crisp horizontal engraving lines */}
        <pattern id={`${uid}-hatch-horizontal`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={SEAL_INK_BG} />
          <line x1="0" y1="2.5" x2="5" y2="2.5" stroke={SEAL_INK_FG} strokeWidth="0.95" />
        </pattern>
        {/* Sinopel (Vert): diagonal bend engraving lines */}
        <pattern id={`${uid}-hatch-bend`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={SEAL_INK_BG} />
          <path d="M -1 5 L 5 -1 M 1 7 L 7 1" stroke={SEAL_INK_FG} strokeWidth="0.95" />
        </pattern>
        {/* Purper (Purpure): diagonal bend-sinister engraving lines */}
        <pattern id={`${uid}-hatch-bend-sinister`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={SEAL_INK_BG} />
          <path d="M -1 1 L 5 7 M 1 -1 L 7 5" stroke={SEAL_INK_FG} strokeWidth="0.95" />
        </pattern>
        {/* Sabel (Sable): dense archival crosshatch */}
        <pattern id={`${uid}-hatch-crosshatch`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={SEAL_INK_BG} />
          <line x1="2.5" y1="0" x2="2.5" y2="5" stroke={SEAL_INK_FG} strokeWidth="0.95" />
          <line x1="0" y1="2.5" x2="5" y2="2.5" stroke={SEAL_INK_FG} strokeWidth="0.95" />
        </pattern>
        {/* Copperplate woodcut shading for mantling & helmet shadows in seal-ink mode */}
        <pattern id={`${uid}-hatch-engraved`} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
          <rect width="4.5" height="4.5" fill={SEAL_INK_BG} />
          <path d="M -1 4.5 L 4.5 -1" stroke={SEAL_INK_FG} strokeWidth="1.05" />
        </pattern>

        {/* Circular Legend Arc for Seal-Gold Medallion */}
        {renderMode === 'seal-gold' && (
          <path
            id={`${uid}-seal-arc-top`}
            d="M 44 286 A 206 206 0 0 1 456 286"
          />
        )}
      </defs>

      {/* SEAL-INK ARCHIVAL EX-LIBRIS FRAME BACKDROP */}
      {renderMode === 'seal-ink' && (
        <g>
          <rect
            x="10"
            y="10"
            width="480"
            height="560"
            rx="8"
            fill={SEAL_INK_BG}
            stroke={SEAL_INK_FG}
            strokeWidth="2"
          />
          <rect
            x="18"
            y="18"
            width="464"
            height="544"
            rx="4"
            fill="none"
            stroke={SEAL_INK_FG}
            strokeWidth="0.85"
            strokeDasharray="4 2"
            strokeOpacity="0.65"
          />
        </g>
      )}

      {/* SEAL-GOLD EMBOSSED SIGNET MEDALLION BACKDROP */}
      {renderMode === 'seal-gold' && (
        <g>
          {/* Outer embossed gold bezel */}
          <circle
            cx="250"
            cy="286"
            r="238"
            fill={`url(#${uid}-seal-backdrop)`}
            stroke={`url(#${uid}-gold-rim)`}
            strokeWidth="7"
          />
          {/* Beaded inner ring */}
          <circle
            cx="250"
            cy="286"
            r="224"
            fill="none"
            stroke="#D9AF52"
            strokeWidth="1.6"
            strokeDasharray="2 5.5"
            strokeLinecap="round"
          />
          {/* Inner engraved border framing the crest */}
          <circle
            cx="250"
            cy="286"
            r="194"
            fill="none"
            stroke="#C99B38"
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />
          {/* Engraved circular top legend */}
          <text
            fill="#E7C266"
            fontSize="12.5"
            fontWeight="600"
            letterSpacing="0.24em"
            fontFamily="var(--font-display), 'Cinzel', 'Cormorant Garamond', Georgia, serif"
          >
            <textPath
              href={`#${uid}-seal-arc-top`}
              startOffset="50%"
              textAnchor="middle"
            >
              {sealLegend}
            </textPath>
          </text>
        </g>
      )}

      {/* MAIN COAT OF ARMS ACHIEVEMENT GROUP */}
      <g transform={groupTransform}>
        {/* 1. External Mantling (Dekkleden) — sits gracefully behind helmet & shield */}
        {showHelmet && (
          <HeraldicMantling
            colour={mantlingColour}
            metal={mantlingMetal}
            renderMode={renderMode}
            idPrefix={uid}
          />
        )}

        {/* 2. Crest (Helmteken + Vlucht) — sits atop the torse when ornaments === 'full' */}
        {showCrest && (
          <HeraldicCrest
            crestCharge={config.crestCharge ?? config.mainCharge}
            chargeColor={config.chargeColor}
            colour={mantlingColour}
            metal={mantlingMetal}
            renderMode={renderMode}
            idPrefix={uid}
          />
        )}

        {/* 3. Tilting Helmet (Steekhelm) & 6-twist Torse (Wrong) */}
        {showHelmet && (
          <TiltingHelmet
            colour={mantlingColour}
            metal={mantlingMetal}
            renderMode={renderMode}
            idPrefix={uid}
          />
        )}

        {/* 4. Clipped Shield Interior: Field Divisions, Ordinary, Charges & Gouache Sheen */}
        <g clipPath={`url(#${uid}-shield-clip)`}>
          <ShieldDivision
            division={config.division}
            fieldColor={config.fieldColor}
            secondaryFieldColor={config.secondaryFieldColor}
            renderMode={renderMode}
            idPrefix={uid}
          />

          <ShieldOrdinary
            ordinary={config.ordinary}
            ordinaryColor={config.ordinaryColor}
            fallbackColor={config.chargeColor}
            renderMode={renderMode}
            idPrefix={uid}
          />

          {/* Charges positioned cleanly according to layout, shape & active ordinary */}
          {placements.map((item, idx) => {
            const chargeSurface = resolveSurface(
              item.tincture,
              renderMode,
              'charge',
              uid
            );
            return (
              <g
                key={`${item.charge}-${idx}`}
                transform={`translate(${item.x}, ${item.y}) scale(${item.scale})${
                  item.rotation ? ` rotate(${item.rotation})` : ''
                }`}
              >
                <HeraldicChargeGlyph
                  charge={item.charge}
                  fill={chargeSurface.fill}
                  stroke={chargeSurface.stroke}
                  detailStroke={chargeSurface.detailStroke}
                  highlight={chargeSurface.highlight}
                  renderMode={renderMode}
                />
              </g>
            );
          })}

          {/* Subtle archival enamel lighting bevel (color mode only) */}
          {renderMode === 'color' && (
            <path d={shieldGeom.path} fill={`url(#${uid}-shield-sheen)`} />
          )}
        </g>

        {/* 5. Shield Inner Highlight Rim & Crisp Engraved Outer Contour */}
        <path
          d={shieldGeom.innerRimPath}
          fill="none"
          stroke={renderMode === 'seal-gold' ? '#F3D278' : '#FFFFFF'}
          strokeWidth={renderMode === 'seal-ink' ? 0.9 : 1.3}
          strokeOpacity={renderMode === 'seal-ink' ? 0 : renderMode === 'seal-gold' ? 0.35 : 0.28}
        />
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={shieldOutlineColor}
          strokeWidth={renderMode === 'seal-gold' ? 3.2 : 3.0}
          strokeLinejoin="round"
        />

        {/* 6. Motto Scroll Ribbon (Wapenspreuklint) */}
        {hasMotto && (
          <MottoRibbon
            motto={config.motto}
            config={config}
            renderMode={renderMode}
            idPrefix={uid}
            yOffset={mottoYOffset}
          />
        )}
      </g>

      {/* Optional Engraved Archival Family Subtitle */}
      {showSubtitle && subtitleLabel && (
        <text
          x="250"
          y={renderMode === 'seal-gold' ? 556 : 566}
          textAnchor="middle"
          fill={
            renderMode === 'seal-gold'
              ? '#D4A024'
              : renderMode === 'seal-ink'
                ? SEAL_INK_FG
                : '#4A433B'
          }
          fontSize="13"
          fontWeight="600"
          letterSpacing="0.22em"
          fontFamily="var(--font-display), 'Cinzel', 'Cormorant Garamond', Georgia, serif"
        >
          {subtitleLabel}
        </text>
      )}
    </svg>
  );
}
