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
      <div className="min-h-[calc(100vh-4rem)] bg-[#F6F5F1]">
        <div className="border-b border-[#D6D3CB] bg-[#F6F5F1]">
          <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="h-4 w-16 bg-[#EEEDE8]" />
            <div className="mt-3 h-px w-full bg-[#D6D3CB]" />
          </div>
        </div>
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-8">
            <div className="h-9 w-3/4 bg-[#EEEDE8]" />
            <div className="mt-4 h-4 w-full bg-[#EEEDE8]" />
            <div className="mt-8 h-11 w-full bg-[#EEEDE8]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F5F1] text-[#161613]">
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
            className="mx-auto max-w-2xl rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-6 sm:p-10"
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
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-[#D6D3CB] pt-6">
              {currentStep === 1 ? (
                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-[#76746E] transition-colors hover:text-[#161613]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t.wizard.back}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-4 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.wizard.back}</span>
                </button>
              )}

              <button
                type="submit"
                className="inline-flex h-10 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-none bg-[#161613] px-5 text-[12px] font-normal tracking-[0.02em] text-white transition-colors hover:bg-[#333333] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] focus-visible:ring-offset-2"
              >
                <span className="truncate">{nextLabels[currentStep]}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mx-auto mb-6 max-w-5xl">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-[#76746E] transition-colors hover:text-[#161613]"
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
