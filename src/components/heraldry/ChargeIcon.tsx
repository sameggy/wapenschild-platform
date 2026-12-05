import React from 'react';
import type { ChargeId, RenderMode, TinctureId } from '@/types/heraldry';
import { ARCHIVAL_INK, getTinctureVisual } from './palette';
import { HeraldicChargeGlyph } from './charges';

export interface ChargeIconProps {
  charge: ChargeId;
  tincture?: TinctureId;
  fill?: string;
  stroke?: string;
  detailStroke?: string;
  renderMode?: RenderMode;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Clean lightweight SVG wrapper rendering any single heraldic charge
 * for picker cards in the Survey and Studio.
 */
export function ChargeIcon({
  charge,
  tincture,
  fill,
  stroke,
  detailStroke,
  renderMode = 'color',
  size = 44,
  className,
  label,
}: ChargeIconProps) {
  const visual = tincture ? getTinctureVisual(tincture) : null;

  const resolvedFill = fill ?? visual?.hex ?? '#264B96';
  const resolvedStroke = stroke ?? (tincture === 'sabel' ? '#4B5058' : ARCHIVAL_INK);
  const resolvedDetail = detailStroke ?? visual?.detailStroke ?? '#0F2147';
  const resolvedHighlight = visual?.lightHex ?? '#F8F9FA';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-52 -52 104 104"
      width={size}
      height={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {label ? <title>{label}</title> : null}
      <HeraldicChargeGlyph
        charge={charge}
        fill={resolvedFill}
        stroke={resolvedStroke}
        detailStroke={resolvedDetail}
        highlight={resolvedHighlight}
        renderMode={renderMode}
        tincture={tincture}
      />
    </svg>
  );
}
