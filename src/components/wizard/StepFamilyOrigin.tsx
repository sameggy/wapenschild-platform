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

  const trimmedName = answers.familyName.trim();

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
    <div className="mx-auto max-w-2xl">
      <span className="editorial-eyebrow">
        {t.wizard.stepPrefix} 1 &middot; {t.wizard.steps.origin.shortLabel}
      </span>

      <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
        {t.wizard.steps.origin.title}
      </h1>

      <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
        {t.wizard.steps.origin.subtitle}
      </p>

      <div className="mt-10 space-y-7">
        {/* Family name */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-family-name"
            className="block text-sm font-medium text-[#111827]"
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
            className={`mt-2 h-11 w-full rounded-md border bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:outline-none focus:ring-2 ${
              nameError
                ? "border-[#A6262C] focus:border-[#A6262C] focus:ring-[#A6262C]/15"
                : "border-[#D1D5DB] focus:border-[#264B96] focus:ring-[#264B96]/15"
            }`}
          />
          {nameError && (
            <p
              id="wizard-family-name-error"
              className="mt-2 text-xs font-medium text-[#A6262C]"
            >
              {nameError}
            </p>
          )}

          {/* Calm Hybrid Etymology Analysis Card */}
          {displayedEtymology && (
            <div
              aria-live="polite"
              className="mt-4 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-5 transition-opacity duration-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#264B96]">
                  {t.wizard.origin.etymologyHeading}
                </span>

                <div className="flex items-center gap-2">
                  {isLoadingAi ? (
                    <span className="text-[11px] text-[#6B7280]">
                      {locale === "en" ? "Analysing..." : "Analyseren..."}
                    </span>
                  ) : isFromOpenRouter ? (
                    <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                      AI
                    </span>
                  ) : canDeepenExact ? (
                    <button
                      type="button"
                      onClick={handleDeepenWithAi}
                      className="cursor-pointer text-xs font-medium text-[#264B96] transition-colors hover:text-[#1D3B78] focus:outline-none focus-visible:underline"
                    >
                      {locale === "en" ? "Deepen with AI" : "Verdiep met AI"}
                    </button>
                  ) : null}
                </div>
              </div>

              <p className="mt-2 font-serif text-xl font-normal text-[#111827]">
                {displayedEtymology.surname} &mdash; &ldquo;
                {displayedEtymology.literalMeaning}&rdquo;
              </p>

              {displayedEtymology.parts.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[#E5E7EB] pt-3">
                  {displayedEtymology.parts.map((part, index) => (
                    <li
                      key={`${part.morpheme}-${index}`}
                      className="flex min-w-0 items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#264B96]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <strong className="font-medium text-[#111827]">
                          {part.morpheme}
                        </strong>
                        <span className="text-[#4B5563]">
                          {" "}
                          &mdash; {part.meaning}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                {displayedEtymology.originNote}
              </p>
            </div>
          )}
        </div>

        {/* Place or region of origin */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-origin-place"
            className="block text-sm font-medium text-[#111827]"
          >
            {t.wizard.origin.originPlaceLabel}
          </label>
          <input
            id="wizard-origin-place"
            type="text"
            value={answers.originPlace}
            onChange={(e) => onUpdate({ originPlace: e.target.value })}
            placeholder={t.wizard.origin.originPlacePlaceholder}
            className="mt-2 h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>

        {/* Craft, profession, or family tradition */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-craft"
            className="block text-sm font-medium text-[#111827]"
          >
            {t.wizard.origin.craftLabel}
          </label>
          <input
            id="wizard-craft"
            type="text"
            value={answers.craftOrTradition}
            onChange={(e) => onUpdate({ craftOrTradition: e.target.value })}
            placeholder={t.wizard.origin.craftPlaceholder}
            className="mt-2 h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>

        {/* Earliest known year or era */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-founded-year"
            className="block text-sm font-medium text-[#111827]"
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
            className="mt-2 h-11 w-full max-w-[220px] rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>
      </div>
    </div>
  );
}
