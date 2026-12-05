'use client';

import React from 'react';
import {
  ORDINARIES,
  getOrdinary,
  getPreferredContrastTincture,
  getTincture,
} from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import type { OrdinaryId } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';
import { localizeOrdinary } from './studioI18n';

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
        stroke="#1C1E21"
        strokeWidth="1.25"
      />
    </svg>
  );
}

export function OrdinaryTab() {
  const { locale } = useLocale();
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const fieldTincture = getTincture(config.fieldColor);
  const effectiveOrdinaryColor =
    config.ordinaryColor ?? getPreferredContrastTincture(config.fieldColor);
  const ordinaryTincture = getTincture(effectiveOrdinaryColor);
  const activeOrdinary = localizeOrdinary(getOrdinary(config.ordinary), locale);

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
          <h3 className="font-sans text-sm font-medium text-[#111827]">
            {locale === 'en' ? 'Honourable Ordinary' : 'Herautstuk (erebalk)'}
          </h3>
          <span className="text-xs text-[#6B7280]">
            {locale === 'en' ? '8 options' : '8 opties'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {ORDINARIES.map((ord) => {
            const active = config.ordinary === ord.id;
            const localized = localizeOrdinary(ord, locale);
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => handleOrdinaryChange(ord.id)}
                aria-pressed={active}
                className={cn(
                  'flex min-w-0 items-center gap-2.5 rounded-md border p-2.5 text-left transition-colors',
                  active
                    ? 'border-[#264B96] bg-[#EEF2FA]/60 ring-1 ring-[#264B96]/30'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                )}
              >
                <OrdinaryMiniature
                  ordinary={ord.id}
                  fieldHex={fieldTincture.hex}
                  ordinaryHex={ordinaryTincture.hex}
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium leading-tight text-[#111827]">
                    {localized.label}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#6B7280]">
                    {localized.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active ordinary explanation */}
        <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2.5 text-xs leading-relaxed text-[#4B5563]">
          <strong className="font-medium text-[#111827]">
            {activeOrdinary.label}:
          </strong>{' '}
          {activeOrdinary.description}
        </div>
      </div>

      {config.ordinary !== 'none' && (
        <TincturePicker
          label={
            locale === 'en'
              ? 'Ordinary Tincture'
              : 'Tinctuur van het herautstuk'
          }
          value={effectiveOrdinaryColor}
          contrastAgainst={config.fieldColor}
          avoidTinctures={avoidTinctures}
          helperText={
            locale === 'en'
              ? 'Tinctures marked with a green check satisfy the classical rule of tincture against your shield field.'
              : 'Tincturen met een groen vinkje voldoen aan de heraldische kleurenregel tegenover uw schildveld.'
          }
          onChange={(ordinaryColor) => updateConfig({ ordinaryColor })}
        />
      )}
    </div>
  );
}
