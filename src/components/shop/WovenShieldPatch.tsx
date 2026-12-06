'use client';

import React, { useId } from 'react';
import {
  ARCHIVAL_INK,
  BaseAnchoredTripleMount,
  HeraldicChargeGlyph,
  SHIELD_BOX,
  SHIELD_GEOMETRIES,
  getChargePlacements,
  resolveSurface,
} from '@/components/heraldry';
import { ShieldDivision } from '@/components/heraldry/divisions';
import { ShieldOrdinary } from '@/components/heraldry/ordinaries';
import type { CoatOfArmsConfig, TinctureId } from '@/types/heraldry';

export interface WovenShieldPatchProps {
  config: CoatOfArmsConfig;
  /** Tunes outer contact recess for dark vs light garment fabrics */
  fabricTone?: 'dark' | 'light';
  /** Merrowed satin-stitch border thread tone ('auto' harmonizes with crest metals) */
  borderTone?: 'auto' | 'gold' | 'silver' | 'dark';
  className?: string;
  id?: string;
}

interface MerrowPalette {
  highlight: string;
  light: string;
  mid: string;
  deep: string;
  groove: string;
  innerTack: string;
}

const MERROW_PALETTES: Record<'gold' | 'silver' | 'dark', MerrowPalette> = {
  gold: {
    highlight: '#F6E299',
    light: '#E3C365',
    mid: '#C9A243',
    deep: '#94701C',
    groove: '#4F3708',
    innerTack: '#F4DF95',
  },
  silver: {
    highlight: '#F8FAFC',
    light: '#E5E8EE',
    mid: '#D5D8DE',
    deep: '#969DA9',
    groove: '#555C69',
    innerTack: '#FFFFFF',
  },
  dark: {
    highlight: '#7A8291',
    light: '#4C5361',
    mid: '#2E333E',
    deep: '#181B22',
    groove: '#080A0F',
    innerTack: '#9DA5B4',
  },
};

// Tightly framed viewBox around SHIELD_BOX with generous clearance for the raised merrowed rim
const PAD_X = 26;
const PAD_TOP = 26;
const PAD_BOTTOM = 30;
const PATCH_VIEWBOX = `${SHIELD_BOX.left - PAD_X} ${SHIELD_BOX.top - PAD_TOP} ${
  SHIELD_BOX.width + PAD_X * 2
} ${SHIELD_BOX.height + PAD_TOP + PAD_BOTTOM}`;

function resolveMerrowPalette(
  config: CoatOfArmsConfig,
  borderTone: WovenShieldPatchProps['borderTone']
): MerrowPalette {
  if (borderTone && borderTone !== 'auto') {
    return MERROW_PALETTES[borderTone];
  }

  const activeTinctures: Array<TinctureId | undefined> = [
    config.fieldColor,
    config.secondaryFieldColor,
    config.ordinaryColor,
    config.chargeColor,
    config.chiefChargeColor,
    config.chiefCenterChargeColor,
  ];

  if (activeTinctures.includes('goud')) {
    return MERROW_PALETTES.gold;
  }
  if (activeTinctures.includes('zilver')) {
    return MERROW_PALETTES.silver;
  }
  return MERROW_PALETTES.gold;
}

/**
 * Tactile woven / embroidered escutcheon shield patch for apparel mockups
 * (Heritage Cap front crown & Heritage Polo left chest).
 * Renders shield-only (no helmet, mantling, crest, or motto) framed tightly around
 * SHIELD_BOX with a raised merrowed satin-stitch rim and diagonal woven thread texture.
 */
