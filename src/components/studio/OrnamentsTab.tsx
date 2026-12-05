'use client';

import React, { useMemo, useRef, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { ChargeIcon } from '@/components/heraldry';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CHARGES,
  ORNAMENT_STYLES,
  getCharge,
  synthesizePersonalMottos,
} from '@/lib/heraldry';
import type { LocalizedMottoSuggestion } from '@/lib/heraldry/mottoSynthesizer';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';
import { localizeCharge, localizeOrnamentStyle } from './studioI18n';

export function OrnamentsTab() {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const effectiveFamilyName = config.familyName || surveyAnswers.familyName;
  const contextKey = `${locale}:${effectiveFamilyName.trim().toLowerCase()}`;

  const defaultMottos = useMemo(
    () =>
      synthesizePersonalMottos(
        {
          ...surveyAnswers,
          familyName: effectiveFamilyName,
        },
        { count: 3, locale }
      ),
    [surveyAnswers, effectiveFamilyName, locale]
  );

  const [refreshedState, setRefreshedState] = useState<{
    key: string;
    mottos: LocalizedMottoSuggestion[];
    source: 'openrouter' | 'local';
  } | null>(null);
  const [isRefreshingMottos, setIsRefreshingMottos] = useState(false);

  const seedRef = useRef(0);
  const seenMottosRef = useRef<{ key: string; items: string[] }>({
    key: contextKey,
    items: [],
  });

  const personalMottos =
    refreshedState && refreshedState.key === contextKey
      ? refreshedState.mottos
      : defaultMottos;

  const activeCrestCharge = config.crestCharge ?? config.mainCharge;
  const activeCrestLocalized = localizeCharge(
    getCharge(activeCrestCharge),
    locale
  );
  const useLatin = Boolean(config.useLatinMotto);

  const handleRefreshMottos = async () => {
    if (isRefreshingMottos) return;

    if (seenMottosRef.current.key !== contextKey) {
      seenMottosRef.current = { key: contextKey, items: [] };
      seedRef.current = 0;
    }

    const currentTexts = personalMottos.flatMap((m) => [
      m.text,
      m.dutch,
      m.english,
    ]);
    const mergedSeen = Array.from(
      new Set(
        [...seenMottosRef.current.items, ...currentTexts]
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );
    // Keep within API schema cap (max 40 excludeMottos)
    const excludeMottos = mergedSeen.slice(-36);
    seenMottosRef.current = { key: contextKey, items: excludeMottos };
    seedRef.current += 1;
    const nextSeed = seedRef.current;

    setIsRefreshingMottos(true);
    try {
      const response = await fetch('/api/ai/mottos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: {
            ...surveyAnswers,
            familyName: effectiveFamilyName,
          },
          locale,
          excludeMottos,
          seed: nextSeed,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          mottos?: LocalizedMottoSuggestion[];
          source?: 'openrouter' | 'local';
        };
        if (Array.isArray(data.mottos) && data.mottos.length > 0) {
          setRefreshedState({
            key: contextKey,
            mottos: data.mottos.slice(0, 3),
            source: data.source === 'openrouter' ? 'openrouter' : 'local',
          });
          return;
        }
      }
    } catch {
      // Graceful fallback to local 32-motto synthesizer below
    } finally {
      setIsRefreshingMottos(false);
    }

    const localFallback = synthesizePersonalMottos(
      {
        ...surveyAnswers,
        familyName: effectiveFamilyName,
      },
      {
        count: 3,
        locale,
        excludeMottos,
        seed: nextSeed,
      }
    );
    setRefreshedState({
      key: contextKey,
      mottos: localFallback,
      source: 'local',
    });
  };

  return (
    <div className="space-y-6">
      {/* Ornament Styles */}
      <div className="space-y-2.5">
        <h3 className="font-sans text-sm font-medium text-[#111827]">
          {locale === 'en'
            ? 'Helmet, Mantling & Crest'
            : 'Helm, dekkleden & helmteken'}
        </h3>
        <div className="space-y-2">
          {ORNAMENT_STYLES.map((style) => {
            const active = config.ornaments === style.id;
            const localized = localizeOrnamentStyle(style, locale);
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => updateConfig({ ornaments: style.id })}
                aria-pressed={active}
                className={cn(
                  'block w-full rounded-md border p-3 text-left transition-colors',
                  active
                    ? 'border-zinc-950 bg-zinc-950/[0.025] ring-1 ring-zinc-950'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#111827]">
                    {localized.label}
                  </span>
                  <span className="rounded border border-[#E5E7EB] bg-[#F8F9FB] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                    {localized.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
                  {localized.description}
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
                {locale === 'en'
                  ? 'Crest Charge Above Helmet'
                  : 'Helmteken boven de steekhelm'}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                {locale === 'en' ? 'Current:' : 'Huidig:'}{' '}
                <strong className="font-medium text-[#111827]">
                  {activeCrestLocalized.name}
                </strong>
                {!config.crestCharge &&
                  (locale === 'en'
                    ? ' (follows primary charge)'
                    : ' (volgt hoofdfiguur)')}
              </p>
            </div>
            {config.crestCharge && (
              <button
                type="button"
                onClick={() => updateConfig({ crestCharge: undefined })}
                className="text-[11px] font-medium text-[#264B96] underline-offset-2 hover:underline"
              >
                {locale === 'en' ? 'Match primary charge' : 'Volg hoofdfiguur'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = activeCrestCharge === charge.id;
              const localized = localizeCharge(charge, locale);
              return (
                <button
                  key={charge.id}
                  type="button"
                  onClick={() => updateConfig({ crestCharge: charge.id })}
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
                    tincture={config.chargeColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-[#111827]">
                    {localized.name}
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
              {locale === 'en'
                ? 'Family Motto (Scroll)'
                : 'Wapenspreuk (devieslint)'}
            </h3>
            <p className="text-xs text-[#6B7280]">
              {locale === 'en'
                ? 'Display a personal family motto on the ribbon beneath the shield.'
                : 'Toon een persoonlijk familiedevies op het lint onder het wapenschild.'}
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
                ? 'border-zinc-950 bg-[#09090B]'
                : 'border-[#D1D5DB] bg-[#F8F9FB]'
            )}
          >
            <span className="sr-only">
              {locale === 'en' ? 'Show motto scroll' : 'Toon wapenspreuk'}
            </span>
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-white shadow-2xs transition-transform',
                config.showMotto ? 'translate-x-5' : 'translate-x-1'
              )}
            />
          </button>
        </div>

        <div className={cn('space-y-3.5', !config.showMotto && 'opacity-55')}>
          {/* Personal Motto Input */}
          <div className="space-y-1.5">
            <Label
              htmlFor="studio-motto"
              className="text-xs font-medium text-[#111827]"
            >
              {locale === 'en'
                ? 'Personal Family Motto'
                : 'Persoonlijke Nederlandse wapenspreuk'}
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
              placeholder={
                locale === 'en'
                  ? 'e.g. By lifting others, we rise'
                  : 'Bijv. Door anderen op te tillen, stijgen wij'
              }
              maxLength={100}
              className="border-[#E5E7EB] bg-white text-[#111827] focus-visible:border-[#264B96] focus-visible:ring-[#264B96]/25"
            />
          </div>

          {/* Optional Latin Ribbon Toggle */}
          <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-[#111827]">
                  {t.wizard.motto.latinCheckboxLabel}
                </span>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  {t.wizard.motto.latinCheckboxHint}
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
                    ? 'border-zinc-950 bg-[#09090B]'
                    : 'border-[#D1D5DB] bg-white'
                )}
              >
                <span className="sr-only">
                  {t.wizard.motto.latinCheckboxLabel}
                </span>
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
                  {t.wizard.motto.latinPreviewLabel}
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
                  placeholder={
                    locale === 'en'
                      ? 'e.g. Levando Alios Ascendimus'
                      : 'Bijv. Levando Alios Ascendimus'
                  }
                  maxLength={100}
                  className="border-[#E5E7EB] bg-white font-serif italic text-[#111827] focus-visible:border-[#264B96] focus-visible:ring-[#264B96]/25"
                />
              </div>
            )}
          </div>
        </div>

        {/* 3 Dynamic Personal Suggestions + Live Refresh Button wired to POST /api/ai/mottos */}
        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827]">
              <Sparkles className="h-3.5 w-3.5 text-[#264B96]" />
              {t.wizard.motto.suggestedHeading}
            </span>

            <button
              type="button"
              onClick={handleRefreshMottos}
              disabled={isRefreshingMottos}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={cn(
                  'h-3 w-3',
                  isRefreshingMottos && 'animate-spin'
                )}
              />
              <span>
                {isRefreshingMottos
                  ? t.wizard.motto.refreshingButton
                  : t.wizard.motto.refreshButton}
              </span>
            </button>
          </div>

          <div className="space-y-2">
            {personalMottos.map((suggestion) => {
              const displayMotto = suggestion.text || suggestion.dutch;
              const selected =
                config.showMotto &&
                (config.motto.trim().toLowerCase() ===
                  displayMotto.toLowerCase() ||
                  config.motto.trim().toLowerCase() ===
                    suggestion.dutch.toLowerCase());
              return (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() =>
                    updateConfig({
                      motto: displayMotto,
                      mottoLatin: suggestion.latin,
                      mottoTranslation: displayMotto,
                      showMotto: true,
                    })
                  }
                  className={cn(
                    'block w-full rounded-md border p-3 text-left transition-colors',
                    selected
                      ? 'border-zinc-950 bg-zinc-950/[0.025] ring-1 ring-zinc-950'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-serif text-sm font-medium text-[#111827]">
                      &ldquo;{displayMotto}&rdquo;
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
