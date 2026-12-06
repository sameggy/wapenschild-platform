"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { synthesizePersonalMottos } from "@/lib/heraldry";
import type { LocalizedMottoSuggestion } from "@/lib/heraldry/mottoSynthesizer";
import { useLocale } from "@/lib/i18n";
import type { SurveyAnswers } from "@/types/heraldry";

interface StepMottoProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

interface MottosApiResponse {
  mottos?: LocalizedMottoSuggestion[];
  source?: "openrouter" | "local";
}

interface MottoBatchState {
  signature: string;
  mottos: LocalizedMottoSuggestion[];
  source: "openrouter" | "local";
  excludeMottos: string[];
  seed: number;
  loading: boolean;
}

const MAX_EXCLUDED_MOTTOS = 60;

function mergeExcludedMottos(
  existing: string[],
  displayed: LocalizedMottoSuggestion[]
): string[] {
  const seen = new Set(existing.map((m) => m.trim().toLowerCase()));
  const next = [...existing];

  for (const item of displayed) {
    const candidates = [item.text, item.dutch, item.english].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );
    for (const text of candidates) {
      const key = text.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        next.push(text.trim().slice(0, 200));
      }
    }
  }

  return next.length > MAX_EXCLUDED_MOTTOS
    ? next.slice(next.length - MAX_EXCLUDED_MOTTOS)
    : next;
}

