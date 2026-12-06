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
        'group relative flex min-w-0 cursor-pointer items-center gap-2.5 rounded-none border px-2.5 py-2 text-left transition-colors',
        selected
          ? 'border-[#161613] bg-[#EEEDE8]'
          : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777]',
        isAvoided && !selected && 'opacity-65'
      )}
    >
      <span
        className={cn(
          'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-none border transition-transform group-hover:scale-105',
          isLight ? 'border-[#D6D3CB]' : 'border-black/15'
        )}
        style={{ backgroundColor: tincture.hex }}
      >
        {selected ? (
          <Check
            className="h-3.5 w-3.5"
            style={{ color: tincture.contrastTextHex }}
            strokeWidth={2.5}
          />
        ) : contrasts === true && !isAvoided ? (
          <span
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-800 text-white"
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
        <span className="flex items-center gap-1 text-[12px] leading-tight text-[#161613]">
          <span className="truncate">{localized.name}</span>
          {contrasts === false && selected && (
            <AlertTriangle
              className="h-3 w-3 shrink-0 text-[#B5362B]"
              aria-label={
                locale === 'en'
                  ? 'Violates rule of tincture'
                  : 'Schendt kleurenregel'
              }
            />
          )}
        </span>
        <span className="block truncate text-[11px] leading-tight text-[#76746E]">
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
        <span className="text-[10px] uppercase tracking-[0.08em] text-[#76746E]">
          {title}
        </span>
        {contrastSurface && (
          <span className="text-[10px] text-[#76746E]">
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
        <span className="text-[12px] tracking-[0.04em] text-[#161613] uppercase">
          {label}
        </span>
        <span className="text-[12px] text-[#76746E]">
          {locale === 'en' ? 'Selected:' : 'Gekozen:'}{' '}
          <strong className="font-normal text-[#161613]">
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
        <p className="text-[12px] leading-[18px] text-[#76746E]">{helperText}</p>
      )}

      <div className="space-y-3 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-3">
        {renderGroup(locale === 'en' ? 'Metals' : 'Metalen', METALS)}
        <div className="border-t border-[#D6D3CB] pt-2.5">
          {renderGroup(locale === 'en' ? 'Colours' : 'Kleuren', COLOURS)}
        </div>
      </div>
    </div>
  );
}
