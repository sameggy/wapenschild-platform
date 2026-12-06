'use client';

import React, { useId } from 'react';
import { useLocale, type Locale } from '@/lib/i18n';
import type { CoatOfArmsConfig, RenderMode } from '@/types/heraldry';
import {
  ARCHIVAL_INK,
  SEAL_GOLD_BG,
  SEAL_INK_BG,
  SEAL_INK_FG,
  resolveCrestTincture,
  resolveDisplayMotto,
  resolveMantlingTinctures,
  resolveSurface,
} from './palette';
import { SHIELD_BOX, SHIELD_GEOMETRIES, getChargePlacements } from './shieldPaths';
import { ShieldDivision } from './divisions';
import { ShieldOrdinary } from './ordinaries';
import { BaseAnchoredTripleMount, HeraldicChargeGlyph } from './charges';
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
  locale?: Locale;
  ref?: React.Ref<SVGSVGElement>;
}

/**
 * Museum-grade Flemish-Dutch archival vector Coat of Arms SVG renderer.
 * Supports all 4 shield shapes, 6 divisions, 8 ordinaries, 19 hand-crafted charges
 * (including layered peony, faceted star-8, and dramatic base-anchored triple-mount),
 * 5 charge layouts (including classic chief-triad), full external ornaments
 * (front-facing steel steekhelm, arched wrong, acanthus dekkleden, standalone helmteken,
 * curved wapenspreuklint), and 3 render modes ('color', 'seal-gold', 'seal-ink').
 */