export function StepMotto({ answers, onUpdate }: StepMottoProps) {
  const { locale, t } = useLocale();
  const safeValues = Array.isArray(answers?.values) ? answers.values : [];
  const safeCustomValues = Array.isArray(answers?.customValues)
    ? answers.customValues
    : [];
  const valuesKey = safeValues.join(",");
  const customValuesKey = safeCustomValues.join(",");

  const contextAnswers = useMemo<Partial<SurveyAnswers>>(
    () => ({
      familyName: answers?.familyName ?? "",
      originPlace: answers?.originPlace ?? "",
      craftOrTradition: answers?.craftOrTradition ?? "",
      foundedYear: answers?.foundedYear ?? "",
      values: safeValues,
      customValues: safeCustomValues,
      familyStory: answers?.familyStory ?? "",
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      answers?.familyName,
      answers?.originPlace,
      answers?.craftOrTradition,
      answers?.foundedYear,
      valuesKey,
      customValuesKey,
      answers?.familyStory,
    ]
  );

  const contextSignature = `${answers?.familyName ?? ""}|${answers?.originPlace ?? ""}|${answers?.craftOrTradition ?? ""}|${valuesKey}|${customValuesKey}|${answers?.familyStory ?? ""}|${locale}`;

  // Instant 0ms local suggestions so there is never a blank state
  const initialLocalSuggestions = useMemo(
    () =>
      synthesizePersonalMottos(contextAnswers, {
        count: 3,
        locale,
        excludeMottos: [],
        seed: 0,
      }),
    [contextAnswers, locale]
  );

  const [batchState, setBatchState] = useState<MottoBatchState | null>(null);
  const refreshControllerRef = useRef<AbortController | null>(null);

  // Automatic background upgrade to bespoke OpenRouter personal mottos
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadInitialAiMottos() {
      try {
        const response = await fetch("/api/ai/mottos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: contextAnswers,
            locale,
            excludeMottos: [],
            seed: 0,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !active || controller.signal.aborted) return;
        const data = (await response.json()) as MottosApiResponse;
        if (!active || controller.signal.aborted) return;

        if (Array.isArray(data.mottos) && data.mottos.length > 0) {
          setBatchState((prev) => {
            if (prev && prev.signature === contextSignature && prev.seed > 0) {
              return prev;
            }
            return {
              signature: contextSignature,
              mottos: data.mottos!,
              source: data.source === "openrouter" ? "openrouter" : "local",
              excludeMottos: [],
              seed: 0,
              loading: false,
            };
          });
        }
      } catch {
        // Silently keep instant local suggestions when offline or aborted
      }
    }

    void loadInitialAiMottos();

    return () => {
      active = false;
      controller.abort();
      refreshControllerRef.current?.abort();
    };
  }, [contextSignature, contextAnswers, locale]);

  const activeBatch =
    batchState && batchState.signature === contextSignature ? batchState : null;
  const suggestions = activeBatch ? activeBatch.mottos : initialLocalSuggestions;
  const isRefreshing = Boolean(activeBatch?.loading);
  const isFromOpenRouter = activeBatch?.source === "openrouter";

  const normalizedCurrent = (answers?.motto ?? "").trim().toLowerCase();

  function getPrimaryText(suggestion: LocalizedMottoSuggestion): string {
    return (
      suggestion.text?.trim() ||
      (locale === "en" ? suggestion.english : suggestion.dutch) ||
      suggestion.dutch ||
      ""
    );
  }

  function handleSelectSuggestion(suggestion: LocalizedMottoSuggestion) {
    onUpdate({
      motto: getPrimaryText(suggestion),
      mottoLatin: suggestion.latin ?? "",
    });
  }

  function handleToggleLatin(checked: boolean) {
    if (checked && !(answers?.mottoLatin ?? "").trim()) {
      const matched = suggestions.find((s) => {
        const primary = getPrimaryText(s).toLowerCase();
        return (
          primary === normalizedCurrent ||
          (s.dutch ?? "").trim().toLowerCase() === normalizedCurrent ||
          (s.english ?? "").trim().toLowerCase() === normalizedCurrent
        );
      });
      onUpdate({
        useLatinOnRibbon: true,
        mottoLatin: matched?.latin ?? suggestions[0]?.latin ?? "",
      });
      return;
    }
    onUpdate({ useLatinOnRibbon: checked });
  }

  async function handleRefreshSuggestions() {
    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;

    const currentMottos = activeBatch
      ? activeBatch.mottos
      : initialLocalSuggestions;
    const prevExcluded = activeBatch ? activeBatch.excludeMottos : [];
    const nextExcluded = mergeExcludedMottos(prevExcluded, currentMottos);
    const nextSeed = (activeBatch?.seed ?? 0) + 1;

    setBatchState({
      signature: contextSignature,
      mottos: currentMottos,
      source: activeBatch?.source ?? "local",
      excludeMottos: nextExcluded,
      seed: nextSeed,
      loading: true,
    });

    try {
      const response = await fetch("/api/ai/mottos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: contextAnswers,
          locale,
          excludeMottos: nextExcluded,
          seed: nextSeed,
        }),
        signal: controller.signal,
      });

      if (!response.ok || controller.signal.aborted) {
        throw new Error("Refresh failed");
      }

      const data = (await response.json()) as MottosApiResponse;
      if (controller.signal.aborted) return;

      const freshMottos =
        Array.isArray(data.mottos) && data.mottos.length > 0
          ? data.mottos
          : synthesizePersonalMottos(contextAnswers, {
              count: 3,
              locale,
              excludeMottos: nextExcluded,
              seed: nextSeed,
            });

      setBatchState({
        signature: contextSignature,
        mottos: freshMottos,
        source: data.source === "openrouter" ? "openrouter" : "local",
        excludeMottos: nextExcluded,
        seed: nextSeed,
        loading: false,
      });
    } catch {
      if (controller.signal.aborted) return;
      const localFallback = synthesizePersonalMottos(contextAnswers, {
        count: 3,
        locale,
        excludeMottos: nextExcluded,
        seed: nextSeed,
      });
      setBatchState({
        signature: contextSignature,
        mottos: localFallback,
        source: "local",
        excludeMottos: nextExcluded,
        seed: nextSeed,
        loading: false,
      });
    }
  }

  return (
    <div className="min-w-0">
      <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[42px]">
        {t.wizard.steps.motto.title}
      </h1>

      <p className="mt-2.5 text-[14px] leading-[21px] text-[#76746E] sm:text-[15px]">
        {t.wizard.steps.motto.subtitle}
      </p>

      {/* Personal Motto Input */}
      <div className="mt-8 min-w-0">
        <label
          htmlFor="wizard-motto-input"
          className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
        >
          {t.wizard.motto.customLabel}
        </label>
        <input
          id="wizard-motto-input"
          type="text"
          value={answers.motto}
          onChange={(e) => onUpdate({ motto: e.target.value })}
          placeholder={t.wizard.motto.customPlaceholder}
          className="mt-2 h-11 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 text-[14px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none sm:text-[15px]"
        />
      </div>

      {/* 3 Personalized Suggestions + Refresh Control */}
      <div className="mt-8 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.wizard.motto.suggestedHeading}
            </p>
            {isFromOpenRouter && (
              <span className="text-[11px] text-[#76746E]">&middot; AI</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleRefreshSuggestions}
            disabled={isRefreshing}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3 py-1.5 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] disabled:cursor-wait disabled:opacity-60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>
              {isRefreshing
                ? t.wizard.motto.refreshingButton
                : t.wizard.motto.refreshButton}
            </span>
          </button>
        </div>

        <div className="mt-3.5 space-y-2.5" aria-live="polite">
          {suggestions.map((suggestion) => {
            const primaryText = getPrimaryText(suggestion);
            const isSelected =
              normalizedCurrent.length > 0 &&
              (normalizedCurrent === primaryText.toLowerCase() ||
                normalizedCurrent ===
                  (suggestion.dutch ?? "").trim().toLowerCase() ||
                normalizedCurrent ===
                  (suggestion.english ?? "").trim().toLowerCase());

            return (
              <button
                key={`${suggestion.id}-${primaryText}`}
                type="button"
                onClick={() => handleSelectSuggestion(suggestion)}
                aria-pressed={isSelected}
                className={`block w-full min-w-0 cursor-pointer rounded-none border p-4 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] ${
                  isSelected
                    ? "border-[#161613] bg-[#EEEDE8]"
                    : "border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-serif text-[21px] font-normal leading-[1.22] text-[#161613]">
                    &ldquo;{primaryText}&rdquo;
                  </p>
                  {isSelected && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tracking-[0.04em] text-[#161613] uppercase">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.wizard.motto.selectedBadge}
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-[13px] leading-[19px] text-[#76746E]">
                  {suggestion.rationale}
                </p>

                {suggestion.latin && (
                  <p className="mt-1.5 font-serif text-[13px] italic text-[#76746E]">
                    {suggestion.latin}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Classic Latin Translation Toggle */}
      <div className="mt-8 border-t border-[#D6D3CB] pt-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={answers.useLatinOnRibbon}
            onChange={(e) => handleToggleLatin(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 rounded-none border-[#777777] accent-[#161613]"
          />
          <span className="min-w-0 text-[13px] leading-[20px] text-[#76746E]">
            {t.wizard.motto.latinCheckboxLabel}
          </span>
        </label>

        {answers.useLatinOnRibbon && (
          <div className="mt-4 pl-7">
            <label
              htmlFor="wizard-motto-latin"
              className="block text-[11px] tracking-[0.06em] text-[#76746E] uppercase"
            >
              {t.wizard.motto.latinPreviewLabel}
            </label>
            <input
              id="wizard-motto-latin"
              type="text"
              value={answers.mottoLatin}
              onChange={(e) => onUpdate({ mottoLatin: e.target.value })}
              placeholder="Levando Alios Ascendimus"
              className="mt-1.5 h-10 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 text-[13px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none"
            />
            <p className="mt-1.5 text-[12px] text-[#76746E]">
              {t.wizard.motto.latinCheckboxHint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
