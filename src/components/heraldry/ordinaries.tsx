import React from 'react';
import type { OrdinaryId, RenderMode, TinctureId } from '@/types/heraldry';
import { resolveSurface } from './palette';
import { SHIELD_BOX } from './shieldPaths';

interface ShieldOrdinaryProps {
  ordinary: OrdinaryId;
  ordinaryColor?: TinctureId;
  fallbackColor: TinctureId;
  renderMode: RenderMode;
  idPrefix: string;
}

export function ShieldOrdinary({
  ordinary,
  ordinaryColor,
  fallbackColor,
  renderMode,
  idPrefix,
}: ShieldOrdinaryProps) {
  if (ordinary === 'none') return null;

  const tincture = ordinaryColor ?? fallbackColor;
  const surface = resolveSurface(tincture, renderMode, 'ordinary', idPrefix);
  const strokeW = renderMode === 'seal-ink' ? 2.1 : 1.7;
  const bevelOpacity = renderMode === 'color' ? 0.25 : 0.3;

  const { left, top, width, height, cx, cy } = SHIELD_BOX;
  const right = left + width;
  const bottom = top + height;

  switch (ordinary) {
    case 'fess': {
      const fessH = 66;
      const yTop = cy - fessH / 2 - 4;
      return (
        <g>
          <rect
            x={left - 12}
            y={yTop}
            width={width + 24}
            height={fessH}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
          />
          <line
            x1={left - 12}
            y1={yTop + 3.5}
            x2={right + 12}
            y2={yTop + 3.5}
            stroke={surface.highlight}
            strokeWidth={1.2}
            strokeOpacity={bevelOpacity}
          />
        </g>
      );
    }

    case 'fess-wavy': {
      // Authentic sinusoidal heraldic water band across the shield
      const yTop = cy - 30;
      const yBot = cy + 28;
      const amp = 10;
      const x0 = 112;
      const seg = 34.5; // 8 half-waves spanning 112..388
      const topWave = [
        `M ${x0} ${yTop}`,
        `Q ${x0 + seg * 0.5} ${yTop - amp}, ${x0 + seg} ${yTop}`,
        `T ${x0 + seg * 2} ${yTop}`,
        `T ${x0 + seg * 3} ${yTop}`,
        `T ${x0 + seg * 4} ${yTop}`,
        `T ${x0 + seg * 5} ${yTop}`,
        `T ${x0 + seg * 6} ${yTop}`,
        `T ${x0 + seg * 7} ${yTop}`,
        `T ${x0 + seg * 8} ${yTop}`,
      ].join(' ');

      const botWaveRev = [
        `L ${x0 + seg * 8} ${yBot}`,
        `Q ${x0 + seg * 7.5} ${yBot + amp}, ${x0 + seg * 7} ${yBot}`,
        `T ${x0 + seg * 6} ${yBot}`,
        `T ${x0 + seg * 5} ${yBot}`,
        `T ${x0 + seg * 4} ${yBot}`,
        `T ${x0 + seg * 3} ${yBot}`,
        `T ${x0 + seg * 2} ${yBot}`,
        `T ${x0 + seg} ${yBot}`,
        `T ${x0} ${yBot}`,
        'Z',
      ].join(' ');

      const midWave = [
        `M ${x0} ${cy - 1}`,
        `Q ${x0 + seg * 0.5} ${cy - 1 - amp * 0.6}, ${x0 + seg} ${cy - 1}`,
        `T ${x0 + seg * 2} ${cy - 1}`,
        `T ${x0 + seg * 3} ${cy - 1}`,
        `T ${x0 + seg * 4} ${cy - 1}`,
        `T ${x0 + seg * 5} ${cy - 1}`,
        `T ${x0 + seg * 6} ${cy - 1}`,
        `T ${x0 + seg * 7} ${cy - 1}`,
        `T ${x0 + seg * 8} ${cy - 1}`,
      ].join(' ');

      return (
        <g>
          <path
            d={`${topWave} ${botWaveRev}`}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <path
            d={midWave}
            fill="none"
            stroke={surface.detailStroke}
            strokeWidth={1.1}
            strokeOpacity={0.35}
          />
        </g>
      );
    }

    case 'pale': {
      const paleW = 68;
      const xLeft = cx - paleW / 2;
      return (
        <g>
          <rect
            x={xLeft}
            y={top - 10}
            width={paleW}
            height={height + 20}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
          />
          <line
            x1={xLeft + 3.5}
            y1={top - 10}
            x2={xLeft + 3.5}
            y2={bottom + 10}
            stroke={surface.highlight}
            strokeWidth={1.2}
            strokeOpacity={bevelOpacity}
          />
        </g>
      );
    }

    case 'chevron': {
      // Classic bold heraldic keper (roof-truss chevron)
      const outerPath = [
        `M ${left - 16} ${cy + 58}`,
        `L ${cx} ${cy - 54}`,
        `L ${right + 16} ${cy + 58}`,
        `L ${right + 16} ${cy + 114}`,
        `L ${cx} ${cy + 2}`,
        `L ${left - 16} ${cy + 114}`,
        'Z',
      ].join(' ');

      return (
        <g>
          <path
            d={outerPath}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
            strokeLinejoin="miter"
          />
          <polyline
            points={`${left - 12},${cy + 63} ${cx},${cy - 48} ${right + 12},${cy + 63}`}
            fill="none"
            stroke={surface.highlight}
            strokeWidth={1.2}
            strokeOpacity={bevelOpacity}
          />
        </g>
      );
    }

    case 'bend': {
      // Dexter bend (top-left to bottom-right)
      const bendPath = [
        `M ${left - 24} ${top - 10}`,
        `L ${left + 32} ${top - 10}`,
        `L ${right + 24} ${bottom - 20}`,
        `L ${right + 24} ${bottom + 24}`,
        `L ${right - 32} ${bottom + 24}`,
        `L ${left - 24} ${top + 42}`,
        'Z',
      ].join(' ');

      return (
        <g>
          <path
            d={bendPath}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
            strokeLinejoin="miter"
          />
        </g>
      );
    }

    case 'cross': {
      // Classic full heraldic cross (arm thickness 60)
      const arm = 58;
      const half = arm / 2;
      const crossY = cy - 4;
      const crossPath = [
        `M ${cx - half} ${top - 10}`,
        `L ${cx + half} ${top - 10}`,
        `L ${cx + half} ${crossY - half}`,
        `L ${right + 12} ${crossY - half}`,
        `L ${right + 12} ${crossY + half}`,
        `L ${cx + half} ${crossY + half}`,
        `L ${cx + half} ${bottom + 12}`,
        `L ${cx - half} ${bottom + 12}`,
        `L ${cx - half} ${crossY + half}`,
        `L ${left - 12} ${crossY + half}`,
        `L ${left - 12} ${crossY - half}`,
        `L ${cx - half} ${crossY - half}`,
        'Z',
      ].join(' ');

      return (
        <g>
          <path
            d={crossPath}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
            strokeLinejoin="miter"
          />
        </g>
      );
    }

    case 'chief': {
      // Top band (~31% of shield height: y=200..286, matching classic Flemish chief-triad)
      const chiefH = 86;
      return (
        <g>
          <rect
            x={left - 10}
            y={top - 8}
            width={width + 20}
            height={chiefH + 8}
            fill={surface.fill}
            stroke={surface.stroke}
            strokeWidth={strokeW}
          />
          <line
            x1={left - 10}
            y1={top + chiefH - 3.5}
            x2={right + 10}
            y2={top + chiefH - 3.5}
            stroke={surface.highlight}
            strokeWidth={1.1}
            strokeOpacity={bevelOpacity}
          />
        </g>
      );
    }
  }
}
