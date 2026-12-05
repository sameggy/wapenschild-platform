'use client';

import React, { useId } from 'react';
import type { ChargeId, RenderMode, TinctureId } from '@/types/heraldry';
import { ARCHIVAL_INK, SEAL_INK_BG, SEAL_INK_FG, getTinctureVisual } from './palette';
import { HeraldicChargeGlyph } from './charges';

export interface SymbolMedallionProps {
  charge: ChargeId;
  chargeColor: TinctureId;
  fieldColor: TinctureId;
  shape?: 'circle' | 'square';
  size?: number;
  renderMode?: RenderMode;
  className?: string;
  label?: string;
}

/**
 * Clean isolated heraldic symbol medallion (circle or square) set on its field tincture,
 * designed for the Wapendossier symboliek gallery (e.g. Drieberg, Achtpuntige Ster, Pioenen).
 */
export function SymbolMedallion({
  charge,
  chargeColor,
  fieldColor,
  shape = 'circle',
  size = 96,
  renderMode = 'color',
  className,
  label,
}: SymbolMedallionProps) {
  const rawUid = useId();
  const uid = `sm-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const fieldVisual = getTinctureVisual(fieldColor);
  const chargeVisual = getTinctureVisual(chargeColor);

  const isInk = renderMode === 'seal-ink';
  const isGoldSeal = renderMode === 'seal-gold';

  const bgFill = isInk
    ? SEAL_INK_BG
    : isGoldSeal
      ? '#151B28'
      : fieldColor === 'zilver'
        ? `url(#${uid}-silver-grad)`
        : fieldColor === 'goud'
          ? `url(#${uid}-gold-grad)`
          : fieldVisual.hex;

  const glyphFill = isInk
    ? chargeVisual.kind === 'metal'
      ? SEAL_INK_BG
      : '#26292E'
    : isGoldSeal
      ? `url(#${uid}-gold-grad)`
      : chargeColor === 'zilver'
        ? `url(#${uid}-silver-grad)`
        : chargeColor === 'goud'
          ? `url(#${uid}-gold-grad)`
          : chargeVisual.hex;

  const glyphStroke = isGoldSeal
    ? '#2C1D04'
    : isInk
      ? SEAL_INK_FG
      : chargeColor === 'sabel'
        ? '#4B5058'
        : ARCHIVAL_INK;

  const glyphDetail = isGoldSeal
    ? '#5E420D'
    : isInk
      ? chargeVisual.kind === 'metal'
        ? SEAL_INK_FG
        : '#E5E7EB'
      : chargeVisual.detailStroke;

  const frameStroke = isGoldSeal ? '#D4A72C' : isInk ? SEAL_INK_FG : '#D1D5DB';

  const isMount = charge === 'triple-mount';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {label ? <title>{label}</title> : null}
      <defs>
        <clipPath id={`${uid}-clip`}>
          {shape === 'circle' ? (
            <circle cx="50" cy="50" r="47" />
          ) : (
            <rect x="3" y="3" width="94" height="94" rx="10" />
          )}
        </clipPath>
        <linearGradient id={`${uid}-silver-grad`} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#F6F7F9" />
          <stop offset="48%" stopColor="#EAECEF" />
          <stop offset="100%" stopColor="#D3D8E0" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-grad`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ECCE67" />
          <stop offset="48%" stopColor="#D4A72C" />
          <stop offset="100%" stopColor="#B68A1B" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-clip)`}>
        <rect x="0" y="0" width="100" height="100" fill={bgFill} />

        {isMount ? (
          /* Base-anchored crisp Flemish Drieberg clipped neatly to the medallion base */
          <g strokeLinejoin="miter" strokeLinecap="round">
            <polygon
              points="-4,104 22,50 46,104"
              fill={glyphFill}
              stroke={glyphStroke}
              strokeWidth={1.8}
            />
            <polygon
              points="22,50 46,104 22,104"
              fill={glyphDetail}
              fillOpacity={0.09}
            />
            <polygon
              points="54,104 78,50 104,104"
              fill={glyphFill}
              stroke={glyphStroke}
              strokeWidth={1.8}
            />
            <polygon
              points="78,50 104,104 78,104"
              fill={glyphDetail}
              fillOpacity={0.09}
            />
            <polygon
              points="21,104 50,24 79,104"
              fill={glyphFill}
              stroke={glyphStroke}
              strokeWidth={1.9}
            />
            <polygon
              points="50,24 79,104 50,104"
              fill={glyphDetail}
              fillOpacity={0.1}
            />
            <polyline
              points="21,104 50,24 79,104"
              fill="none"
              stroke={glyphStroke}
              strokeWidth={1.9}
            />
          </g>
        ) : (
          <g transform={`translate(50, 50) scale(${shape === 'circle' ? 0.72 : 0.76})`}>
            <HeraldicChargeGlyph
              charge={charge}
              fill={glyphFill}
              stroke={glyphStroke}
              detailStroke={glyphDetail}
              highlight={chargeVisual.lightHex}
              renderMode={renderMode}
              tincture={chargeColor}
            />
          </g>
        )}
      </g>

      {/* Clean editorial hairline frame */}
      {shape === 'circle' ? (
        <circle cx="50" cy="50" r="47" fill="none" stroke={frameStroke} strokeWidth="1.5" />
      ) : (
        <rect
          x="3"
          y="3"
          width="94"
          height="94"
          rx="10"
          fill="none"
          stroke={frameStroke}
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}
