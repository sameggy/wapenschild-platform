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
    <div className="border-b border-zinc-200/75 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-mono text-[11px] font-medium text-zinc-500">
            {stepCounterText}
          </span>

          <nav aria-label={t.wizard.eyebrow} className="min-w-0">
            <ol className="flex flex-wrap items-center gap-x-5 gap-y-1">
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
                      className={`transition-colors ${
                        isCurrent
                          ? "font-medium text-zinc-950"
                          : isReachable
                            ? "cursor-pointer text-zinc-500 hover:text-zinc-950"
                            : "cursor-default text-zinc-300"
                      }`}
                    >
                      {stepShortLabels[step.number] ?? step.shortTitle}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <div
          className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-zinc-100"
          role="progressbar"
          aria-valuenow={clampedStep}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`${t.wizard.stepPrefix} ${clampedStep} ${t.wizard.ofSeparator} ${totalSteps}`}
        >
          <div
            className="h-full bg-[#09090B] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