export function CoatOfArmsSvg({
  config,
  renderMode = 'color',
  className,
  id,
  showSubtitle = false,
  blazonText,
  locale: explicitLocale,
  ref,
}: CoatOfArmsSvgProps) {
  const { locale: activeLocale } = useLocale();
  const effectiveLocale = explicitLocale ?? activeLocale;
  const isEn = effectiveLocale === 'en';
  const rawUid = useId();
  // Sanitize React useId() so SVG url(#...) references remain valid in standalone exports
  const uid = `wa-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const shieldGeom = SHIELD_GEOMETRIES[config.shieldShape] ?? SHIELD_GEOMETRIES.french;
  const { colour: mantlingColour, metal: mantlingMetal } = resolveMantlingTinctures(config);
  const crestCharge = config.crestCharge ?? config.mainCharge;
  const crestTincture = resolveCrestTincture(config);
  const placements = getChargePlacements(config);

  const displayMotto = resolveDisplayMotto(config);
  const hasMotto = Boolean(config.showMotto && displayMotto.length > 0);
  const showHelmet = config.ornaments === 'helmet' || config.ornaments === 'full';
  const showCrest = config.ornaments === 'full';
  const showChiefTriadLine =
    config.chargeLayout === 'chief-triad' && config.ordinary !== 'chief';

  // Optical framing transform inside unified 0 0 500 580 viewBox
  let groupTransform: string | undefined;
  let mottoYOffset = 0;

  if (renderMode === 'seal-gold') {
    // Frame neatly inside the circular antique gold signet medallion (center 250, 286)
    if (showCrest) {
      groupTransform = 'translate(250, 286) scale(0.70) translate(-250, -296)';
    } else if (showHelmet) {
      groupTransform = 'translate(250, 286) scale(0.75) translate(-250, -328)';
    } else {
      groupTransform = 'translate(250, 286) scale(0.90) translate(-250, -352)';
      mottoYOffset = -4;
    }
  } else {
    if (config.ornaments === 'none') {
      if (hasMotto) {
        groupTransform = 'translate(250, 268) scale(1.12) translate(-250, -360)';
        mottoYOffset = -2;
      } else {
        groupTransform = 'translate(250, 286) scale(1.28) translate(-250, -338)';
      }
    } else if (config.ornaments === 'helmet') {
      groupTransform = hasMotto ? 'translate(0, 14)' : 'translate(0, 32)';
    } else {
      // ornaments === 'full'
      groupTransform = hasMotto ? 'translate(0, 2)' : 'translate(0, 18)';
    }
  }

  const shieldOutlineColor =
    renderMode === 'seal-gold'
      ? '#E7C266'
      : renderMode === 'seal-ink'
        ? SEAL_INK_FG
        : ARCHIVAL_INK;

  const titleText = config.familyName?.trim()
    ? isEn
      ? `Coat of Arms of ${config.familyName.trim()}`
      : `Familiewapen ${config.familyName.trim()}`
    : isEn
      ? 'Family Coat of Arms'
      : 'Familiewapen';

  const descText =
    blazonText?.trim() ||
    (isEn
      ? `Heraldic coat of arms${config.familyName ? ` of ${config.familyName}` : ''}`
      : `Heraldisch familiewapen${config.familyName ? ` van ${config.familyName}` : ''}`);

  const subtitleLabel = config.familyName?.trim()
    ? config.foundedYear?.trim()
      ? `${config.familyName.trim().toUpperCase()}  •  EST. ${config.foundedYear.trim()}`
      : config.familyName.trim().toUpperCase()
    : '';

  const sealLegend = config.familyName?.trim()
    ? isEn
      ? `COAT OF ARMS  •  ${config.familyName.trim().toUpperCase()}`
      : `FAMILIEWAPEN  •  ${config.familyName.trim().toUpperCase()}`
    : 'ARMORIAL  •  SIGILLUM';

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

        {/* Subtle Cool Metallic Heraldic Silver Gradient (never flat grey) */}
        <linearGradient id={`${uid}-silver-grad`} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#F6F7F9" />
          <stop offset="48%" stopColor="#EAECEF" />
          <stop offset="100%" stopColor="#D3D8E0" />
        </linearGradient>

        {/* Subtle Warm Metallic Heraldic Gold Gradient */}
        <linearGradient id={`${uid}-gold-grad`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ECCE67" />
          <stop offset="48%" stopColor="#D4A72C" />
          <stop offset="100%" stopColor="#B68A1B" />
        </linearGradient>

        {/* Subtle Archival Gouache / Enamel Lighting Overlay for Color Mode */}
        <radialGradient id={`${uid}-shield-sheen`} cx="35%" cy="22%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#0E1525" stopOpacity="0.12" />
        </radialGradient>

        {/* Brushed Metallic Steel Gradients for the Tilting Helmet (Steekhelm) */}
        <linearGradient id={`${uid}-steel-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3F5F8" />
          <stop offset="32%" stopColor="#D4D9E1" />
          <stop offset="68%" stopColor="#A2AAB7" />
          <stop offset="100%" stopColor="#727A87" />
        </linearGradient>
        <linearGradient id={`${uid}-steel-shadow`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#AEB6C2" />
          <stop offset="55%" stopColor="#7B8492" />
          <stop offset="100%" stopColor="#464D58" />
        </linearGradient>

        {/* Antique Gold Signet / Wax Seal Gradients (seal-gold mode) */}
        <radialGradient id={`${uid}-seal-backdrop`} cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#232B3B" />
          <stop offset="65%" stopColor={SEAL_GOLD_BG} />
          <stop offset="100%" stopColor="#0B0F17" />
        </radialGradient>
        <linearGradient id={`${uid}-gold-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E29A" />
          <stop offset="35%" stopColor="#D4A72C" />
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
            rx="6"
            fill={SEAL_INK_BG}
            stroke={SEAL_INK_FG}
            strokeWidth="1.8"
          />
          <rect
            x="18"
            y="18"
            width="464"
            height="544"
            rx="3"
            fill="none"
            stroke={SEAL_INK_FG}
            strokeWidth="0.8"
            strokeDasharray="4 2"
            strokeOpacity="0.6"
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
            fontFamily="var(--font-serif), 'Newsreader', Georgia, 'Times New Roman', serif"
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

        {/* 2. Standalone Crest (Helmteken) — rises cleanly atop the torse when ornaments === 'full' */}
        {showCrest && (
          <HeraldicCrest
            crestCharge={crestCharge}
            chargeColor={crestTincture}
            colour={mantlingColour}
            metal={mantlingMetal}
            renderMode={renderMode}
            idPrefix={uid}
          />
        )}

        {/* 3. Clipped Shield Interior: Field Divisions, Ordinary, Chief Line, Charges & Enamel Sheen */}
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

          {/* Subtle horizontal chief partition line at ~31% height for chief-triad composition */}
          {showChiefTriadLine && (
            <line
              x1={SHIELD_BOX.left - 8}
              y1={SHIELD_BOX.chiefTriadY}
              x2={SHIELD_BOX.right + 8}
              y2={SHIELD_BOX.chiefTriadY}
              stroke={shieldOutlineColor}
              strokeWidth={1.6}
              strokeOpacity={renderMode === 'color' ? 0.72 : 0.85}
            />
          )}

          {/* Charges positioned cleanly according to layout, shape & active ordinary */}
          {placements.map((item, idx) => {
            if (item.baseAnchored && item.charge === 'triple-mount') {
              return (
                <BaseAnchoredTripleMount
                  key={`${item.charge}-anchored-${idx}`}
                  tincture={item.tincture}
                  renderMode={renderMode}
                  idPrefix={uid}
                  shieldShape={config.shieldShape}
                  hasChiefAbove={item.hasChiefAbove}
                />
              );
            }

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
                  tincture={item.tincture}
                />
              </g>
            );
          })}

          {/* Subtle archival enamel lighting bevel (color mode only) */}
          {renderMode === 'color' && (
            <path d={shieldGeom.path} fill={`url(#${uid}-shield-sheen)`} />
          )}
        </g>

        {/* 4. Shield Inner Highlight Rim & Crisp Engraved Outer Contour */}
        <path
          d={shieldGeom.innerRimPath}
          fill="none"
          stroke={renderMode === 'seal-gold' ? '#F3D278' : '#FFFFFF'}
          strokeWidth={renderMode === 'seal-ink' ? 0.9 : 1.1}
          strokeOpacity={renderMode === 'seal-ink' ? 0 : renderMode === 'seal-gold' ? 0.3 : 0.18}
        />
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={shieldOutlineColor}
          strokeWidth={renderMode === 'seal-gold' ? 3.0 : 2.6}
          strokeLinejoin="round"
        />

        {/* 5. Front-Facing Tilting Helmet (Steekhelm) & Arched Torse — rests cleanly on top rim of shield */}
        {showHelmet && (
          <TiltingHelmet
            colour={mantlingColour}
            metal={mantlingMetal}
            renderMode={renderMode}
            idPrefix={uid}
          />
        )}

        {/* 6. Curved Motto Scroll Ribbon (Wapenspreuklint) */}
        {hasMotto && (
          <MottoRibbon
            motto={displayMotto}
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
          y={renderMode === 'seal-gold' ? 556 : 568}
          textAnchor="middle"
          fill={
            renderMode === 'seal-gold'
              ? '#D4A72C'
              : renderMode === 'seal-ink'
                ? SEAL_INK_FG
                : '#4B5563'
          }
          fontSize="12.5"
          fontWeight="600"
          letterSpacing="0.22em"
          fontFamily="var(--font-serif), 'Newsreader', Georgia, 'Times New Roman', serif"
        >
          {subtitleLabel}
        </text>
      )}
    </svg>
  );
}
