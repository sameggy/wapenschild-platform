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
        <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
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
                  'block w-full cursor-pointer rounded-none border p-3 text-left transition-colors',
                  active
                    ? 'border-[#161613] bg-[#EEEDE8]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#161613]">
                    {localized.label}
                  </span>
                  <span className="rounded-none border border-[#D6D3CB] bg-[#F6F5F1] px-2 py-0.5 text-[10px] text-[#76746E]">
                    {localized.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#76746E]">
                  {localized.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crest Charge Selector (when full) */}
      {config.ornaments === 'full' && (
        <div className="space-y-3 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-sans text-[11px] uppercase tracking-[0.06em] text-[#161613]">
                {locale === 'en'
                  ? 'Crest Charge Above Helmet'
                  : 'Helmteken boven de steekhelm'}
              </h4>
              <p className="mt-0.5 text-[11px] text-[#76746E]">
                {locale === 'en' ? 'Current:' : 'Huidig:'}{' '}
                <strong className="font-normal text-[#161613]">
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
                className="cursor-pointer text-[11px] text-[#161613] underline underline-offset-4 hover:text-[#333333]"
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
                    'flex cursor-pointer flex-col items-center gap-1 rounded-none border p-1.5 transition-colors',
                    active
                      ? 'border-[#161613] bg-[#EEEDE8]'
                      : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777]'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={config.chargeColor}
                    size={24}
                  />
                  <span className="line-clamp-1 text-[10px] text-[#161613]">
                    {localized.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Motto Controls */}
      <div className="space-y-4 border-t border-[#D6D3CB] pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
              {locale === 'en'
                ? 'Family Motto (Scroll)'
                : 'Wapenspreuk (devieslint)'}
            </h3>
            <p className="mt-0.5 text-[12px] text-[#76746E]">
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
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-none border transition-colors',
              config.showMotto
                ? 'border-[#161613] bg-[#161613]'
                : 'border-[#D6D3CB] bg-[#F6F5F1]'
            )}
          >
            <span className="sr-only">
              {locale === 'en' ? 'Show motto scroll' : 'Toon wapenspreuk'}
            </span>
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-none bg-white transition-transform',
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
              className="text-[11px] font-normal tracking-[0.06em] text-[#76746E] uppercase"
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
              className="rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[13px] text-[#161613] focus-visible:border-[#161613] focus-visible:ring-0"
            />
          </div>

          {/* Optional Latin Ribbon Toggle */}
          <div className="rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[12px] text-[#161613]">
                  {t.wizard.motto.latinCheckboxLabel}
                </span>
                <p className="mt-0.5 text-[11px] text-[#76746E]">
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
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-none border transition-colors',
                  useLatin
                    ? 'border-[#161613] bg-[#161613]'
                    : 'border-[#D6D3CB] bg-[#FFFFFF]'
                )}
              >
                <span className="sr-only">
                  {t.wizard.motto.latinCheckboxLabel}
                </span>
                <span
                  className={cn(
                    'inline-block h-3.5 w-3.5 rounded-none bg-white transition-transform',
                    useLatin ? 'translate-x-4' : 'translate-x-0.5'
                  )}
                />
              </button>
            </div>

            {useLatin && (
              <div className="mt-3 space-y-1.5 border-t border-[#D6D3CB] pt-3">
                <Label
                  htmlFor="studio-motto-latin"
                  className="text-[11px] font-normal tracking-[0.06em] text-[#76746E] uppercase"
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
                  className="rounded-none border-[#D6D3CB] bg-[#FFFFFF] font-serif italic text-[#161613] focus-visible:border-[#161613] focus-visible:ring-0"
                />
              </div>
            )}
          </div>
        </div>

        {/* 3 Dynamic Personal Suggestions + Live Refresh Button wired to POST /api/ai/mottos */}
        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.06em] text-[#76746E] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#B5362B]" />
              {t.wizard.motto.suggestedHeading}
            </span>

            <button
              type="button"
              onClick={handleRefreshMottos}
              disabled={isRefreshingMottos}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] disabled:cursor-not-allowed disabled:opacity-60"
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
                    'block w-full cursor-pointer rounded-none border p-3 text-left transition-colors',
                    selected
                      ? 'border-[#161613] bg-[#EEEDE8]'
                      : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-serif text-[16px] font-normal text-[#161613]">
                      &ldquo;{displayMotto}&rdquo;
                    </span>
                    <span className="font-serif text-[12px] italic text-[#76746E]">
                      {suggestion.latin}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#76746E]">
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
