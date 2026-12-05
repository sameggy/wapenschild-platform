'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DIVISIONS,
  SHIELD_SHAPES,
  detectCantingArms,
  getCharge,
  getPreferredContrastTincture,
  getTincture,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import type { DivisionId, ShieldShape } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';

function ShieldShapeMiniature({ shape }: { shape: ShieldShape }) {
  const pathByShape: Record<ShieldShape, string> = {
    spanish: 'M 8 6 H 32 V 25 C 32 34 26 40 20 42 C 14 40 8 34 8 25 Z',
    french: 'M 8 6 H 32 V 27 C 32 35 24 38 20 42 C 16 38 8 35 8 27 Z',
    english: 'M 8 6 H 32 V 16 C 32 28 26 36 20 42 C 14 36 8 28 8 16 Z',
    lozenge: 'M 20 4 L 34 24 L 20 44 L 6 24 Z',
  };

  return (
    <svg
      viewBox="0 0 40 48"
      className="h-9 w-8 shrink-0"
      aria-hidden="true"
    >
      <path
        d={pathByShape[shape]}
        fill="#EFE9DC"
        stroke="#7C1D26"
        strokeWidth="1.8"
      />
      <path
        d={pathByShape[shape]}
        fill="none"
        stroke="#B88A3B"
        strokeWidth="0.7"
        transform="translate(20 24) scale(0.84) translate(-20 -24)"
      />
    </svg>
  );
}

function DivisionMiniature({
  division,
  primaryHex,
  secondaryHex,
}: {
  division: DivisionId;
  primaryHex: string;
  secondaryHex: string;
}) {
  const clipId = `div-mini-${division}`;
  return (
    <svg viewBox="0 0 40 46" className="h-9 w-8 shrink-0" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M 6 4 H 34 V 24 C 34 34 27 40 20 42 C 13 40 6 34 6 24 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="40" height="46" fill={primaryHex} />
        {division === 'per-pale' && (
          <rect x="20" y="0" width="20" height="46" fill={secondaryHex} />
        )}
        {division === 'per-fess' && (
          <rect x="0" y="23" width="40" height="23" fill={secondaryHex} />
        )}
        {division === 'quarterly' && (
          <>
            <rect x="20" y="0" width="20" height="23" fill={secondaryHex} />
            <rect x="0" y="23" width="20" height="23" fill={secondaryHex} />
          </>
        )}
        {division === 'per-bend' && (
          <polygon points="0,0 40,46 0,46" fill={secondaryHex} />
        )}
        {division === 'per-chevron' && (
          <polygon points="0,34 20,16 40,34 40,46 0,46" fill={secondaryHex} />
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

export function ShieldTab() {
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const primaryTincture = getTincture(config.fieldColor);
  const effectiveSecondaryId =
    config.secondaryFieldColor ??
    getPreferredContrastTincture(config.fieldColor);
  const secondaryTincture = getTincture(effectiveSecondaryId);
  const cantingMatch = detectCantingArms(config.familyName);

  const handleDivisionChange = (nextDivision: DivisionId) => {
    if (nextDivision === 'plain') {
      updateConfig({ division: 'plain', secondaryFieldColor: undefined });
      return;
    }

    const nextSecondary =
      config.secondaryFieldColor &&
      config.secondaryFieldColor !== config.fieldColor
        ? config.secondaryFieldColor
        : getPreferredContrastTincture(config.fieldColor);

    updateConfig({
      division: nextDivision,
      secondaryFieldColor: nextSecondary,
    });
  };

  return (
    <div className="space-y-6">
      {/* Identity inputs */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="studio-family-name" className="text-xs font-semibold text-ink">
              Familienaam
            </Label>
            <Input
              id="studio-family-name"
              value={config.familyName}
              onChange={(e) =>
                updateConfig({ familyName: e.target.value }, { recordHistory: false })
              }
              placeholder="Bijv. Van den Berg"
              maxLength={80}
              className="border-hairline bg-ivory text-ink focus-visible:ring-gold"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="studio-founded-year" className="text-xs font-semibold text-ink">
              Sinds (optioneel)
            </Label>
            <Input
              id="studio-founded-year"
              value={config.foundedYear ?? ''}
              onChange={(e) =>
                updateConfig(
                  { foundedYear: e.target.value || undefined },
                  { recordHistory: false }
                )
              }
              placeholder="Bijv. 1894"
              maxLength={12}
              className="border-hairline bg-ivory text-ink focus-visible:ring-gold"
            />
          </div>
        </div>

        {/* Live Canting Arms discovery pill */}
        {cantingMatch && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gold/45 bg-gold/[0.08] px-3 py-2 text-xs">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <p className="leading-snug text-ink">
                <strong className="font-semibold">Sprekend wapen herkend:</strong>{' '}
                &ldquo;{cantingMatch.displayRoot}&rdquo; verwijst heraldisch naar{' '}
                <strong className="font-semibold">
                  {getCharge(cantingMatch.suggestedCharge).name}
                </strong>
                .
              </p>
            </div>
            {config.mainCharge !== cantingMatch.suggestedCharge && (
              <button
                type="button"
                onClick={() =>
                  updateConfig({
                    mainCharge: cantingMatch.suggestedCharge,
                    ...(cantingMatch.suggestedOrdinary
                      ? {
                          ordinary: cantingMatch.suggestedOrdinary,
                          ordinaryColor:
                            config.ordinaryColor ??
                            getPreferredContrastTincture(config.fieldColor),
                        }
                      : {}),
                  })
                }
                className="shrink-0 rounded-md bg-burgundy px-2.5 py-1 text-[11px] font-semibold text-parchment transition-colors hover:bg-burgundy-hover"
              >
                Pas toe
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4 Shield Shapes */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-sm font-semibold text-ink">
            Schildvorm
          </h3>
          <span className="text-xs text-ink-muted">4 klassieke vormen</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SHIELD_SHAPES.map((shape) => {
            const active = config.shieldShape === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => updateConfig({ shieldShape: shape.id })}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-3 rounded-lg border p-2.5 text-left transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <ShieldShapeMiniature shape={shape.id} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink">
                    {shape.label}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                    {shape.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Divisions */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-sm font-semibold text-ink">
            Schildverdeling
          </h3>
          <span className="text-xs text-ink-muted">6 verdelingen</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DIVISIONS.map((div) => {
            const active = config.division === div.id;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => handleDivisionChange(div.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-center transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <DivisionMiniature
                  division={div.id}
                  primaryHex={primaryTincture.hex}
                  secondaryHex={secondaryTincture.hex}
                />
                <span className="text-xs font-semibold leading-tight text-ink">
                  {div.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Field Tincture */}
      <TincturePicker
        label={
          config.division === 'plain'
            ? 'Veldtinctuur (achtergrond)'
            : 'Eerste veldtinctuur'
        }
        value={config.fieldColor}
        onChange={(fieldColor) => updateConfig({ fieldColor })}
      />

      {/* Secondary Field Tincture */}
      {config.division !== 'plain' && (
        <TincturePicker
          label="Tweede veldtinctuur"
          value={effectiveSecondaryId}
          contrastAgainst={config.fieldColor}
          avoidTinctures={[config.fieldColor]}
          helperText="Kies bij voorkeur een contrasterende tinctuur (metaal naast kleur) voor een scherp leesbare schildverdeling."
          onChange={(secondaryFieldColor) =>
            updateConfig({ secondaryFieldColor })
          }
        />
      )}
    </div>
  );
}
