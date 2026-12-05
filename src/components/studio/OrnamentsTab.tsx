'use client';

import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { ChargeIcon } from '@/components/heraldry';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CHARGES,
  ORNAMENT_STYLES,
  getCharge,
  synthesizePersonalMottos,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';

export function OrnamentsTab() {
  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const personalMottos = useMemo(
    () =>
      synthesizePersonalMottos({
        ...surveyAnswers,
        familyName: config.familyName || surveyAnswers.familyName,
      }),
    [surveyAnswers, config.familyName]
  );

  const activeCrestCharge = config.crestCharge ?? config.mainCharge;
  const useLatin = Boolean(config.useLatinMotto);

  return (
    <div className="space-y-6">
      {/* Ornament Styles */}
      <div className="space-y-2.5">
        <h3 className="font-sans text-sm font-medium text-[#111827]">
          Helm, dekkleden &amp; helmteken
        </h3>
        <div className="space-y-2">
          {ORNAMENT_STYLES.map((style) => {
            const active = config.ornaments === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => updateConfig({ ornaments: style.id })}
                aria-pressed={active}
                className={cn(
                  'block w-full rounded-md border p-3 text-left transition-colors',
                  active
                    ? 'border-[#264B96] bg-[#EEF2FA]/60 ring-1 ring-[#264B96]/30'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#111827]">
                    {style.label}
                  </span>
                  <span className="rounded border border-[#E5E7EB] bg-[#F8F9FB] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                    {style.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
                  {style.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crest Charge Selector (when full) */}
      {config.ornaments === 'full' && (
        <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#111827]">
                Helmteken boven de steekhelm
              </h4>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                Huidig:{' '}
                <strong className="font-medium text-[#111827]">
                  {getCharge(activeCrestCharge).name}
                </strong>
                {!config.crestCharge && ' (volgt hoofdfiguur)'}
              </p>
            </div>
            {config.crestCharge && (
              <button
                type="button"
                onClick={() => updateConfig({ crestCharge: undefined })}
                className="text-[11px] font-medium text-[#264B96] underline-offset-2 hover:underline"
              >
                Volg hoofdfiguur
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = activeCrestCharge === charge.id;
              return (
                <button
                  key={charge.id}
                  type="button"
                  onClick={() => updateConfig({ crestCharge: charge.id })}
                  aria-pressed={active}
                  title={charge.name}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded border p-1.5 transition-colors',
                    active
                      ? 'border-[#264B96] bg-white ring-1 ring-[#264B96]/35'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={config.chargeColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-[#111827]">
                    {charge.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Motto Controls */}
      <div className="space-y-4 border-t border-[#E5E7EB] pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-sans text-sm font-medium text-[#111827]">
              Wapenspreuk (devieslint)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Toon een persoonlijk familiedevies op het lint onder het wapenschild.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.showMotto}
            onClick={() => updateConfig({ showMotto: !config.showMotto })}
            className={cn(
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors',
              config.showMotto
                ? 'border-[#264B96] bg-[#264B96]'
                : 'border-[#D1D5DB] bg-[#F8F9FB]'
            )}
          >
            <span className="sr-only">Toon wapenspreuk</span>
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white shadow-2xs transition-transform',
                config.showMotto ? 'translate-x-5' : 'translate-x-1'
              )}
            />
          </button>
        </div>

        <div className={cn('space-y-3.5', !config.showMotto && 'opacity-55')}>
          {/* Personal Dutch Motto Input */}
          <div className="space-y-1.5">
            <Label
              htmlFor="studio-motto"
              className="text-xs font-medium text-[#111827]"
            >
              Persoonlijke Nederlandse wapenspreuk
            </Label>
            <Input
              id="studio-motto"
              value={config.motto}
              onChange={(e) =>
                updateConfig(
                  {
                    motto: e.target.value,
                    mottoTranslation: e.target.value || undefined,
                    showMotto: true,
                  },
                  { recordHistory: false }
                )
              }
              placeholder="Bijv. Door anderen op te tillen, stijgen wij"
              maxLength={100}
              className="border-[#E5E7EB] bg-white text-[#111827] focus-visible:border-[#264B96] focus-visible:ring-[#264B96]/25"
            />
          </div>

          {/* Optional Latin Ribbon Toggle */}
          <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-[#111827]">
                  Toon Latijnse vertaling op het lint
                </span>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  Laat de Latijnse vorm op het devieslint verschijnen terwijl de Nederlandse betekenis in het Wapendossier staat.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={useLatin}
                onClick={() =>
                  updateConfig({
                    useLatinMotto: !useLatin,
                    showMotto: true,
                  })
                }
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors',
                  useLatin
                    ? 'border-[#264B96] bg-[#264B96]'
                    : 'border-[#D1D5DB] bg-white'
                )}
              >
                <span className="sr-only">Toon Latijnse vertaling op het lint</span>
                <span
                  className={cn(
                    'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-2xs transition-transform',
                    useLatin ? 'translate-x-4' : 'translate-x-0.5'
                  )}
                />
              </button>
            </div>

            {useLatin && (
              <div className="mt-3 space-y-1.5 border-t border-[#E5E7EB] pt-3">
                <Label
                  htmlFor="studio-motto-latin"
                  className="text-xs font-medium text-[#111827]"
                >
                  Latijnse vertaling voor het lint
                </Label>
                <Input
                  id="studio-motto-latin"
                  value={config.mottoLatin ?? ''}
                  onChange={(e) =>
                    updateConfig(
                      {
                        mottoLatin: e.target.value || undefined,
                        useLatinMotto: true,
                        showMotto: true,
                      },
                      { recordHistory: false }
                    )
                  }
                  placeholder="Bijv. Levando Alios Ascendimus"
                  maxLength={100}
                  className="border-[#E5E7EB] bg-white font-serif italic text-[#111827] focus-visible:border-[#264B96] focus-visible:ring-[#264B96]/25"
                />
              </div>
            )}
          </div>
        </div>

        {/* 3 Dynamic Personal Suggestions from synthesizePersonalMottos */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827]">
              <Sparkles className="h-3.5 w-3.5 text-[#264B96]" />
              Persoonlijke spreuksuggesties
            </span>
            <span className="text-[11px] text-[#6B7280]">
              Op basis van uw familieverhaal
            </span>
          </div>

          <div className="space-y-2">
            {personalMottos.map((suggestion) => {
              const selected =
                config.showMotto &&
                config.motto.trim().toLowerCase() ===
                  suggestion.dutch.toLowerCase();
              return (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() =>
                    updateConfig({
                      motto: suggestion.dutch,
                      mottoLatin: suggestion.latin,
                      mottoTranslation: suggestion.dutch,
                      showMotto: true,
                    })
                  }
                  className={cn(
                    'block w-full rounded-md border p-3 text-left transition-colors',
                    selected
                      ? 'border-[#264B96] bg-[#EEF2FA]/65 ring-1 ring-[#264B96]/30'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-serif text-sm font-medium text-[#111827]">
                      &ldquo;{suggestion.dutch}&rdquo;
                    </span>
                    <span className="font-serif text-xs italic text-[#264B96]">
                      {suggestion.latin}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
                    {suggestion.rationale}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
