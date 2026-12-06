"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import { INTERVIEW_STEPS } from "@/types/design";
import { StepFamilyOrigin } from "./StepFamilyOrigin";
import { StepMotto } from "./StepMotto";
import { StepProposals } from "./StepProposals";
import { StepValues } from "./StepValues";
import { WizardProgress } from "./WizardProgress";

const emptySubscribe = () => () => {};

export function WizardShell() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { locale, t } = useLocale();
  const surveyStep = useDesignStore((s) => s.surveyStep);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);
  const nextSurveyStep = useDesignStore((s) => s.nextSurveyStep);
  const prevSurveyStep = useDesignStore((s) => s.prevSurveyStep);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const setAiLocale = useDesignStore((s) => s.setAiLocale);

  useEffect(() => {
    setAiLocale(locale);
  }, [locale, setAiLocale]);

  const [hasNameError, setHasNameError] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const safeStep =
    typeof surveyStep === "number" && Number.isFinite(surveyStep)
      ? Math.trunc(surveyStep)
      : 1;
  const currentStep = Math.max(
    1,
    Math.min(INTERVIEW_STEPS.length, safeStep)
  );
  const hasSurname = (surveyAnswers?.familyName ?? "").trim().length >= 2;

  const nameError = hasNameError
    ? locale === "en"
      ? "Please enter your family name first (at least 2 characters)."
      : "Vul eerst uw familienaam in (minstens 2 tekens)."
    : null;

  const nextLabels: Record<number, string> = {
    1: `${t.wizard.next}: ${t.wizard.steps.values.shortLabel}`,
    2: `${t.wizard.next}: ${t.wizard.steps.motto.shortLabel}`,
    3: locale === "en" ? "View your proposal" : "Toon uw voorstel",
  };

  function scrollTop() {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleUpdateAnswers(patch: Parameters<typeof updateSurvey>[0]) {
    if (
      patch.familyName !== undefined &&
      patch.familyName.trim().length >= 2 &&
      hasNameError
    ) {
      setHasNameError(false);
    }
    updateSurvey(patch);
  }

  function handleGoToStep(stepNumber: number) {
    if (stepNumber > 1 && !hasSurname) {
      setHasNameError(true);
      nameInputRef.current?.focus();
      return;
    }
    setHasNameError(false);
    setSurveyStep(stepNumber);
    scrollTop();
  }

  function handleNext() {
    if (currentStep === 1 && !hasSurname) {
      setHasNameError(true);
      nameInputRef.current?.focus();
      return;
    }
    setHasNameError(false);
    nextSurveyStep();
    scrollTop();
  }

  function handlePrev() {
    setHasNameError(false);
    prevSurveyStep();
    scrollTop();
  }

  function canNavigateToStep(stepNumber: number): boolean {
    if (stepNumber <= currentStep) return true;
    return hasSurname;
  }

  if (!mounted) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA]">
        <div className="border-b border-zinc-200/75 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="h-4 w-16 rounded bg-zinc-100" />
            <div className="mt-3 h-[2px] w-full bg-zinc-100" />
          </div>
        </div>
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="h-8 w-3/4 rounded bg-zinc-100" />
            <div className="mt-4 h-4 w-full rounded bg-zinc-100" />
            <div className="mt-8 h-11 w-full rounded-lg bg-zinc-100" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] ${
        currentStep < 4 ? "bg-[#FAFAFA]" : "bg-white"
      }`}
    >
      <WizardProgress
        currentStep={currentStep}
        canNavigateToStep={canNavigateToStep}
        onSelectStep={handleGoToStep}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {currentStep < 4 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleNext();
            }}
            noValidate
            className="mx-auto max-w-2xl rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-10"
          >
            {currentStep === 1 && (
              <StepFamilyOrigin
                answers={surveyAnswers}
                onUpdate={handleUpdateAnswers}
                nameError={nameError}
                nameInputRef={nameInputRef}
              />
            )}

            {currentStep === 2 && (
              <StepValues
                answers={surveyAnswers}
                onUpdate={handleUpdateAnswers}
              />
            )}

            {currentStep === 3 && (
              <StepMotto
                answers={surveyAnswers}
                onUpdate={handleUpdateAnswers}
              />
            )}

            {/* Calm Bottom Navigation for Steps 1–3 */}
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-zinc-200/75 pt-6">
              {currentStep === 1 ? (
                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-950"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t.wizard.back}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t.wizard.back}</span>
                </button>
              )}

              <button
                type="submit"
                className="inline-flex h-10 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
              >
                <span className="truncate">{nextLabels[currentStep]}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mx-auto mb-6 max-w-5xl">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-950"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locale === "en" ? "Edit answers" : "Antwoorden aanpassen"}
                </span>
              </button>
            </div>
            <StepProposals />
          </>
        )}
      </div>
    </div>
  );
}
