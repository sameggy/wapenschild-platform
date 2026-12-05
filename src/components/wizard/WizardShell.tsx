"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import {
  DEFAULT_SURVEY_ANSWERS,
  synthesizeFromSurvey,
} from "@/lib/heraldry";
import { useDesignStore } from "@/store/designStore";
import { SURVEY_STEPS } from "@/types/design";
import { StepFamilyOrigin } from "./StepFamilyOrigin";
import { StepHeritage } from "./StepHeritage";
import { StepProposals } from "./StepProposals";
import { StepStyleMotto } from "./StepStyleMotto";
import { StepSymbolComposition } from "./StepSymbolComposition";
import { StepValues } from "./StepValues";
import {
  DesktopWizardPreview,
  MobileWizardPreviewBar,
} from "./WizardPreviewPanel";
import { WizardProgress } from "./WizardProgress";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function WizardShell() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const topAnchorRef = useRef<HTMLDivElement>(null);

  const storeStep = useDesignStore((s) => s.surveyStep);
  const storeAnswers = useDesignStore((s) => s.surveyAnswers);
  const storeSelectedProposalId = useDesignStore((s) => s.selectedProposalId);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const applyProposal = useDesignStore((s) => s.applyProposal);
  const resetAll = useDesignStore((s) => s.resetAll);

  const currentStep = isClient ? storeStep : 1;
  const answers = isClient ? storeAnswers : DEFAULT_SURVEY_ANSWERS;
  const selectedProposalId = isClient ? storeSelectedProposalId : null;

  const synthesis = useMemo(() => synthesizeFromSurvey(answers), [answers]);

  const livePreviewConfig = useMemo(() => {
    if (currentStep === 6 && selectedProposalId) {
      const matched = synthesis.proposals.find(
        (p) => p.id === selectedProposalId
      );
      if (matched) return matched.config;
    }
    return synthesis.primary;
  }, [currentStep, selectedProposalId, synthesis]);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      topAnchorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const goToStep = (step: number) => {
    setSurveyStep(step);
    scrollToTop();
  };

  const handleNext = () => {
    if (currentStep < SURVEY_STEPS.length) {
      goToStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    resetAll({ clearSaved: false });
    scrollToTop();
  };

  const isFinalStep = currentStep === SURVEY_STEPS.length;
  const nextStepMeta = SURVEY_STEPS[currentStep];

  return (
    <div ref={topAnchorRef} className="min-h-[calc(100vh-4rem)] bg-paper-grain">
      {/* Mobile Sticky Collapsible Shield Preview (Steps 1–5) */}
      {!isFinalStep && (
        <MobileWizardPreviewBar
          config={livePreviewConfig}
          surveyAnswers={answers}
          cantingMatch={synthesis.cantingMatch}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Top Title + Reset Bar */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-engraved text-[10.5px] font-semibold tracking-[0.18em] text-gold">
              Heraldische Vragenlijst
            </p>
            <h1 className="font-heraldic mt-1 text-3xl font-semibold text-ink sm:text-4xl">
              Stel uw familiewapen samen
            </h1>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-ivory px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-gold/70 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Opnieuw beginnen</span>
          </button>
        </div>

        {/* 6-Step Progress Bar */}
        <div className="mb-8">
          <WizardProgress
            currentStep={currentStep}
            onSelectStep={goToStep}
          />
        </div>

        {/* Main Content: 2-Column Split on Steps 1–5, Full Showcase on Step 6 */}
        {isFinalStep ? (
          <div className="space-y-6">
            <div className="archival-card rounded-2xl p-6 sm:p-8">
              <StepProposals
                familyName={answers.familyName}
                proposals={synthesis.proposals}
                selectedProposalId={selectedProposalId}
                onSelectProposal={applyProposal}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 rounded-md border border-hairline bg-ivory px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-gold/70 hover:bg-linen"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Terug naar Stijl &amp; Spreuk</span>
              </button>

              <p className="text-xs text-ink-muted">
                U kunt via de stappenbalk bovenaan elk antwoord nog aanpassen.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left Column: Active Step Card + Navigation */}
            <div className="lg:col-span-7">
              <div className="archival-card rounded-2xl p-5 sm:p-8">
                {currentStep === 1 && (
                  <StepFamilyOrigin
                    answers={answers}
                    cantingMatch={synthesis.cantingMatch}
                    onUpdate={updateSurvey}
                  />
                )}

                {currentStep === 2 && (
                  <StepHeritage
                    answers={answers}
                    onUpdate={updateSurvey}
                  />
                )}

                {currentStep === 3 && (
                  <StepValues
                    answers={answers}
                    onUpdate={updateSurvey}
                  />
                )}

                {currentStep === 4 && (
                  <StepSymbolComposition
                    answers={answers}
                    cantingMatch={synthesis.cantingMatch}
                    activeChargeTincture={livePreviewConfig.chargeColor}
                    onUpdate={updateSurvey}
                  />
                )}

                {currentStep === 5 && (
                  <StepStyleMotto
                    answers={answers}
                    onUpdate={updateSurvey}
                  />
                )}

                {/* Step Navigation Footer */}
                <div className="mt-8 flex items-center justify-between gap-3 border-t border-hairline pt-6">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={currentStep === 1}
                    className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                      currentStep === 1
                        ? "cursor-not-allowed border-hairline/60 bg-parchment/40 text-ink-muted/50"
                        : "border-hairline bg-ivory text-ink hover:border-gold/70 hover:bg-linen"
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Vorige</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-md border border-burgundy bg-burgundy px-5 py-2.5 text-sm font-medium text-parchment shadow-sm transition-colors hover:border-burgundy-hover hover:bg-burgundy-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                  >
                    <span>
                      {currentStep === 5
                        ? "Bekijk uw 3 voorstellen"
                        : `Volgende: ${nextStepMeta?.shortTitle ?? ""}`}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Archival Shield Preview */}
            <div className="lg:col-span-5">
              <DesktopWizardPreview
                config={livePreviewConfig}
                surveyAnswers={answers}
                cantingMatch={synthesis.cantingMatch}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
