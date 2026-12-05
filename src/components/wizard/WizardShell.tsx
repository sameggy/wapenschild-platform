"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useDesignStore } from "@/store/designStore";
import { INTERVIEW_STEPS } from "@/types/design";
import { StepFamilyOrigin } from "./StepFamilyOrigin";
import { StepMotto } from "./StepMotto";
import { StepProposals } from "./StepProposals";
import { StepValues } from "./StepValues";
import { WizardProgress } from "./WizardProgress";

const emptySubscribe = () => () => {};

const NEXT_LABELS: Record<number, string> = {
  1: "Volgende: Waarden",
  2: "Volgende: Wapenspreuk",
  3: "Toon uw voorstel",
};

export function WizardShell() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const surveyStep = useDesignStore((s) => s.surveyStep);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);
  const nextSurveyStep = useDesignStore((s) => s.nextSurveyStep);
  const prevSurveyStep = useDesignStore((s) => s.prevSurveyStep);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);

  const [nameError, setNameError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const currentStep = Math.max(
    1,
    Math.min(INTERVIEW_STEPS.length, surveyStep)
  );
  const hasSurname = surveyAnswers.familyName.trim().length >= 2;

  function scrollTop() {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleUpdateAnswers(patch: Parameters<typeof updateSurvey>[0]) {
    if (
      patch.familyName !== undefined &&
      patch.familyName.trim().length >= 2 &&
      nameError
    ) {
      setNameError(null);
    }
    updateSurvey(patch);
  }

  function handleGoToStep(stepNumber: number) {
    if (stepNumber > 1 && !hasSurname) {
      setNameError("Vul eerst uw familienaam in (minstens 2 tekens).");
      nameInputRef.current?.focus();
      return;
    }
    setNameError(null);
    setSurveyStep(stepNumber);
    scrollTop();
  }

  function handleNext() {
    if (currentStep === 1 && !hasSurname) {
      setNameError("Vul eerst uw familienaam in (minstens 2 tekens).");
      nameInputRef.current?.focus();
      return;
    }
    setNameError(null);
    nextSurveyStep();
    scrollTop();
  }

  function handlePrev() {
    setNameError(null);
    prevSurveyStep();
    scrollTop();
  }

  function canNavigateToStep(stepNumber: number): boolean {
    if (stepNumber <= currentStep) return true;
    return hasSurname;
  }

  if (!mounted) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-white">
        <div className="border-b border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="h-4 w-24 rounded bg-[#F8F9FB]" />
            <div className="mt-3 h-[2px] w-full bg-[#E5E7EB]" />
          </div>
        </div>
        <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
          <div className="h-5 w-32 rounded bg-[#F8F9FB]" />
          <div className="mt-4 h-10 w-3/4 rounded bg-[#F8F9FB]" />
          <div className="mt-4 h-5 w-full rounded bg-[#F8F9FB]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white">
      <WizardProgress
        currentStep={currentStep}
        canNavigateToStep={canNavigateToStep}
        onSelectStep={handleGoToStep}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {currentStep < 4 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleNext();
            }}
            noValidate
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
            <div className="mx-auto mt-12 flex max-w-2xl items-center justify-between gap-4 border-t border-[#E5E7EB] pt-6">
              {currentStep === 1 ? (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-sm text-[#4B5563] transition-colors hover:text-[#111827]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Terug</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F8F9FB]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Vorige</span>
                </button>
              )}

              <button
                type="submit"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
              >
                <span>{NEXT_LABELS[currentStep]}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mx-auto mb-8 max-w-5xl">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[#4B5563] transition-colors hover:text-[#111827]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Antwoorden aanpassen</span>
              </button>
            </div>
            <StepProposals />
          </>
        )}
      </div>
    </div>
  );
}
