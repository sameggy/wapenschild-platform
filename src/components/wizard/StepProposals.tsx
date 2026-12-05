"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";
import { CoatOfArmsSvg, SymbolMedallion } from "@/components/heraldry";
import { analyzeSurnameEtymology, generateDossier } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type { CrestProposal, DossierData } from "@/types/heraldry";

interface ComposeApiResponse {
  proposals?: CrestProposal[];
  source?: "openrouter" | "local";
}

interface DossierApiResponse {
  overrides?: Partial<DossierData> | null;
  source?: "openrouter" | "local";
}

interface ComposeMeta {
  signature: string;
  source: "openrouter" | "local";
  seed: number;
  regenerating: boolean;
}

export function StepProposals() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const proposals = useDesignStore((s) => s.proposals);
  const aiProposals = useDesignStore((s) => s.aiProposals);
  const aiLocale = useDesignStore((s) => s.aiLocale);
  const selectedProposalId = useDesignStore((s) => s.selectedProposalId);
  const applyProposal = useDesignStore((s) => s.applyProposal);
  const setAiLocale = useDesignStore((s) => s.setAiLocale);
  const setAiProposals = useDesignStore((s) => s.setAiProposals);
  const aiEtymology = useDesignStore((s) => s.aiEtymology);
  const aiDossierOverrides = useDesignStore((s) => s.aiDossierOverrides);
  const setAiDossierOverrides = useDesignStore((s) => s.setAiDossierOverrides);

  const [composeMeta, setComposeMeta] = useState<ComposeMeta | null>(null);
  const [enrichmentMeta, setEnrichmentMeta] = useState<{
    key: string;
    source: "openrouter" | "local";
  } | null>(null);

  const regenerateControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setAiLocale(locale);
  }, [locale, setAiLocale]);

  const localSurveyEtymology = useMemo(() => {
    const trimmed = surveyAnswers.familyName.trim();
    if (!trimmed) return null;
    return analyzeSurnameEtymology(trimmed, locale);
  }, [surveyAnswers.familyName, locale]);

  // Strict locale guard: only use aiEtymology when both surname and locale match
  const matchingAiEtymology = useMemo(() => {
    if (!aiEtymology || !localSurveyEtymology) return null;
    const matchesFamily =
      aiEtymology.normalized === localSurveyEtymology.normalized;
    const matchesLocale = aiEtymology.locale === locale;
    return matchesFamily && matchesLocale ? aiEtymology : null;
  }, [aiEtymology, localSurveyEtymology, locale]);

  const valuesKey = surveyAnswers.values.join(",");
  const customValuesKey = (surveyAnswers.customValues ?? []).join(",");
  const etymologyKey = matchingAiEtymology
    ? `${matchingAiEtymology.normalized}:${matchingAiEtymology.literalMeaning}:${matchingAiEtymology.suggestedCharge}:${matchingAiEtymology.locale}`
    : "";

  const composeSignature = [
    surveyAnswers.familyName.trim(),
    surveyAnswers.originPlace.trim(),
    surveyAnswers.craftOrTradition.trim(),
    surveyAnswers.foundedYear.trim(),
    valuesKey,
    customValuesKey,
    surveyAnswers.familyStory.trim(),
    surveyAnswers.motto.trim(),
    surveyAnswers.mottoLatin.trim(),
    String(surveyAnswers.useLatinOnRibbon),
    etymologyKey,
    locale,
  ].join("|");

  const alreadyHasFreshAiProposals = Boolean(
    aiProposals && aiProposals.length > 0 && aiLocale === locale
  );

  // Compose 3 bespoke, visually distinct coats of arms via POST /api/ai/compose
  useEffect(() => {
    if (alreadyHasFreshAiProposals) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function composeBespokeProposals() {
      try {
        const response = await fetch("/api/ai/compose", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: surveyAnswers,
            aiEtymology: matchingAiEtymology,
            locale,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !active || controller.signal.aborted) {
          throw new Error("Compose request failed");
        }

        const data = (await response.json()) as ComposeApiResponse;
        if (!active || controller.signal.aborted) return;

        if (Array.isArray(data.proposals) && data.proposals.length > 0) {
          setAiProposals(data.proposals, locale);
        }

        setComposeMeta({
          signature: composeSignature,
          source: data.source === "openrouter" ? "openrouter" : "local",
          seed: 0,
          regenerating: false,
        });
      } catch {
        if (!active || controller.signal.aborted) return;
        setComposeMeta({
          signature: composeSignature,
          source: "local",
          seed: 0,
          regenerating: false,
        });
      }
    }

    void composeBespokeProposals();

    return () => {
      active = false;
      controller.abort();
      regenerateControllerRef.current?.abort();
    };
  }, [
    alreadyHasFreshAiProposals,
    composeSignature,
    locale,
    matchingAiEtymology,
    setAiProposals,
    surveyAnswers,
  ]);

  const isInitialComposing =
    !alreadyHasFreshAiProposals &&
    composeMeta?.signature !== composeSignature;
  const isRegenerating = Boolean(
    composeMeta?.signature === composeSignature && composeMeta.regenerating
  );
  const isComposedByAi = Boolean(
    (composeMeta?.signature === composeSignature &&
      composeMeta.source === "openrouter") ||
      alreadyHasFreshAiProposals
  );

  async function handleRegenerateProposals() {
    if (isInitialComposing || isRegenerating) return;

    regenerateControllerRef.current?.abort();
    const controller = new AbortController();
    regenerateControllerRef.current = controller;

    const nextSeed = (composeMeta?.seed ?? 0) + 1;
    setComposeMeta({
      signature: composeSignature,
      source: composeMeta?.source ?? "openrouter",
      seed: nextSeed,
      regenerating: true,
    });

    try {
      const response = await fetch("/api/ai/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: surveyAnswers,
          aiEtymology: matchingAiEtymology,
          locale,
          seed: nextSeed,
        }),
        signal: controller.signal,
      });

      if (!response.ok || controller.signal.aborted) {
        throw new Error("Regenerate failed");
      }

      const data = (await response.json()) as ComposeApiResponse;
      if (controller.signal.aborted) return;

      if (Array.isArray(data.proposals) && data.proposals.length > 0) {
        setAiProposals(data.proposals, locale);
        setAiDossierOverrides(null);
      }

      setComposeMeta({
        signature: composeSignature,
        source: data.source === "openrouter" ? "openrouter" : "local",
        seed: nextSeed,
        regenerating: false,
      });
    } catch {
      if (controller.signal.aborted) return;
      setComposeMeta((prev) =>
        prev && prev.signature === composeSignature
          ? { ...prev, regenerating: false }
          : prev
      );
    }
  }

  const activeProposal = useMemo(() => {
    return (
      proposals.find((p) => p.id === selectedProposalId) ?? proposals[0] ?? null
    );
  }, [proposals, selectedProposalId]);

  const activeConfig = activeProposal?.config ?? null;

  const localEtymology = useMemo(() => {
    if (!activeConfig) return null;
    return analyzeSurnameEtymology(activeConfig.familyName, locale);
  }, [activeConfig, locale]);

  const effectiveEtymology = useMemo(() => {
    if (!localEtymology) return null;
    if (
      aiEtymology &&
      aiEtymology.normalized === localEtymology.normalized &&
      aiEtymology.locale === locale
    ) {
      return aiEtymology;
    }
    return localEtymology;
  }, [aiEtymology, localEtymology, locale]);

  const baseDossier = useMemo(() => {
    if (!activeConfig) return null;
    return generateDossier(activeConfig, surveyAnswers, {
      locale,
      aiEtymology: effectiveEtymology,
    });
  }, [activeConfig, surveyAnswers, locale, effectiveEtymology]);

  const dossierRequestKey = activeProposal
    ? [
        activeProposal.id,
        activeProposal.config.familyName,
        activeProposal.config.shieldShape,
        activeProposal.config.division,
        activeProposal.config.fieldColor,
        activeProposal.config.secondaryFieldColor ?? "",
        activeProposal.config.ordinary,
        activeProposal.config.mainCharge,
        activeProposal.config.chargeLayout,
        activeProposal.config.motto,
        surveyAnswers.originPlace,
        surveyAnswers.craftOrTradition,
        valuesKey,
        customValuesKey,
        surveyAnswers.familyStory,
        locale,
      ].join("|")
    : "";

  // Background Hybrid AI Dossier enrichment (runs once bespoke composition is ready)
  useEffect(() => {
    if (
      isInitialComposing ||
      isRegenerating ||
      !activeConfig ||
      !dossierRequestKey
    ) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function enrichDossierInBackground() {
      try {
        const response = await fetch("/api/ai/dossier", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config: activeConfig,
            answers: surveyAnswers,
            locale,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !active || controller.signal.aborted) return;
        const data = (await response.json()) as DossierApiResponse;
        if (!active || controller.signal.aborted) return;

        if (data.overrides) {
          setAiDossierOverrides(data.overrides);
        } else {
          setAiDossierOverrides(null);
        }
        setEnrichmentMeta({
          key: dossierRequestKey,
          source: data.source === "openrouter" ? "openrouter" : "local",
        });
      } catch {
        // Keep base local dossier seamlessly
      }
    }

    void enrichDossierInBackground();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    isInitialComposing,
    isRegenerating,
    activeConfig,
    dossierRequestKey,
    locale,
    setAiDossierOverrides,
    surveyAnswers,
  ]);

  const activeOverrides =
    enrichmentMeta?.key === dossierRequestKey ? aiDossierOverrides : null;

  const dossier = useMemo<DossierData | null>(() => {
    if (!baseDossier) return null;
    const overrideEtymology =
      activeOverrides?.etymology &&
      (!activeOverrides.etymology.locale ||
        activeOverrides.etymology.locale === locale)
        ? activeOverrides.etymology
        : null;

    return {
      ...baseDossier,
      ...(activeOverrides ?? {}),
      etymology:
        overrideEtymology ?? effectiveEtymology ?? baseDossier.etymology,
    };
  }, [baseDossier, activeOverrides, effectiveEtymology, locale]);

  // Dignified initial composition state while OpenRouter crafts 3 bespoke coats of arms
  if (isInitialComposing) {
    const familyLabel = surveyAnswers.familyName.trim();
    const contextBits = [
      familyLabel
        ? `${locale === "en" ? "Family" : "Familie"} ${familyLabel}`
        : null,
      surveyAnswers.originPlace.trim() || null,
      surveyAnswers.craftOrTradition.trim() || null,
    ].filter(Boolean);

    return (
      <div
        aria-live="polite"
        className="mx-auto flex max-w-2xl flex-col items-center py-16 text-center sm:py-24"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#264B96]/20 bg-[#EEF2FA]">
          <RefreshCw
            className="h-5 w-5 animate-spin text-[#264B96]"
            aria-hidden="true"
          />
        </div>
        <span className="editorial-eyebrow mt-6">
          {t.wizard.proposal.revealEyebrow}
        </span>
        <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
          {locale === "en"
            ? "Composing your bespoke family coat of arms..."
            : "Uw persoonlijk familiewapen wordt samengesteld..."}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#4B5563]">
          {locale === "en"
            ? "Our heraldic master is crafting three distinct compositions rooted in your surname, origins, and chosen virtues — balancing tinctures, divisions, and symbols under classical European rules."
            : "Onze wapenmeester stelt drie onderscheidende ontwerpen samen op basis van uw familienaam, herkomst en gekozen kernwaarden — volledig getoetst aan de klassieke Europese wapenleer."}
        </p>
        {contextBits.length > 0 && (
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
            {contextBits.join(" · ")}
          </p>
        )}
      </div>
    );
  }

  if (!activeProposal || !dossier) {
    return null;
  }

  const isAiEnriched =
    enrichmentMeta?.key === dossierRequestKey &&
    enrichmentMeta.source === "openrouter" &&
    Boolean(activeOverrides);

  const familyPrefix = locale === "en" ? "Family" : "Familie";
  const introReasoning =
    activeProposal.reasoning?.trim() || t.wizard.proposal.revealSubtitle;

  function handleViewDossier() {
    if (!activeProposal) return;
    applyProposal(activeProposal.id);
    router.push("/result");
  }

  function handleRefineInStudio() {
    if (!activeProposal) return;
    applyProposal(activeProposal.id);
    router.push("/configurator");
  }

  return (
    <div
      className={`mx-auto max-w-5xl transition-opacity duration-200 ${
        isRegenerating ? "opacity-65" : "opacity-100"
      }`}
    >
      {/* Main Confident Reveal */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Unframed Coat of Arms on Pure White */}
        <div className="flex min-w-0 flex-col items-center lg:sticky lg:top-24 lg:col-span-5">
          <div className="w-full max-w-[340px] sm:max-w-[360px]">
            <CoatOfArmsSvg
              config={activeProposal.config}
              renderMode="color"
              className="h-auto w-full"
            />
          </div>

          <div className="mt-5 text-center">
            <p className="font-serif text-xl font-medium text-[#111827]">
              {familyPrefix} {dossier.familyName}
            </p>
            {dossier.originPlace && (
              <p className="mt-0.5 text-xs tracking-[0.02em] text-[#6B7280]">
                {dossier.originPlace}
                {dossier.foundedYear ? ` · ${dossier.foundedYear}` : ""}
              </p>
            )}
            {dossier.mottoPhilosophy.dutch && (
              <p className="mt-1.5 font-serif text-sm italic text-[#4B5563]">
                &ldquo;{dossier.mottoPhilosophy.dutch}&rdquo;
              </p>
            )}
            {activeProposal.config.useLatinMotto &&
              dossier.mottoPhilosophy.latin && (
                <p className="mt-1 text-xs uppercase tracking-[0.08em] text-[#6B7280]">
                  {dossier.mottoPhilosophy.latin}
                </p>
              )}
          </div>
        </div>

        {/* Right: Editorial Dossier Highlights */}
        <div className="min-w-0 space-y-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="editorial-eyebrow">
                {t.wizard.proposal.revealEyebrow}
              </span>
              {isComposedByAi && (
                <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                  AI
                </span>
              )}
            </div>
            <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
              {locale === "en"
                ? `${t.wizard.proposal.revealTitle} ${dossier.familyName}`
                : "Waarom dit wapen bij jullie past"}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
              {introReasoning}
            </p>
          </div>

          {/* Etymology Summary */}
          <section className="border-t border-[#E5E7EB] pt-6">
            <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
              {t.wizard.origin.etymologyHeading}
            </h2>
            <p className="mt-2 font-serif text-lg text-[#111827]">
              {dossier.etymology.surname} &mdash; &ldquo;
              {dossier.etymology.literalMeaning}&rdquo;
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
              {dossier.etymology.originNote}
            </p>
          </section>

          {/* Numbered 1-5 Elements Overview */}
          <section className="border-t border-[#E5E7EB] pt-6">
            <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
              {t.wizard.proposal.elementsLabel}
            </h2>
            <ol className="mt-4 space-y-3.5">
              {dossier.elements.map((element) => (
                <li
                  key={element.number}
                  className="flex min-w-0 items-start gap-3.5"
                >
                  <span className="w-6 shrink-0 pt-0.5 font-mono text-xs font-medium text-[#264B96]">
                    0{element.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#111827]">
                      {element.title}{" "}
                      <span className="font-normal text-[#6B7280]">
                        &middot; {element.subtitle}
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[#4B5563]">
                      {element.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Key Symbol Meanings */}
          {dossier.symbolDeepMeanings.length > 0 && (
            <section className="border-t border-[#E5E7EB] pt-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                  {locale === "en"
                    ? "Symbolism from your story"
                    : "Symboliek uit uw verhaal"}
                </h2>
                {isAiEnriched && (
                  <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                    AI
                  </span>
                )}
              </div>
              <div className="mt-4 space-y-4">
                {dossier.symbolDeepMeanings.slice(0, 3).map((symbol) => (
                  <div
                    key={`${symbol.chargeId}-${symbol.title}`}
                    className="flex min-w-0 items-start gap-4"
                  >
                    <SymbolMedallion
                      charge={symbol.chargeId}
                      chargeColor={symbol.tincture}
                      fieldColor={symbol.fieldColor}
                      shape="circle"
                      size={52}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111827]">
                        {symbol.title}
                      </p>
                      <div className="mt-1 space-y-1.5 text-sm leading-relaxed text-[#4B5563]">
                        {symbol.paragraphs.map((paragraph, pIdx) => (
                          <p key={pIdx}>{paragraph}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Formal Heraldic Blazon */}
          <section className="border-t border-[#E5E7EB] pt-6">
            <h2 className="font-sans text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
              {t.wizard.proposal.blazonLabel}
            </h2>
            <blockquote className="editorial-quote mt-3 font-serif text-[15px] italic leading-relaxed text-[#111827]">
              {dossier.blazon}
            </blockquote>
          </section>

          {/* Two Clean Actions */}
          <div className="flex flex-col gap-3 border-t border-[#E5E7EB] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleViewDossier}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-5 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
            >
              <span>{t.wizard.proposal.openDossierCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleRefineInStudio}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-[#D1D5DB] bg-white px-5 py-2.5 text-center text-sm font-medium text-[#111827] transition-colors hover:bg-[#F8F9FB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
            >
              {t.wizard.proposal.refineInStudioCta}
            </button>
          </div>
        </div>
      </div>

      {/* Calm Alternative Interpretations Strip + New Compositions Refresh */}
      {proposals.length > 1 && (
        <section className="mt-14 border-t border-[#E5E7EB] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 max-w-xl">
              <h2 className="font-serif text-2xl font-normal text-[#111827]">
                {t.wizard.proposal.alternativesHeading}
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5563]">
                {t.wizard.proposal.alternativesSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRegenerateProposals}
              disabled={isRegenerating}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#264B96] transition-colors hover:border-[#264B96]/40 hover:bg-[#F8F9FB] disabled:cursor-wait disabled:opacity-65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-1"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>
                {isRegenerating
                  ? locale === "en"
                    ? "Composing..."
                    : "Samenstellen..."
                  : locale === "en"
                    ? "New compositions"
                    : "Nieuwe ontwerpen"}
              </span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {proposals.map((proposal, index) => {
              const isSelected = proposal.id === activeProposal.id;
              const tagLabel =
                index === 0
                  ? locale === "en"
                    ? "Recommended"
                    : "Aanbevolen"
                  : locale === "en"
                    ? `Alternative ${index}`
                    : `Alternatief ${index}`;

              return (
                <button
                  key={proposal.id}
                  type="button"
                  onClick={() => applyProposal(proposal.id)}
                  aria-pressed={isSelected}
                  className={`flex min-w-0 cursor-pointer items-center gap-4 rounded-md border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-1 ${
                    isSelected
                      ? "border-[#264B96] bg-[#EEF2FA]"
                      : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
                  }`}
                >
                  <div className="w-16 shrink-0">
                    <CoatOfArmsSvg
                      config={proposal.config}
                      renderMode="color"
                      className="h-auto w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`text-[11px] font-medium uppercase tracking-[0.08em] ${
                        isSelected ? "text-[#264B96]" : "text-[#6B7280]"
                      }`}
                    >
                      {tagLabel}
                    </span>
                    <p className="mt-0.5 text-sm font-medium text-[#111827]">
                      {proposal.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[#4B5563]">
                      {proposal.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
