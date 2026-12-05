'use client';

import React from 'react';
import {
  ORDINARIES,
  getOrdinary,
  getPreferredContrastTincture,
  getTincture,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import type { OrdinaryId } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';

function OrdinaryMiniature({
  ordinary,
  fieldHex,
  ordinaryHex,
}: {
  ordinary: OrdinaryId;
  fieldHex: string;
  ordinaryHex: string;
}) {
  const clipId = `ord-mini-${ordinary}`;

  return (
    <svg viewBox="0 0 40 46" className="h-10 w-8 shrink-0" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M 6 4 H 34 V 24 C 34 34 27 40 20 42 C 13 40 6 34 6 24 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="40" height="46" fill={fieldHex} />
        {ordinary === 'fess' && (
          <rect x="0" y="18" width="40" height="9" fill={ordinaryHex} />
        )}
        {ordinary === 'fess-wavy' && (
          <path
            d="M 0 19 Q 5 16 10 19 T 20 19 T 30 19 T 40 19 V 27 Q 35 24 30 27 T 20 27 T 10 27 T 0 27 Z"
            fill={ordinaryHex}
          />
        )}
        {ordinary === 'pale' && (
          <rect x="15.5" y="0" width="9" height="46" fill={ordinaryHex} />
        )}
        {ordinary === 'chevron' && (
          <polygon
            points="0,30 20,14 40,30 40,38 20,22 0,38"
            fill={ordinaryHex}
          />
        )}
        {ordinary === 'bend' && (
          <polygon points="-2,4 7,4 42,42 33,42" fill={ordinaryHex} />
        )}
        {ordinary === 'cross' && (
          <>
            <rect x="16" y="0" width="8" height="46" fill={ordinaryHex} />
            <rect x="0" y="18" width="40" height="8" fill={ordinaryHex} />
          </>
        )}
        {ordinary === 'chief' && (
          <rect x="0" y="0" width="40" height="15" fill={ordinaryHex} />
        )}
      </g>
      <path
        d="M 6 4 H 34 V 24 C 34 34 27 40 20 42 C 13 40 6 34 6 24 Z"
        fill="none"
        stroke="#1C1917"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function OrdinaryTab() {
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const fieldTincture = getTincture(config.fieldColor);
  const effectiveOrdinaryColor =
    config.ordinaryColor ?? getPreferredContrastTincture(config.fieldColor);
  const ordinaryTincture = getTincture(effectiveOrdinaryColor);
  const activeOrdinary = getOrdinary(config.ordinary);

  const handleOrdinaryChange = (ordinary: OrdinaryId) => {
    if (ordinary === 'none') {
      updateConfig({ ordinary: 'none', ordinaryColor: undefined });
      return;
    }

    updateConfig({
      ordinary,
      ordinaryColor:
        config.ordinaryColor ?? getPreferredContrastTincture(config.fieldColor),
    });
  };

  const avoidTinctures =
    config.division !== 'plain' && config.secondaryFieldColor
      ? [config.fieldColor, config.secondaryFieldColor]
      : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-sm font-semibold text-ink">
            Herautstuk (erebalk)
          </h3>
          <span className="text-xs text-ink-muted">8 opties</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {ORDINARIES.map((ord) => {
            const active = config.ordinary === ord.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => handleOrdinaryChange(ord.id)}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <OrdinaryMiniature
                  ordinary={ord.id}
                  fieldHex={fieldTincture.hex}
                  ordinaryHex={ordinaryTincture.hex}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight text-ink">
                    {ord.label}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                    {ord.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active ordinary explanation */}
        <div className="rounded-lg border border-hairline bg-parchment/60 px-3 py-2.5 text-xs leading-relaxed text-ink-muted">
          <strong className="font-semibold text-ink">
            {activeOrdinary.label}:
          </strong>{' '}
          {activeOrdinary.description}
        </div>
      </div>

      {config.ordinary !== 'none' && (
        <TincturePicker
          label="Tinctuur van het herautstuk"
          value={effectiveOrdinaryColor}
          contrastAgainst={config.fieldColor}
          avoidTinctures={avoidTinctures}
          helperText="Tincturen met een groen vinkje voldoen aan de heraldische kleurenregel tegenover uw schildveld."
          onChange={(ordinaryColor) => updateConfig({ ordinaryColor })}
        />
      )}
    </div>
  );
}
