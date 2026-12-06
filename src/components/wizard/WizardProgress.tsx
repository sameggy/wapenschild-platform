"use client";

import { useLocale } from "@/lib/i18n";
import { INTERVIEW_STEPS } from "@/types/design";

interface WizardProgressProps {
  currentStep: number;
  canNavigateToStep: (stepNumber: number) => boolean;
  onSelectStep: (stepNumber: number) => void;
}

export function WizardProgress({
  currentStep,
  canNavigateToStep,
  onSelectStep,
}: WizardProgressProps) {
  const { t } = useLocale();
  const totalSteps = INTERVIEW_STEPS.length;
  const safeStep =
    typeof currentStep === "number" && Number.isFinite(currentStep)
      ? Math.trunc(currentStep)
      : 1;
  const clampedStep = Math.max(1, Math.min(totalSteps, safeStep));
  const progressPercent = (clampedStep / totalSteps) * 100;

  const stepShortLabels: Record<number, string> = {
    1: t.wizard.steps.origin.shortLabel,
    2: t.wizard.steps.values.shortLabel,
    3: t.wizard.steps.motto.shortLabel,
    4: t.wizard.steps.proposal.shortLabel,
  };

  const stepCounterText = `${clampedStep} / ${totalSteps}`;

  return (
    <div className="border-b border-[#D6D3CB] bg-[#F6F5F1]">
      <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
          <span className="font-sans text-[12px] font-normal tracking-[0.04em] text-[#161613] tabular-nums">
            {stepCounterText}
          </span>

          <nav aria-label={t.wizard.eyebrow} className="min-w-0">
            <ol className="flex flex-wrap items-center gap-x-6 gap-y-1">
              {INTERVIEW_STEPS.map((step) => {
                const isCurrent = step.number === clampedStep;
                const isReachable = canNavigateToStep(step.number);

                return (
                  <li key={step.id} className="min-w-0">
                    <button
                      type="button"
                      disabled={!isReachable && !isCurrent}
                      onClick={() => {
                        if (isReachable) onSelectStep(step.number);
                      }}
                      aria-current={isCurrent ? "step" : undefined}
                      className={`inline-flex items-center gap-1.5 transition-colors ${
                        isCurrent
                          ? "text-[#161613]"
                          : isReachable
                            ? "cursor-pointer text-[#76746E] hover:text-[#161613]"
                            : "cursor-default text-[#D6D3CB]"
                      }`}
                    >
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                        />
                      )}
                      {stepShortLabels[step.number] ?? step.shortTitle}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <div
          className="mt-3.5 h-px w-full overflow-hidden rounded-none bg-[#D6D3CB]"
          role="progressbar"
          aria-valuenow={clampedStep}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`${t.wizard.stepPrefix} ${clampedStep} ${t.wizard.ofSeparator} ${totalSteps}`}
        >
          <div
            className="h-full bg-[#161613] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
