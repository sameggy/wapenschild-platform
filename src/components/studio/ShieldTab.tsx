'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DIVISIONS,
  SHIELD_SHAPES,
  analyzeSurnameEtymology,
  detectCantingArms,
  getCharge,
  getPreferredContrastTincture,
  getTincture,
} from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import type { DivisionId, ShieldShape } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { TincturePicker } from './TincturePicker';
import {
  localizeCharge,
  localizeDivisionLabel,
  localizeShieldShape,
} from './studioI18n';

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
        fill="#EEEDE8"
        stroke="#161613"
        strokeWidth="1.5"
      />
      <path
        d={pathByShape[shape]}
        fill="none"
        stroke="#777777"
        strokeOpacity="0.45"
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
        stroke="#1C1E21"
        strokeWidth="1.25"
      />
    </svg>
  );
}

export function ShieldTab() {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const primaryTincture = getTincture(config.fieldColor);
  const effectiveSecondaryId =
    config.secondaryFieldColor ??
    getPreferredContrastTincture(config.fieldColor);
  const secondaryTincture = getTincture(effectiveSecondaryId);
  const cantingMatch = detectCantingArms(config.familyName);
  const localizedEtymology = cantingMatch
    ? analyzeSurnameEtymology(config.familyName, locale)
    : null;
  const cantingDisplayLabel =
    locale === 'en' && localizedEtymology
      ? localizedEtymology.literalMeaning
      : cantingMatch?.displayRoot ?? '';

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
            <Label
              htmlFor="studio-family-name"
              className="text-[11px] font-normal tracking-[0.06em] text-[#76746E] uppercase"
            >
              {t.wizard.origin.familyNameLabel}
            </Label>
            <Input
              id="studio-family-name"
              value={config.familyName}
              onChange={(e) =>
                updateConfig(
                  { familyName: e.target.value },
                  { recordHistory: false }
                )
              }
              placeholder={
                locale === 'en' ? 'e.g. Eggermont, Miller' : 'Bijv. Eggermont'
              }
              maxLength={80}
              className="rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[13px] text-[#161613] focus-visible:border-[#161613] focus-visible:ring-0"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="studio-founded-year"
              className="text-[11px] font-normal tracking-[0.06em] text-[#76746E] uppercase"
            >
              {locale === 'en' ? 'Since (optional)' : 'Sinds (optioneel)'}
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
              placeholder={locale === 'en' ? 'e.g. 1894' : 'Bijv. 1894'}
              maxLength={12}
              className="rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[13px] text-[#161613] focus-visible:border-[#161613] focus-visible:ring-0"
            />
          </div>
        </div>

        {/* Live Canting Arms discovery callout */}
        {cantingMatch && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-3.5 py-2.5 text-[12px]">
            <div className="flex min-w-0 items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B5362B]" />
              <p className="leading-snug text-[#161613]">
                {locale === 'en' ? (
                  <>
                    <strong className="font-normal underline underline-offset-2">
                      Canting arms detected:
                    </strong>{' '}
                    &ldquo;{cantingDisplayLabel}&rdquo; points heraldically
                    to{' '}
                    <strong className="font-normal">
                      {
                        localizeCharge(
                          getCharge(cantingMatch.suggestedCharge),
                          locale
                        ).name
                      }
                    </strong>
                    .
                  </>
                ) : (
                  <>
                    <strong className="font-normal underline underline-offset-2">
                      Sprekend wapen herkend:
                    </strong>{' '}
                    &ldquo;{cantingMatch.displayRoot}&rdquo; verwijst heraldisch
                    naar{' '}
                    <strong className="font-normal">
                      {getCharge(cantingMatch.suggestedCharge).name}
                    </strong>
                    .
                  </>
                )}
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
                className="shrink-0 cursor-pointer rounded-none bg-[#161613] px-3 py-1 text-[11px] font-normal text-white transition-colors hover:bg-[#333333]"
              >
                {locale === 'en' ? 'Apply' : 'Pas toe'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4 Shield Shapes */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            {locale === 'en' ? 'Shield Shape' : 'Schildvorm'}
          </h3>
          <span className="text-[11px] text-[#76746E]">
            {locale === 'en' ? '4 classical forms' : '4 klassieke vormen'}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SHIELD_SHAPES.map((shape) => {
            const active = config.shieldShape === shape.id;
            const localized = localizeShieldShape(shape, locale);
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => updateConfig({ shieldShape: shape.id })}
                aria-pressed={active}
                className={cn(
                  'flex min-w-0 cursor-pointer items-center gap-3 rounded-none border p-2.5 text-left transition-colors',
                  active
                    ? 'border-[#161613] bg-[#EEEDE8]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                )}
              >
                <ShieldShapeMiniature shape={shape.id} />
                <div className="min-w-0">
                  <div className="text-[12px] text-[#161613]">
                    {localized.label}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#76746E]">
                    {localized.subtitle}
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
          <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            {locale === 'en' ? 'Field Division' : 'Schildverdeling'}
          </h3>
          <span className="text-[11px] text-[#76746E]">
            {locale === 'en' ? '6 partitions' : '6 verdelingen'}
          </span>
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
                  'flex cursor-pointer flex-col items-center gap-1.5 rounded-none border px-2.5 py-2.5 text-center transition-colors',
                  active
                    ? 'border-[#161613] bg-[#EEEDE8]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                )}
              >
                <DivisionMiniature
                  division={div.id}
                  primaryHex={primaryTincture.hex}
                  secondaryHex={secondaryTincture.hex}
                />
                <span className="text-[12px] leading-tight text-[#161613]">
                  {localizeDivisionLabel(div, locale)}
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
            ? locale === 'en'
              ? 'Field Tincture (Background)'
              : 'Veldtinctuur (achtergrond)'
            : locale === 'en'
              ? 'Primary Field Tincture'
              : 'Eerste veldtinctuur'
        }
        value={config.fieldColor}
        onChange={(fieldColor) => updateConfig({ fieldColor })}
      />

      {/* Secondary Field Tincture */}
      {config.division !== 'plain' && (
        <TincturePicker
          label={
            locale === 'en' ? 'Secondary Field Tincture' : 'Tweede veldtinctuur'
          }
          value={effectiveSecondaryId}
          contrastAgainst={config.fieldColor}
          avoidTinctures={[config.fieldColor]}
          helperText={
            locale === 'en'
              ? 'Prefer a contrasting tincture (metal beside colour) for a crisp, legible field partition.'
              : 'Kies bij voorkeur een contrasterende tinctuur (metaal naast kleur) voor een scherp leesbare schildverdeling.'
          }
          onChange={(secondaryFieldColor) =>
            updateConfig({ secondaryFieldColor })
          }
        />
      )}
    </div>
  );
}
