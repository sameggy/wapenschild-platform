import React from 'react';
import type { DivisionId, RenderMode, TinctureId } from '@/types/heraldry';
import { resolveSurface } from './palette';
import { SHIELD_BOX } from './shieldPaths';

interface ShieldDivisionProps {
  division: DivisionId;
  fieldColor: TinctureId;
  secondaryFieldColor?: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
}

export function ShieldDivision({
  division,
  fieldColor,
  secondaryFieldColor,
  renderMode,
  idPrefix,
}: ShieldDivisionProps) {
  const primary = resolveSurface(fieldColor, renderMode, 'field', idPrefix);
  const secondaryTincture: TinctureId =
    secondaryFieldColor ?? (fieldColor === 'goud' ? 'azuur' : 'goud');
  const secondary = resolveSurface(
    secondaryTincture,
    renderMode,
    'secondaryField',
    idPrefix
  );

  const { left, top, width, height, cx, cy } = SHIELD_BOX;
  const right = left + width;
  const bottom = top + height;
  const dividerStroke = primary.stroke;
  const dividerOpacity = renderMode === 'color' ? 0.35 : 0.7;

  return (
    <g>
      {/* Primary field base */}
      <rect x={left - 8} y={top - 8} width={width + 16} height={height + 16} fill={primary.fill} />

      {division === 'per-pale' && (
        <>
          <rect x={cx} y={top - 8} width={width / 2 + 8} height={height + 16} fill={secondary.fill} />
          <line
            x1={cx}
            y1={top - 8}
            x2={cx}
            y2={bottom + 8}
            stroke={dividerStroke}
            strokeWidth={1.3}
            strokeOpacity={dividerOpacity}
          />
        </>
      )}

      {division === 'per-fess' && (
        <>
          <rect x={left - 8} y={cy} width={width + 16} height={bottom - cy + 8} fill={secondary.fill} />
          <line
            x1={left - 8}
            y1={cy}
            x2={right + 8}
            y2={cy}
            stroke={dividerStroke}
            strokeWidth={1.3}
            strokeOpacity={dividerOpacity}
          />
        </>
      )}

      {division === 'quarterly' && (
        <>
          {/* Quarters II (top-right) and III (bottom-left) in secondary tincture */}
          <rect x={cx} y={top - 8} width={width / 2 + 8} height={cy - top + 8} fill={secondary.fill} />
          <rect x={left - 8} y={cy} width={width / 2 + 8} height={bottom - cy + 8} fill={secondary.fill} />
          <line
            x1={cx}
            y1={top - 8}
            x2={cx}
            y2={bottom + 8}
            stroke={dividerStroke}
            strokeWidth={1.3}
            strokeOpacity={dividerOpacity}
          />
          <line
            x1={left - 8}
            y1={cy}
            x2={right + 8}
            y2={cy}
            stroke={dividerStroke}
            strokeWidth={1.3}
            strokeOpacity={dividerOpacity}
          />
        </>
      )}

      {division === 'per-bend' && (
        <>
          <polygon
            points={`${left - 8},${top - 8} ${right + 8},${top - 8} ${right + 8},${bottom + 8}`}
            fill={secondary.fill}
          />
          <line
            x1={left - 8}
            y1={top - 8}
            x2={right + 8}
            y2={bottom + 8}
            stroke={dividerStroke}
            strokeWidth={1.3}
            strokeOpacity={dividerOpacity}
          />
        </>
      )}

      {division === 'per-chevron' && (
        <>
          <polygon
            points={`${left - 12},${cy + 44} ${cx},${cy - 34} ${right + 12},${cy + 44} ${right + 12},${bottom + 10} ${left - 12},${bottom + 10}`}
            fill={secondary.fill}
          />
          <polyline
            points={`${left - 12},${cy + 44} ${cx},${cy - 34} ${right + 12},${cy + 44}`}
            fill="none"
            stroke={dividerStroke}
            strokeWidth={1.4}
            strokeOpacity={dividerOpacity}
          />
        </>
      )}
    </g>
  );
}
