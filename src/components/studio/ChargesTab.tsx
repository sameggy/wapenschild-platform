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
          <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            {locale === 'en' ? 'Primary Charge' : 'Hoofdfiguur'}
          </h3>
          <span className="text-[12px] text-[#76746E]">
            {locale === 'en' ? 'Selected:' : 'Gekozen:'}{' '}
            <strong className="font-normal text-[#161613]">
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
              'cursor-pointer rounded-none border px-2.5 py-1 text-[11px] font-normal transition-colors',
              categoryFilter === 'alle'
                ? 'border-[#161613] bg-[#161613] text-white'
                : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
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
                'cursor-pointer rounded-none border px-2.5 py-1 text-[11px] font-normal transition-colors',
                categoryFilter === cat.id
                  ? 'border-[#161613] bg-[#161613] text-white'
                  : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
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
                  'group flex cursor-pointer flex-col items-center gap-1 rounded-none border px-2 py-2.5 text-center transition-colors',
                  active
                    ? 'border-[#161613] bg-[#EEEDE8]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                )}
              >
                <ChargeIcon
                  charge={charge.id}
                  tincture={config.chargeColor}
                  size={34}
                  className="transition-transform group-hover:scale-105"
                />
                <span className="line-clamp-1 text-[11px] text-[#161613]">
                  {localized.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Symbolism blurb of selected main charge */}
        <div className="rounded-none border border-[#D6D3CB] bg-[#F6F5F1] px-3.5 py-2.5 text-[12px] leading-[18px] text-[#76746E]">
          <strong className="font-normal text-[#161613]">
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
          <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            {locale === 'en'
              ? 'Arrangement & Composition'
              : 'Schikking & compositie'}
          </h3>
          <span className="text-[11px] text-[#76746E]">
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
                  'cursor-pointer rounded-none border p-3 text-left transition-colors',
                  active
                    ? 'border-[#161613] bg-[#EEEDE8]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                )}
              >
                <div className="text-[12px] text-[#161613]">
                  {localized.label}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#76746E]">
                  {localized.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chief Flanking Pair (for chief-triad, in-chief-two, or chief ordinary) */}
      {showsChiefPairSection && (
        <div className="space-y-4 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-sans text-[11px] uppercase tracking-[0.06em] text-[#161613]">
                {isChiefTriad
                  ? locale === 'en'
                    ? 'Flanking Charges (Left & Right in Chief)'
                    : 'Flankerende figuren (links & rechts in schildhoofd)'
                  : locale === 'en'
                    ? 'Accompanying Charges in Chief'
                    : 'Begeleidende figuren in het schildhoofd'}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#76746E]">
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
                className="shrink-0 cursor-pointer text-[11px] text-[#161613] underline underline-offset-4 hover:text-[#333333]"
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
                    'flex cursor-pointer flex-col items-center gap-1 rounded-none border p-1.5 transition-colors',
                    active
                      ? 'border-[#161613] bg-[#EEEDE8]'
                      : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={effectiveChiefColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] text-[#161613]">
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
        <div className="space-y-4 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-4">
          <div>
            <h4 className="font-sans text-[11px] uppercase tracking-[0.06em] text-[#161613]">
              {locale === 'en'
                ? 'Central Chief Emblem (Centre)'
                : 'Centraal schildhoofdsymbool (midden)'}
            </h4>
            <p className="mt-0.5 text-[11px] text-[#76746E]">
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
                    'flex cursor-pointer flex-col items-center gap-1 rounded-none border p-1.5 transition-colors',
                    active
                      ? 'border-[#161613] bg-[#EEEDE8]'
                      : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={effectiveCenterColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] text-[#161613]">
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
