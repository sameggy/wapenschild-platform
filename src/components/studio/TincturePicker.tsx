'use client';

import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import {
  COLOURS,
  METALS,
  checkTinctureContrast,
  getTincture,
} from '@/lib/heraldry';
import type { TinctureId, TinctureInfo } from '@/types/heraldry';
import { cn } from '@/lib/utils';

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
  selected,
  contrasts,
  isAvoided,
  onSelect,
}: {
  tincture: TinctureInfo;
  selected: boolean;
  contrasts: boolean | null;
  isAvoided: boolean;
  onSelect: () => void;
}) {
  const isLight = tincture.id === 'zilver';

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={`${tincture.name} (${tincture.commonName}) — ${tincture.shortMeaning}`}
      className={cn(
        'group relative flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-all',
        selected
          ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/40 shadow-xs'
          : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60',
        isAvoided && !selected && 'opacity-75'
      )}
    >
      <span
        className={cn(
          'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-md border shadow-inner transition-transform group-hover:scale-105',
          isLight ? 'border-[#C8C4B8]' : 'border-black/20'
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
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-700/90 text-white shadow-xs"
            title="Voldoet aan de kleurenregel"
          >
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-xs font-semibold leading-tight text-ink">
          <span className="truncate">{tincture.name}</span>
          {contrasts === false && selected && (
            <AlertTriangle
              className="h-3 w-3 shrink-0 text-burgundy"
              aria-label="Schendt kleurenregel"
            />
          )}
        </span>
        <span className="block truncate text-[11px] leading-tight text-ink-muted">
          {tincture.commonName}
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
  const selectedInfo = getTincture(value);
  const contrastSurface = contrastAgainst ? getTincture(contrastAgainst) : null;

  const renderGroup = (title: string, items: TinctureInfo[]) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          {title}
        </span>
        {contrastSurface && (
          <span className="text-[10px] text-ink-muted">
            {items[0] && checkTinctureContrast(items[0].id, contrastSurface.id)
              ? '✓ Aanbevolen contrast'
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="text-xs text-ink-muted">
          Gekozen: <strong className="font-medium text-ink">{selectedInfo.name}</strong> ({selectedInfo.kind === 'metal' ? 'Metaal' : 'Kleur'})
        </span>
      </div>

      {helperText && (
        <p className="text-xs leading-relaxed text-ink-muted">{helperText}</p>
      )}

      <div className="space-y-3 rounded-lg border border-hairline bg-parchment/55 p-3">
        {renderGroup('Metalen', METALS)}
        <div className="border-t border-hairline/80 pt-2.5">
          {renderGroup('Kleuren', COLOURS)}
        </div>
      </div>
    </div>
  );
}