export function WovenShieldPatch({
  config,
  fabricTone = 'dark',
  borderTone = 'auto',
  className,
  id,
}: WovenShieldPatchProps) {
  const rawUid = useId();
  const uid = `wsp-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Pure escutcheon shield only: explicitly strip ornaments and motto ribbon
  const shieldConfig: CoatOfArmsConfig = {
    ...config,
    ornaments: 'none',
    showMotto: false,
  };

  const shieldGeom =
    SHIELD_GEOMETRIES[shieldConfig.shieldShape] ?? SHIELD_GEOMETRIES.french;
  const placements = getChargePlacements(shieldConfig);
  const showChiefTriadLine =
    shieldConfig.chargeLayout === 'chief-triad' &&
    shieldConfig.ordinary !== 'chief';

  const merrow = resolveMerrowPalette(shieldConfig, borderTone);
  const isLightFabric = fabricTone === 'light';

  const label = shieldConfig.familyName?.trim()
    ? `Woven shield patch of ${shieldConfig.familyName.trim()}`
    : 'Woven heraldic shield patch';

  return (
    <svg
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={PATCH_VIEWBOX}
      role="img"
      aria-label={label}
      className={className}
      data-patch-shape={shieldGeom.id}
    >
      <title>{label}</title>

      <defs>
        {/* Active Shield Interior Clip Path */}
        <clipPath id={`${uid}-shield-clip`}>
          <path d={shieldGeom.path} />
        </clipPath>

        {/* Thread-Luster Heraldic Metal Gradients (referenced by resolveSurface) */}
        <linearGradient
          id={`${uid}-silver-grad`}
          x1="12%"
          y1="0%"
          x2="88%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#F3F5F8" />
          <stop offset="48%" stopColor="#E4E7ED" />
          <stop offset="100%" stopColor="#C8CED8" />
        </linearGradient>

        <linearGradient
          id={`${uid}-gold-grad`}
          x1="15%"
          y1="0%"
          x2="85%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#EED172" />
          <stop offset="48%" stopColor="#D2A531" />
          <stop offset="100%" stopColor="#AA801B" />
        </linearGradient>

        {/* Raised Merrowed Satin-Stitch Border Thread Gradient */}
        <linearGradient
          id={`${uid}-merrow-grad`}
          x1="10%"
          y1="4%"
          x2="90%"
          y2="96%"
        >
          <stop offset="0%" stopColor={merrow.light} />
          <stop offset="38%" stopColor={merrow.mid} />
          <stop offset="76%" stopColor={merrow.deep} />
          <stop offset="100%" stopColor={merrow.mid} />
        </linearGradient>

        {/* Directional Studio Light & Shadow Wrap for Merrowed Rim */}
        <linearGradient
          id={`${uid}-merrow-sheen`}
          x1="8%"
          y1="0%"
          x2="92%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
          <stop offset="34%" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="68%" stopColor="#080C15" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#080C15" stopOpacity="0.38" />
        </linearGradient>

        {/* Primary Diagonal Woven Twill / Satin-Stitch Thread Texture */}
        <pattern
          id={`${uid}-woven-twill`}
          width="5.6"
          height="5.6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-38)"
        >
          {/* Raised thread crown highlight */}
          <line
            x1="0"
            y1="1.15"
            x2="5.6"
            y2="1.15"
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeOpacity="0.15"
          />
          {/* Subtle mid-thread satin catch */}
          <line
            x1="0"
            y1="2.7"
            x2="5.6"
            y2="2.7"
            stroke="#FFFFFF"
            strokeWidth="0.5"
            strokeOpacity="0.05"
          />
          {/* Recessed thread valley groove */}
          <line
            x1="0"
            y1="4.35"
            x2="5.6"
            y2="4.35"
            stroke="#090D16"
            strokeWidth="1.35"
            strokeOpacity="0.2"
          />
        </pattern>

        {/* Secondary Cross-Grain Micro-Weave Stitch Interlocks */}
        <pattern
          id={`${uid}-woven-interlock`}
          width="13"
          height="13"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(52)"
        >
          <line
            x1="0"
            y1="3.2"
            x2="4.8"
            y2="3.2"
            stroke="#FFFFFF"
            strokeWidth="0.85"
            strokeOpacity="0.1"
          />
          <line
            x1="6.5"
            y1="9.8"
            x2="11.4"
            y2="9.8"
            stroke="#FFFFFF"
            strokeWidth="0.85"
            strokeOpacity="0.1"
          />
          <line
            x1="1.8"
            y1="6.5"
            x2="7.2"
            y2="6.5"
            stroke="#090D16"
            strokeWidth="0.9"
            strokeOpacity="0.12"
          />
          <line
            x1="8.2"
            y1="13"
            x2="13"
            y2="13"
            stroke="#090D16"
            strokeWidth="0.9"
            strokeOpacity="0.12"
          />
        </pattern>

        {/* Directional Top-Left Studio Lighting + Gentle Crown Wrap */}
        <linearGradient
          id={`${uid}-patch-lighting`}
          x1="8%"
          y1="4%"
          x2="92%"
          y2="96%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.17" />
          <stop offset="36%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="68%" stopColor="#090D16" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#090D16" stopOpacity="0.22" />
        </linearGradient>

        {/* Soft Woven Cushion / Pillow Dome Shading */}
        <radialGradient
          id={`${uid}-patch-dome`}
          cx="34%"
          cy="26%"
          r="74%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#080C15" stopOpacity="0.15" />
        </radialGradient>
      </defs>

      {/* 1. Grounded Fabric Contact Shadow & Stitched Seating Recess */}
      <path
        d={shieldGeom.path}
        transform="translate(1.5, 3.2)"
        fill="none"
        stroke="#060910"
        strokeWidth={28}
        strokeLinejoin="round"
        strokeOpacity={isLightFabric ? 0.16 : 0.4}
      />
      <path
        d={shieldGeom.path}
        fill="#14171F"
        stroke="#0B0E17"
        strokeWidth={27.5}
        strokeLinejoin="round"
        strokeOpacity={isLightFabric ? 0.24 : 0.56}
      />

      {/* 2. Raised Merrowed Satin-Stitch Outer Border (sits cleanly outside shield interior) */}
      <g>
        {/* Base merrowed cord body */}
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={`url(#${uid}-merrow-grad)`}
          strokeWidth={24}
          strokeLinejoin="round"
        />
        {/* Perpendicular overlock merrow stitch valley ticks */}
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={merrow.groove}
          strokeWidth={23}
          strokeDasharray="2.2 4.2"
          strokeLinecap="butt"
          strokeLinejoin="round"
          strokeOpacity={0.44}
        />
        {/* Alternating bright satin-thread crown glints */}
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={merrow.highlight}
          strokeWidth={19.5}
          strokeDasharray="1.8 4.6"
          strokeDashoffset={2.5}
          strokeLinecap="butt"
          strokeLinejoin="round"
          strokeOpacity={0.44}
        />
        {/* Directional lighting wrap over raised cord */}
        <path
          d={shieldGeom.path}
          fill="none"
          stroke={`url(#${uid}-merrow-sheen)`}
          strokeWidth={23.5}
          strokeLinejoin="round"
        />
      </g>

      {/* 3. Clipped Woven Escutcheon Interior (Field, Ordinary, Charges & Thread Texture) */}
      <g clipPath={`url(#${uid}-shield-clip)`}>
        <ShieldDivision
          division={shieldConfig.division}
          fieldColor={shieldConfig.fieldColor}
          secondaryFieldColor={shieldConfig.secondaryFieldColor}
          renderMode="color"
          idPrefix={uid}
        />

        <ShieldOrdinary
          ordinary={shieldConfig.ordinary}
          ordinaryColor={shieldConfig.ordinaryColor}
          fallbackColor={shieldConfig.chargeColor}
          renderMode="color"
          idPrefix={uid}
        />

        {showChiefTriadLine && (
          <line
            x1={SHIELD_BOX.left - 8}
            y1={SHIELD_BOX.chiefTriadY}
            x2={SHIELD_BOX.right + 8}
            y2={SHIELD_BOX.chiefTriadY}
            stroke={ARCHIVAL_INK}
            strokeWidth={1.6}
            strokeOpacity={0.68}
          />
        )}

        {placements.map((item, idx) => {
          if (item.baseAnchored && item.charge === 'triple-mount') {
            return (
              <BaseAnchoredTripleMount
                key={`${item.charge}-anchored-${idx}`}
                tincture={item.tincture}
                renderMode="color"
                idPrefix={uid}
                shieldShape={shieldConfig.shieldShape}
                hasChiefAbove={item.hasChiefAbove}
              />
            );
          }

          const chargeSurface = resolveSurface(
            item.tincture,
            'color',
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
                renderMode="color"
                tincture={item.tincture}
              />
            </g>
          );
        })}

        {/* Woven diagonal satin-stitch thread ribs */}
        <path d={shieldGeom.path} fill={`url(#${uid}-woven-twill)`} />

        {/* Subtle cross-grain interlocking thread micro-texture */}
        <path d={shieldGeom.path} fill={`url(#${uid}-woven-interlock)`} />

        {/* Directional top-left sheen & gentle crown shading */}
        <path d={shieldGeom.path} fill={`url(#${uid}-patch-lighting)`} />
        <path d={shieldGeom.path} fill={`url(#${uid}-patch-dome)`} />

        {/* Inner recessed shadow cast onto the woven field by the raised merrowed border */}
        <path
          d={shieldGeom.path}
          fill="none"
          stroke="#080C15"
          strokeWidth={7.5}
          strokeOpacity={0.34}
          strokeLinejoin="round"
        />
      </g>

      {/* 4. Crisp Inner Thread Seam & Tack-Down Lockstitch */}
      <path
        d={shieldGeom.path}
        fill="none"
        stroke="#11141C"
        strokeWidth={1.6}
        strokeOpacity={0.54}
        strokeLinejoin="round"
      />
      <path
        d={shieldGeom.innerRimPath}
        fill="none"
        stroke={merrow.innerTack}
        strokeWidth={1.35}
        strokeDasharray="4 3.5"
        strokeOpacity={0.34}
        strokeLinejoin="round"
      />
    </svg>
  );
}
