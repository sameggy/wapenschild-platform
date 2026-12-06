"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { analyzeSurnameEtymology } from "@/lib/heraldry";
import { useLocale, type Locale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type { EtymologyAnalysis, SurveyAnswers } from "@/types/heraldry";

interface StepFamilyOriginProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
  nameError?: string | null;
  nameInputRef?: RefObject<HTMLInputElement | null>;
}

interface EtymologyApiResponse {
  analysis?: EtymologyAnalysis;
  source?: "openrouter" | "local";
}

interface AiFetchMeta {
  loading: boolean;
  source: "openrouter" | "local" | null;
  locale: Locale | null;
  normalized: string | null;
}

export function StepFamilyOrigin({
  answers,
  onUpdate,
  nameError,
  nameInputRef,
}: StepFamilyOriginProps) {
  const { locale, t } = useLocale();
  const aiEtymology = useDesignStore((s) => s.aiEtymology);
  const setAiEtymology = useDesignStore((s) => s.setAiEtymology);
  const setAiLocale = useDesignStore((s) => s.setAiLocale);

  useEffect(() => {
    setAiLocale(locale);
  }, [locale, setAiLocale]);

  const [aiMeta, setAiMeta] = useState<AiFetchMeta>({
    loading: false,
    source: null,
    locale: null,
    normalized: null,
  });
  const manualControllerRef = useRef<AbortController | null>(null);

  const trimmedName = (answers?.familyName ?? "").trim();

  // Instant 0ms local analysis as the user types
  const localEtymology = useMemo(() => {
    if (trimmedName.length < 2) return null;
    return analyzeSurnameEtymology(trimmedName, locale);
  }, [trimmedName, locale]);

  const localNormalized = localEtymology?.normalized ?? null;
  const localConfidence = localEtymology?.confidence ?? null;

  // Debounced (550ms, abortable) Hybrid AI etymology call
  useEffect(() => {
    if (!localNormalized || trimmedName.length < 3) {
      return;
    }

    const shouldAutoFetch = localConfidence !== "exact" || locale === "en";
    if (!shouldAutoFetch) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setAiMeta({
        loading: true,
        source: null,
        locale,
        normalized: localNormalized,
      });

      try {
        const response = await fetch("/api/ai/etymology", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ familyName: trimmedName, locale }),
          signal: controller.signal,
        });

        if (!response.ok || controller.signal.aborted) {
          if (!controller.signal.aborted) {
            setAiMeta((prev) =>
              prev.normalized === localNormalized && prev.locale === locale
                ? { ...prev, loading: false }
                : prev
            );
          }
          return;
        }

        const data = (await response.json()) as EtymologyApiResponse;
        if (controller.signal.aborted) return;

        if (data.analysis) {
          setAiEtymology(data.analysis, locale);
        }
        setAiMeta({
          loading: false,
          source: data.source === "openrouter" ? "openrouter" : "local",
          locale,
          normalized: localNormalized,
        });
      } catch {
        if (!controller.signal.aborted) {
          setAiMeta((prev) =>
            prev.normalized === localNormalized && prev.locale === locale
              ? { ...prev, loading: false }
              : prev
          );
        }
      }
    }, 550);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedName, locale, localNormalized, localConfidence, setAiEtymology]);

  // Clean up any manual "Deepen with AI" request on unmount or name/locale change
  useEffect(() => {
    return () => {
      manualControllerRef.current?.abort();
    };
  }, [trimmedName, locale]);

  async function handleDeepenWithAi() {
    if (!localNormalized || trimmedName.length < 2) return;

    manualControllerRef.current?.abort();
    const controller = new AbortController();
    manualControllerRef.current = controller;

    setAiMeta({
      loading: true,
      source: null,
      locale,
      normalized: localNormalized,
    });

    try {
      const response = await fetch("/api/ai/etymology", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyName: trimmedName,
          locale,
          forceAi: true,
        }),
        signal: controller.signal,
      });

      if (!response.ok || controller.signal.aborted) {
        if (!controller.signal.aborted) {
          setAiMeta((prev) =>
            prev.normalized === localNormalized && prev.locale === locale
              ? { ...prev, loading: false }
              : prev
          );
        }
        return;
      }

      const data = (await response.json()) as EtymologyApiResponse;
      if (controller.signal.aborted) return;

      if (data.analysis) {
        setAiEtymology(data.analysis, locale);
      }
      setAiMeta({
        loading: false,
        source: data.source === "openrouter" ? "openrouter" : "local",
        locale,
        normalized: localNormalized,
      });
    } catch {
      if (!controller.signal.aborted) {
        setAiMeta((prev) =>
          prev.normalized === localNormalized && prev.locale === locale
            ? { ...prev, loading: false }
            : prev
        );
      }
    }
  }

  const isLoadingAi = Boolean(
    localNormalized &&
      aiMeta.loading &&
      aiMeta.normalized === localNormalized &&
      aiMeta.locale === locale
  );

  const hasMatchingAi = Boolean(
    localNormalized &&
      aiEtymology &&
      aiEtymology.normalized === localNormalized &&
      aiEtymology.locale === locale
  );

  const displayedEtymology =
    hasMatchingAi && aiEtymology ? aiEtymology : localEtymology;

  const isFromOpenRouter = Boolean(
    hasMatchingAi &&
      aiMeta.normalized === localNormalized &&
      aiMeta.locale === locale &&
      aiMeta.source === "openrouter"
  );

  const canDeepenExact = Boolean(
    localEtymology &&
      localEtymology.confidence === "exact" &&
      !isLoadingAi &&
      !isFromOpenRouter
  );

  return (
    <div className="min-w-0">
      <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[42px]">
        {t.wizard.steps.origin.title}
      </h1>

      <p className="mt-2.5 text-[14px] leading-[21px] text-[#76746E] sm:text-[15px]">
        {t.wizard.steps.origin.subtitle}
      </p>

      <div className="mt-8 space-y-6">
        {/* Family name */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-family-name"
            className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
          >
            {t.wizard.origin.familyNameLabel}
          </label>
          <input
            ref={nameInputRef}
            id="wizard-family-name"
            type="text"
            value={answers.familyName}
            onChange={(e) => onUpdate({ familyName: e.target.value })}
            placeholder={t.wizard.origin.familyNamePlaceholder}
            autoComplete="family-name"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "wizard-family-name-error" : undefined}
            className={`mt-2 h-11 w-full rounded-none border bg-[#FFFFFF] px-3.5 text-[14px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:outline-none sm:text-[15px] ${
              nameError
                ? "border-[#B5362B] focus:border-[#B5362B]"
                : "border-[#D6D3CB] focus:border-[#161613]"
            }`}
          />
          {nameError && (
            <p
              id="wizard-family-name-error"
              className="mt-1.5 text-[12px] text-[#B5362B]"
            >
              {nameError}
            </p>
          )}

          {/* Calm Hybrid Etymology Analysis Plate */}
          {displayedEtymology && (
            <div
              aria-live="polite"
              className="mt-4 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-4 transition-opacity duration-200 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                  />
                  {t.wizard.origin.etymologyHeading}
                </span>

                <div className="flex items-center gap-2">
                  {isLoadingAi ? (
                    <span className="text-[11px] text-[#76746E]">
                      {locale === "en" ? "Analysing..." : "Analyseren..."}
                    </span>
                  ) : isFromOpenRouter ? (
                    <span className="text-[11px] text-[#76746E]">AI</span>
                  ) : canDeepenExact ? (
                    <button
                      type="button"
                      onClick={handleDeepenWithAi}
                      className="cursor-pointer text-[12px] text-[#161613] underline underline-offset-4 transition-colors hover:text-[#333333] focus:outline-none"
                    >
                      {locale === "en" ? "Deepen with AI" : "Verdiep met AI"}
                    </button>
                  ) : null}
                </div>
              </div>

              <p className="mt-2.5 font-serif text-[22px] font-normal leading-[1.2] text-[#161613]">
                {displayedEtymology.surname} &mdash; &ldquo;
                {displayedEtymology.literalMeaning}&rdquo;
              </p>

              {displayedEtymology.parts.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[#D6D3CB] pt-3">
                  {displayedEtymology.parts.map((part, index) => (
                    <li
                      key={`${part.morpheme}-${index}`}
                      className="flex min-w-0 items-start gap-2.5 text-[13px] leading-[20px]"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#B5362B]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <strong className="font-normal text-[#161613]">
                          {part.morpheme}
                        </strong>
                        <span className="text-[#76746E]">
                          {" "}
                          &mdash; {part.meaning}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-3 text-[13px] leading-[20px] text-[#76746E]">
                {displayedEtymology.originNote}
              </p>
            </div>
          )}
        </div>

        {/* Place or region of origin */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-origin-place"
            className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
          >
            {t.wizard.origin.originPlaceLabel}
          </label>
          <input
            id="wizard-origin-place"
            type="text"
            value={answers.originPlace}
            onChange={(e) => onUpdate({ originPlace: e.target.value })}
            placeholder={t.wizard.origin.originPlacePlaceholder}
            className="mt-2 h-11 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 text-[14px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none sm:text-[15px]"
          />
        </div>

        {/* Craft, profession, or family tradition */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-craft"
            className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
          >
            {t.wizard.origin.craftLabel}
          </label>
          <input
            id="wizard-craft"
            type="text"
            value={answers.craftOrTradition}
            onChange={(e) => onUpdate({ craftOrTradition: e.target.value })}
            placeholder={t.wizard.origin.craftPlaceholder}
            className="mt-2 h-11 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 text-[14px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none sm:text-[15px]"
          />
        </div>

        {/* Earliest known year or era */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-founded-year"
            className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
          >
            {t.wizard.origin.foundedYearLabel}
          </label>
          <input
            id="wizard-founded-year"
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={answers.foundedYear}
            onChange={(e) => onUpdate({ foundedYear: e.target.value })}
            placeholder={t.wizard.origin.foundedYearPlaceholder}
            className="mt-2 h-11 w-full max-w-[220px] rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 text-[14px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none sm:text-[15px]"
          />
        </div>
      </div>
    </div>
  );
}
