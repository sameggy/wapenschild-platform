'use client';

import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import {
  COLOURS,
  METALS,
  checkTinctureContrast,
  getTincture,
} from '@/lib/heraldry';
import { useLocale, type Locale } from '@/lib/i18n';
import type { TinctureId, TinctureInfo } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { localizeTinctureName } from './studioI18n';

export interface TincturePickerProps {
  label: string;
  value: TinctureId;
  onChange: (next: TinctureId) => void;
  /** When provided, highlights tinctures that satisfy Rule of Tincture against this surface */
  contrastAgainst?: TinctureId;
  /** Optional tinctures to warn against (e.g. identical tincture in a divided field) */
  avoidTinctures?: TinctureId[];
  helperText?: string;
}

function TinctureSwatchButton({
  tincture,
  locale,
  selected,
  contrasts,
  isAvoided,
  onSelect,
}: {
  tincture: TinctureInfo;
  locale: Locale;
  selected: boolean;
  contrasts: boolean | null;
  isAvoided: boolean;
  onSelect: () => void;
}) {
  const isLight = tincture.id === 'zilver';
  const localized = localizeTinctureName(tincture, locale);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={`${localized.name} (${localized.commonName})`}
      className={cn(
        'group relative flex min-w-0 items-center gap-2.5 rounded-md border px-2.5 py-2 text-left transition-colors',
        selected
          ? 'border-[#264B96] bg-[#EEF2FA]/65 ring-1 ring-[#264B96]/30'
          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]',
        isAvoided && !selected && 'opacity-70'
      )}
    >
      <span
        className={cn(
          'relative flex h-7 w-7 shrink-0 items-center justify-center rounded border transition-transform group-hover:scale-105',
          isLight ? 'border-[#D1D5DB]' : 'border-black/15'
        )}
        style={{ backgroundColor: tincture.hex }}
      >
        {selected ? (
          <Check
            className="h-3.5 w-3.5"
            style={{ color: tincture.contrastTextHex }}
            strokeWidth={2.75}
          />
        ) : contrasts === true && !isAvoided ? (
          <span
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1F6341] text-white"
            title={
              locale === 'en'
                ? 'Satisfies rule of tincture'
                : 'Voldoet aan de kleurenregel'
            }
          >
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-xs font-medium leading-tight text-[#111827]">
          <span className="truncate">{localized.name}</span>
          {contrasts === false && selected && (
            <AlertTriangle
              className="h-3 w-3 shrink-0 text-[#A6262C]"
              aria-label={
                locale === 'en'
                  ? 'Violates rule of tincture'
                  : 'Schendt kleurenregel'
              }
            />
          )}
        </span>
        <span className="block truncate text-[11px] leading-tight text-[#6B7280]">
          {localized.commonName}
        </span>
      </span>
    </button>
  );
}

export function TincturePicker({
  label,
  value,
  onChange,
  contrastAgainst,
  avoidTinctures = [],
  helperText,
}: TincturePickerProps) {
  const { locale, t } = useLocale();
  const selectedInfo = getTincture(value);
  const selectedLocalized = localizeTinctureName(selectedInfo, locale);
  const contrastSurface = contrastAgainst ? getTincture(contrastAgainst) : null;

  const renderGroup = (title: string, items: TinctureInfo[]) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6B7280]">
          {title}
        </span>
        {contrastSurface && (
          <span className="text-[10px] text-[#6B7280]">
            {items[0] && checkTinctureContrast(items[0].id, contrastSurface.id)
              ? locale === 'en'
                ? 'Recommended contrast'
                : 'Aanbevolen contrast'
              : locale === 'en'
                ? 'Same class as field'
                : 'Zelfde soort als achtergrond'}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {items.map((tincture) => {
          const isAvoided = avoidTinctures.includes(tincture.id);
          const contrasts = contrastAgainst
            ? !isAvoided && checkTinctureContrast(tincture.id, contrastAgainst)
            : null;
          return (
            <TinctureSwatchButton
              key={tincture.id}
              tincture={tincture}
              locale={locale}
              selected={value === tincture.id}
              contrasts={contrasts}
              isAvoided={isAvoided}
              onSelect={() => onChange(tincture.id)}
            />
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-[#111827]">{label}</span>
        <span className="text-xs text-[#6B7280]">
          {locale === 'en' ? 'Selected:' : 'Gekozen:'}{' '}
          <strong className="font-medium text-[#111827]">
            {selectedLocalized.name}
          </strong>{' '}
          (
          {selectedInfo.kind === 'metal'
            ? t.result.dossier.sections.symbolism.metalBadge
            : t.result.dossier.sections.symbolism.colourBadge}
          )
        </span>
      </div>

      {helperText && (
        <p className="text-xs leading-relaxed text-[#6B7280]">{helperText}</p>
      )}

      <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-3">
        {renderGroup(locale === 'en' ? 'Metals' : 'Metalen', METALS)}
        <div className="border-t border-[#E5E7EB] pt-2.5">
          {renderGroup(locale === 'en' ? 'Colours' : 'Kleuren', COLOURS)}
        </div>
      </div>
    </div>
  );
}
