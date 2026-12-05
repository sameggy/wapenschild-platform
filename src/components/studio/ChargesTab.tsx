'use client';

import React, { useState } from 'react';
import { ChargeIcon } from '@/components/heraldry';
import {
  CHARGES,
  CHARGE_CATEGORIES,
  CHARGE_LAYOUTS,
  getCharge,
  getChargesByCategory,
  getPreferredContrastTincture,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import type { ChargeCategory, ChargeLayout, TinctureId } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';

export function ChargesTab() {
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const [categoryFilter, setCategoryFilter] = useState<ChargeCategory | 'alle'>(
    'alle'
  );

  const visibleCharges =
    categoryFilter === 'alle' ? CHARGES : getChargesByCategory(categoryFilter);
  const selectedMainCharge = getCharge(config.mainCharge);

  // Determine the immediate background behind the main charge for accurate Rule of Tincture hints
  const mainChargeOnOrdinary =
    config.ordinary !== 'none' &&
    config.ordinary !== 'chief' &&
    config.chargeLayout === 'with-ordinary' &&
    Boolean(config.ordinaryColor);

  const mainChargeSurface: TinctureId =
    mainChargeOnOrdinary && config.ordinaryColor
      ? config.ordinaryColor
      : config.fieldColor;

  const showsChiefSection =
    config.chargeLayout === 'in-chief-two' ||
    (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief');

  const chiefSurface: TinctureId =
    config.ordinary === 'chief' && config.ordinaryColor
      ? config.ordinaryColor
      : config.fieldColor;

  const handleLayoutChange = (nextLayout: ChargeLayout) => {
    const needsChief =
      nextLayout === 'in-chief-two' ||
      (nextLayout === 'with-ordinary' && config.ordinary === 'chief');

    if (needsChief && !config.chiefCharge) {
      const surface =
        config.ordinary === 'chief' && config.ordinaryColor
          ? config.ordinaryColor
          : config.fieldColor;
      updateConfig({
        chargeLayout: nextLayout,
        chiefCharge: 'star-8',
        chiefChargeColor:
          config.chiefChargeColor ?? getPreferredContrastTincture(surface),
      });
      return;
    }

    updateConfig({ chargeLayout: nextLayout });
  };

  const effectiveChiefColor =
    config.chiefChargeColor ??
    getPreferredContrastTincture(chiefSurface);

  return (
    <div className="space-y-6">
      {/* Main Charge Picker */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-sans text-sm font-semibold text-ink">
            Hoofdfiguur
          </h3>
          <span className="text-xs text-ink-muted">
            Gekozen:{' '}
            <strong className="font-medium text-ink">
              {selectedMainCharge.name}
            </strong>
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('alle')}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
              categoryFilter === 'alle'
                ? 'border-burgundy bg-burgundy text-parchment'
                : 'border-hairline bg-ivory text-ink-muted hover:border-gold hover:text-ink'
            )}
          >
            Alle ({CHARGES.length})
          </button>
          {CHARGE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                categoryFilter === cat.id
                  ? 'border-burgundy bg-burgundy text-parchment'
                  : 'border-hairline bg-ivory text-ink-muted hover:border-gold hover:text-ink'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Charge Icon Grid */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {visibleCharges.map((charge) => {
            const active = config.mainCharge === charge.id;
            return (
              <button
                key={charge.id}
                type="button"
                onClick={() => updateConfig({ mainCharge: charge.id })}
                aria-pressed={active}
                title={`${charge.name} — ${charge.shortMeaning}`}
                className={cn(
                  'group flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <ChargeIcon
                  charge={charge.id}
                  tincture={config.chargeColor}
                  size={36}
                  className="transition-transform group-hover:scale-105"
                />
                <span className="line-clamp-1 text-[11px] font-semibold text-ink">
                  {charge.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Symbolism blurb of selected main charge */}
        <div className="rounded-lg border border-hairline bg-parchment/60 px-3 py-2.5 text-xs leading-relaxed text-ink-muted">
          <strong className="font-semibold text-ink">
            {selectedMainCharge.name}:
          </strong>{' '}
          {selectedMainCharge.symbolism}
        </div>
      </div>

      {/* Main Charge Color */}
      <TincturePicker
        label="Tinctuur van de hoofdfiguur"
        value={config.chargeColor}
        contrastAgainst={mainChargeSurface}
        avoidTinctures={
          !mainChargeOnOrdinary &&
          config.division !== 'plain' &&
          config.secondaryFieldColor
            ? [config.fieldColor, config.secondaryFieldColor]
            : []
        }
        helperText={
          mainChargeOnOrdinary
            ? 'De hoofdfiguur rust op het herautstuk — kies een contrasterende tinctuur tegenover het herautstuk.'
            : 'Kies bij voorkeur een metaal op een kleurveld, of een kleur op een metaalveld.'
        }
        onChange={(chargeColor) => updateConfig({ chargeColor })}
      />

      {/* Charge Layout */}
      <div className="space-y-2.5">
        <h3 className="font-sans text-sm font-semibold text-ink">
          Schikking &amp; compositie
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CHARGE_LAYOUTS.map((layout) => {
            const active = config.chargeLayout === layout.id;
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => handleLayoutChange(layout.id)}
                aria-pressed={active}
                className={cn(
                  'rounded-lg border p-3 text-left transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <div className="text-xs font-semibold text-ink">
                  {layout.label}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {layout.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Chief Charge & Chief Charge Color */}
      {showsChiefSection && (
        <div className="space-y-4 rounded-xl border border-gold/35 bg-parchment/55 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink">
                Begeleidende figuren in het schildhoofd
              </h4>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Twee kleinere symbolen bovenin het schild of in het schildhoofd.
              </p>
            </div>
            {config.chiefCharge && (
              <button
                type="button"
                onClick={() =>
                  updateConfig({
                    chiefCharge: undefined,
                    chiefChargeColor: undefined,
                  })
                }
                className="text-[11px] font-medium text-burgundy underline-offset-2 hover:underline"
              >
                Verwijder
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = config.chiefCharge === charge.id;
              return (
                <button
                  key={charge.id}
                  type="button"
                  onClick={() =>
                    updateConfig({
                      chiefCharge: charge.id,
                      chiefChargeColor: effectiveChiefColor,
                    })
                  }
                  aria-pressed={active}
                  title={charge.name}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-md border p-1.5 transition-all',
                    active
                      ? 'border-burgundy bg-burgundy/[0.08] ring-1 ring-burgundy/35'
                      : 'border-hairline bg-ivory hover:border-gold/70'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={effectiveChiefColor}
                    size={26}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-ink">
                    {charge.name}
                  </span>
                </button>
              );
            })}
          </div>

          {config.chiefCharge && (
            <TincturePicker
              label="Tinctuur schildhoofdfiguren"
              value={effectiveChiefColor}
              contrastAgainst={chiefSurface}
              onChange={(chiefChargeColor) =>
                updateConfig({ chiefChargeColor })
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
