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
  getSecondaryMetal,
  isMetal,
} from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import type { ChargeCategory, ChargeLayout, TinctureId } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';
import {
  localizeCharge,
  localizeChargeCategory,
  localizeChargeLayout,
} from './studioI18n';

export function ChargesTab() {
  const { locale } = useLocale();
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const [categoryFilter, setCategoryFilter] = useState<ChargeCategory | 'alle'>(
    'alle'
  );

  const visibleCharges =
    categoryFilter === 'alle' ? CHARGES : getChargesByCategory(categoryFilter);
  const selectedMainCharge = localizeCharge(
    getCharge(config.mainCharge),
    locale
  );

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

  const isChiefTriad = config.chargeLayout === 'chief-triad';
  const showsChiefPairSection =
    isChiefTriad ||
    config.chargeLayout === 'in-chief-two' ||
    (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief');

  const chiefSurface: TinctureId =
    config.ordinary === 'chief' && config.ordinaryColor
      ? config.ordinaryColor
      : config.fieldColor;

  const effectiveChiefCharge =
    config.chiefCharge ?? (isChiefTriad ? 'peony' : undefined);
  const effectiveChiefColor =
    config.chiefChargeColor ?? getPreferredContrastTincture(chiefSurface);

  const effectiveCenterCharge = config.chiefCenterCharge ?? 'star-8';
  const effectiveCenterColor =
    config.chiefCenterChargeColor ??
    (isMetal(effectiveChiefColor) && !isMetal(chiefSurface)
      ? getSecondaryMetal(effectiveChiefColor)
      : getPreferredContrastTincture(chiefSurface));

  const handleLayoutChange = (nextLayout: ChargeLayout) => {
    const surface =
      config.ordinary === 'chief' && config.ordinaryColor
        ? config.ordinaryColor
        : config.fieldColor;

    if (nextLayout === 'chief-triad') {
      const nextFlankColor =
        config.chiefChargeColor ?? getPreferredContrastTincture(surface);
      const nextCenterColor =
        config.chiefCenterChargeColor ??
        (isMetal(nextFlankColor) && !isMetal(surface)
          ? getSecondaryMetal(nextFlankColor)
          : getPreferredContrastTincture(surface));

      updateConfig({
        chargeLayout: 'chief-triad',
        chiefCharge: config.chiefCharge ?? 'peony',
        chiefChargeColor: nextFlankColor,
        chiefCenterCharge: config.chiefCenterCharge ?? 'star-8',
        chiefCenterChargeColor: nextCenterColor,
      });
      return;
    }

    const needsChief =
      nextLayout === 'in-chief-two' ||
      (nextLayout === 'with-ordinary' && config.ordinary === 'chief');

    if (needsChief && !config.chiefCharge) {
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

  return (
    <div className="space-y-6">
      {/* Main Charge Picker (all 19 charges including Peony) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-sans text-sm font-medium text-[#111827]">
            {locale === 'en' ? 'Primary Charge' : 'Hoofdfiguur'}
          </h3>
          <span className="text-xs text-[#6B7280]">
            {locale === 'en' ? 'Selected:' : 'Gekozen:'}{' '}
            <strong className="font-medium text-[#111827]">
              {selectedMainCharge.name}
            </strong>
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('alle')}
            className={cn(
              'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
              categoryFilter === 'alle'
                ? 'border-[#264B96] bg-[#264B96] text-white'
                : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
            )}
          >
            {locale === 'en'
              ? `All (${CHARGES.length})`
              : `Alle (${CHARGES.length})`}
          </button>
          {CHARGE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                categoryFilter === cat.id
                  ? 'border-[#264B96] bg-[#264B96] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
              )}
            >
              {localizeChargeCategory(cat.id, cat.label, locale)}
            </button>
          ))}
        </div>

        {/* Charge Icon Grid */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {visibleCharges.map((charge) => {
            const active = config.mainCharge === charge.id;
            const localized = localizeCharge(charge, locale);
            return (
              <button
                key={charge.id}
                type="button"
                onClick={() => updateConfig({ mainCharge: charge.id })}
                aria-pressed={active}
                title={`${localized.name} — ${localized.shortMeaning}`}
                className={cn(
                  'group flex flex-col items-center gap-1 rounded-md border px-2 py-2.5 text-center transition-colors',
                  active
                    ? 'border-[#264B96] bg-[#EEF2FA]/60 ring-1 ring-[#264B96]/30'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                )}
              >
                <ChargeIcon
                  charge={charge.id}
                  tincture={config.chargeColor}
                  size={34}
                  className="transition-transform group-hover:scale-105"
                />
                <span className="line-clamp-1 text-[11px] font-medium text-[#111827]">
                  {localized.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Symbolism blurb of selected main charge */}
        <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2.5 text-xs leading-relaxed text-[#4B5563]">
          <strong className="font-medium text-[#111827]">
            {selectedMainCharge.name}:
          </strong>{' '}
          {selectedMainCharge.symbolism}
        </div>
      </div>

      {/* Main Charge Color */}
      <TincturePicker
        label={
          locale === 'en'
            ? 'Primary Charge Tincture'
            : 'Tinctuur van de hoofdfiguur'
        }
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
            ? locale === 'en'
              ? 'The primary charge rests upon the ordinary — choose a tincture that contrasts with the ordinary.'
              : 'De hoofdfiguur rust op het herautstuk — kies een contrasterende tinctuur tegenover het herautstuk.'
            : locale === 'en'
              ? 'Place a metal on a colour field, or a colour on a metal field, to satisfy classical heraldry.'
              : 'Kies bij voorkeur een metaal op een kleurveld, of een kleur op een metaalveld.'
        }
        onChange={(chargeColor) => updateConfig({ chargeColor })}
      />

      {/* Charge Layout (all 5 layouts including chief-triad) */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-sm font-medium text-[#111827]">
            {locale === 'en'
              ? 'Arrangement & Composition'
              : 'Schikking & compositie'}
          </h3>
          <span className="text-xs text-[#6B7280]">
            {CHARGE_LAYOUTS.length}{' '}
            {locale === 'en' ? 'layouts' : 'composities'}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CHARGE_LAYOUTS.map((layout) => {
            const active = config.chargeLayout === layout.id;
            const localized = localizeChargeLayout(layout, locale);
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => handleLayoutChange(layout.id)}
                aria-pressed={active}
                className={cn(
                  'rounded-md border p-3 text-left transition-colors',
                  active
                    ? 'border-[#264B96] bg-[#EEF2FA]/60 ring-1 ring-[#264B96]/30'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                )}
              >
                <div className="text-xs font-medium text-[#111827]">
                  {localized.label}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#6B7280]">
                  {localized.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chief Flanking Pair (for chief-triad, in-chief-two, or chief ordinary) */}
      {showsChiefPairSection && (
        <div className="space-y-4 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#111827]">
                {isChiefTriad
                  ? locale === 'en'
                    ? 'Flanking Charges (Left & Right in Chief)'
                    : 'Flankerende figuren (links & rechts in schildhoofd)'
                  : locale === 'en'
                    ? 'Accompanying Charges in Chief'
                    : 'Begeleidende figuren in het schildhoofd'}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                {isChiefTriad
                  ? locale === 'en'
                    ? 'Two symmetrical emblems flanking the central beacon in the upper shield.'
                    : 'Twee symmetrische symbolen aan weerszijden van het centrale baken.'
                  : locale === 'en'
                    ? 'Two smaller emblems across the upper shield or chief band.'
                    : 'Twee kleinere symbolen bovenin het schild of in het schildhoofd.'}
              </p>
            </div>
            {!isChiefTriad && config.chiefCharge && (
              <button
                type="button"
                onClick={() =>
                  updateConfig({
                    chiefCharge: undefined,
                    chiefChargeColor: undefined,
                  })
                }
                className="shrink-0 text-[11px] font-medium text-[#264B96] underline-offset-2 hover:underline"
              >
                {locale === 'en' ? 'Remove' : 'Verwijder'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = effectiveChiefCharge === charge.id;
              const localized = localizeCharge(charge, locale);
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
                  title={localized.name}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded border p-1.5 transition-colors',
                    active
                      ? 'border-[#264B96] bg-white ring-1 ring-[#264B96]/35'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={effectiveChiefColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-[#111827]">
                    {localized.name}
                  </span>
                </button>
              );
            })}
          </div>

          {effectiveChiefCharge && (
            <TincturePicker
              label={
                isChiefTriad
                  ? locale === 'en'
                    ? 'Flanking Charges Tincture'
                    : 'Tinctuur flankerende figuren'
                  : locale === 'en'
                    ? 'Chief Charges Tincture'
                    : 'Tinctuur schildhoofdfiguren'
              }
              value={effectiveChiefColor}
              contrastAgainst={chiefSurface}
              onChange={(chiefChargeColor) =>
                updateConfig({ chiefChargeColor })
              }
            />
          )}
        </div>
      )}

      {/* Central Chief Symbol (specifically for chief-triad) */}
      {isChiefTriad && (
        <div className="space-y-4 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-4">
          <div>
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#111827]">
              {locale === 'en'
                ? 'Central Chief Emblem (Centre)'
                : 'Centraal schildhoofdsymbool (midden)'}
            </h4>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              {locale === 'en'
                ? 'The central beacon in chief (e.g. a golden eight-pointed star between two silver peonies).'
                : 'Het middelste baken in het schildhoofd (bijv. een gouden achtpuntige ster tussen twee zilveren pioenen).'}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = effectiveCenterCharge === charge.id;
              const localized = localizeCharge(charge, locale);
              return (
                <button
                  key={charge.id}
                  type="button"
                  onClick={() =>
                    updateConfig({
                      chiefCenterCharge: charge.id,
                      chiefCenterChargeColor: effectiveCenterColor,
                    })
                  }
                  aria-pressed={active}
                  title={localized.name}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded border p-1.5 transition-colors',
                    active
                      ? 'border-[#264B96] bg-white ring-1 ring-[#264B96]/35'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={effectiveCenterColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-[#111827]">
                    {localized.name}
                  </span>
                </button>
              );
            })}
          </div>

          <TincturePicker
            label={
              locale === 'en'
                ? 'Central Chief Emblem Tincture'
                : 'Tinctuur centraal schildhoofdsymbool'
            }
            value={effectiveCenterColor}
            contrastAgainst={chiefSurface}
            onChange={(chiefCenterChargeColor) =>
              updateConfig({ chiefCenterChargeColor })
            }
          />
        </div>
      )}
    </div>
  );
}
