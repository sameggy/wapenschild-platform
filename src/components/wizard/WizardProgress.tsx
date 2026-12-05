"use client";

import { Check } from "lucide-react";
import { SURVEY_STEPS } from "@/types/design";

interface WizardProgressProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
}

export function WizardProgress({
  currentStep,
  onSelectStep,
}: WizardProgressProps) {
  const progressPercent = ((currentStep - 1) / (SURVEY_STEPS.length - 1)) * 100;

  return (
    <nav aria-label="Voortgang vragenlijst" className="w-full">
      {/* Compact mobile summary */}
      <div className="mb-2.5 flex items-center justify-between text-xs sm:hidden">
        <span className="font-engraved font-semibold tracking-[0.14em] text-burgundy">
          Stap {currentStep} van {SURVEY_STEPS.length}
        </span>
        <span className="font-medium text-ink">
          {SURVEY_STEPS[currentStep - 1]?.shortTitle}
        </span>
      </div>

      {/* Continuous archival progress track */}
      <div className="relative mb-3 h-1.5 w-full overflow-hidden rounded-full bg-hairline/90">
        <div
          className="h-full rounded-full bg-gradient-to-r from-burgundy via-burgundy to-gold transition-all duration-300"
          style={{ width: `${Math.max(8, progressPercent)}%` }}
        />
      </div>

      {/* 6 Clickable Step Buttons */}
      <ol className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {SURVEY_STEPS.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;

          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onSelectStep(step.number)}
                aria-current={isCurrent ? "step" : undefined}
                className={`group flex w-full flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex-row sm:justify-start sm:gap-2 sm:px-2.5 sm:text-left ${
                  isCurrent
                    ? "border-burgundy bg-ivory shadow-2xs"
                    : isCompleted
                      ? "border-gold/45 bg-parchment/90 hover:border-gold hover:bg-ivory"
                      : "border-hairline/80 bg-ivory/50 text-ink-muted hover:border-hairline hover:bg-ivory"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors ${
                    isCurrent
                      ? "bg-burgundy text-parchment"
                      : isCompleted
                        ? "bg-gold/20 text-burgundy"
                        : "bg-linen text-ink-muted group-hover:text-ink"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    step.number
                  )}
                </span>

                <span
                  className={`hidden truncate text-xs font-medium sm:inline ${
                    isCurrent
                      ? "text-burgundy"
                      : isCompleted
                        ? "text-ink"
                        : "text-ink-muted"
                  }`}
                >
                  {step.shortTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
