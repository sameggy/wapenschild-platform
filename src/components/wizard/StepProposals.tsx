"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";
import { CoatOfArmsSvg, SymbolMedallion } from "@/components/heraldry";
import { localizeProposalMeta } from "@/components/studio/studioI18n";
import { buildMergedDossier } from "@/components/wapenbrief/dossierMerge";
import { analyzeSurnameEtymology } from "@/lib/heraldry";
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
  const proposalsLocale = useDesignStore((s) => s.proposalsLocale);
  const aiProposals = useDesignStore((s) => s.aiProposals);
  const aiLocale = useDesignStore((s) => s.aiLocale);
  const selectedProposalId = useDesignStore((s) => s.selectedProposalId);
  const applyProposal = useDesignStore((s) => s.applyProposal);
  const setAiLocale = useDesignStore((s) => s.setAiLocale);
  const setAiProposals = useDesignStore((s) => s.setAiProposals);
  const aiEtymology = useDesignStore((s) => s.aiEtymology);
  const aiDossierOverrides = useDesignStore((s) => s.aiDossierOverrides);
  const aiDossierLocale = useDesignStore((s) => s.aiDossierLocale);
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
    const trimmed = (surveyAnswers?.familyName ?? "").trim();
    if (!trimmed) return null;
    return analyzeSurnameEtymology(trimmed, locale);
  }, [surveyAnswers?.familyName, locale]);

  // Strict locale guard: only use aiEtymology when both surname and locale match
  const matchingAiEtymology = useMemo(() => {
    if (!aiEtymology || !localSurveyEtymology) return null;
    const matchesFamily =
      aiEtymology.normalized === localSurveyEtymology.normalized;
    const matchesLocale = aiEtymology.locale === locale;
    return matchesFamily && matchesLocale ? aiEtymology : null;
  }, [aiEtymology, localSurveyEtymology, locale]);

  const safeValues = Array.isArray(surveyAnswers?.values)
    ? surveyAnswers.values
    : [];
  const safeCustomValues = Array.isArray(surveyAnswers?.customValues)
    ? surveyAnswers.customValues
    : [];
  const valuesKey = safeValues.join(",");
  const customValuesKey = safeCustomValues.join(",");

  // Intentionally locale-independent: toggling EN <-> NL must NEVER regenerate
  // the coat of arms — only the UI and narrative dossier re-translate.
  const composeSignature = [
    (surveyAnswers?.familyName ?? "").trim(),
    (surveyAnswers?.originPlace ?? "").trim(),
    (surveyAnswers?.craftOrTradition ?? "").trim(),
    (surveyAnswers?.foundedYear ?? "").trim(),
    valuesKey,
    customValuesKey,
    (surveyAnswers?.familyStory ?? "").trim(),
    (surveyAnswers?.motto ?? "").trim(),
    (surveyAnswers?.mottoLatin ?? "").trim(),
    String(Boolean(surveyAnswers?.useLatinOnRibbon)),
  ].join("|");

  const alreadyHasFreshAiProposals = Boolean(
    aiProposals && aiProposals.length > 0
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alreadyHasFreshAiProposals, composeSignature, setAiProposals]);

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

  const safeProposals = useMemo(
    () => (Array.isArray(proposals) ? proposals : []),
    [proposals]
  );

  const activeProposal = useMemo(() => {
    return (
      safeProposals.find((p) => p.id === selectedProposalId) ??
      safeProposals[0] ??
      null
    );
  }, [safeProposals, selectedProposalId]);

  const activeConfig = activeProposal?.config ?? null;

  const localEtymology = useMemo(() => {
    if (!activeConfig) return null;
    return analyzeSurnameEtymology(activeConfig.familyName ?? "", locale);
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

  const dossierRequestKey = activeProposal?.config
    ? [
        activeProposal.id,
        activeProposal.config.familyName ?? "",
        activeProposal.config.shieldShape,
        activeProposal.config.division,
        activeProposal.config.fieldColor,
        activeProposal.config.secondaryFieldColor ?? "",
        activeProposal.config.ordinary,
        activeProposal.config.mainCharge,
        activeProposal.config.chargeLayout,
        activeProposal.config.motto ?? "",
        surveyAnswers?.originPlace ?? "",
        surveyAnswers?.craftOrTradition ?? "",
        valuesKey,
        customValuesKey,
        surveyAnswers?.familyStory ?? "",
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
          setAiDossierOverrides(data.overrides, locale);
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
    enrichmentMeta?.key === dossierRequestKey && aiDossierLocale === locale
      ? aiDossierOverrides
      : null;

  const dossier = useMemo<DossierData | null>(() => {
    if (!activeConfig) return null;
    return buildMergedDossier({
      config: activeConfig,
      surveyAnswers,
      locale,
      aiEtymology: effectiveEtymology,
      aiDossierOverrides: activeOverrides,
      aiDossierLocale: activeOverrides ? locale : null,
    });
  }, [activeConfig, surveyAnswers, locale, effectiveEtymology, activeOverrides]);

  // Remove unused aiLocale reference warning by checking it cleanly or omitting
  void aiLocale;

  // Dignified initial composition state while OpenRouter crafts 3 bespoke coats of arms
  if (isInitialComposing) {
    const familyLabel = (surveyAnswers?.familyName ?? "").trim();
    const contextBits = [
      familyLabel
        ? `${locale === "en" ? "Family" : "Familie"} ${familyLabel}`
        : null,
      (surveyAnswers?.originPlace ?? "").trim() || null,
      (surveyAnswers?.craftOrTradition ?? "").trim() || null,
    ].filter(Boolean);

    return (
      <div
        aria-live="polite"
        className="mx-auto flex max-w-xl flex-col items-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-6 py-16 text-center sm:px-10 sm:py-20"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
          <RefreshCw
            className="h-4 w-4 animate-spin text-[#161613]"
            aria-hidden="true"
          />
        </div>
        <h1 className="mt-6 font-serif text-[32px] font-normal leading-[1.1] tracking-[-0.03em] text-[#161613] sm:text-[38px]">
          {locale === "en"
            ? "Composing your coat of arms..."
            : "Uw familiewapen wordt samengesteld..."}
        </h1>
        <p className="mt-3 max-w-md text-[14px] leading-[21px] text-[#76746E]">
          {locale === "en"
            ? "Crafting three distinct heraldic compositions rooted in your surname, heritage, and core values."
            : "Drie onderscheidende ontwerpen worden samengesteld op basis van uw familienaam, herkomst en kernwaarden."}
        </p>
        {contextBits.length > 0 && (
          <p className="mt-5 text-[12px] tracking-[0.04em] text-[#76746E]">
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
  const activeLocalizedMeta = localizeProposalMeta(
    activeProposal,
    proposalsLocale,
    locale
  );
  const introReasoning =
    activeLocalizedMeta.reasoning?.trim() || t.wizard.proposal.revealSubtitle;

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
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Crisp #EEEDE8 Proposal Gallery Plate */}
        <div className="flex min-w-0 flex-col items-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-8 sm:p-10 lg:sticky lg:top-24 lg:col-span-5">
          <div className="w-full max-w-[300px] sm:max-w-[330px]">
            <CoatOfArmsSvg
              config={activeProposal.config}
              renderMode="color"
              className="h-auto w-full"
            />
          </div>

          <div className="mt-7 w-full border-t border-[#777777] pt-5 text-center">
            <p className="font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.02em] text-[#161613]">
              {familyPrefix} {dossier.familyName}
            </p>
            {dossier.originPlace && (
              <p className="mt-1 text-[12px] tracking-[0.04em] text-[#76746E]">
                {dossier.originPlace}
                {dossier.foundedYear ? ` · ${dossier.foundedYear}` : ""}
              </p>
            )}
            {dossier.mottoPhilosophy.dutch && (
              <p className="mt-2.5 font-serif text-[15px] italic text-[#161613]">
                &ldquo;{dossier.mottoPhilosophy.dutch}&rdquo;
              </p>
            )}
            {activeProposal.config.useLatinMotto &&
              dossier.mottoPhilosophy.latin && (
                <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-[#76746E]">
                  {dossier.mottoPhilosophy.latin}
                </p>
              )}
          </div>
        </div>

        {/* Right: Structured Dossier Highlights */}
        <div className="min-w-0 space-y-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.1em] text-[#76746E] uppercase">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                />
                {t.wizard.proposal.revealEyebrow}
              </span>
              {isComposedByAi && (
                <span className="text-[11px] text-[#76746E]">AI</span>
              )}
            </div>
            <h1 className="mt-2.5 font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.035em] text-[#161613] sm:text-[44px]">
              {locale === "en"
                ? `${t.wizard.proposal.revealTitle} ${dossier.familyName}`
                : "Waarom dit wapen bij jullie past"}
            </h1>
            <p className="mt-3 text-[14px] leading-[22px] text-[#76746E] sm:text-[15px]">
              {introReasoning}
            </p>
          </div>

          {/* Etymology Summary */}
          <section className="border-t border-[#D6D3CB] pt-6">
            <h2 className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.wizard.origin.etymologyHeading}
            </h2>
            <p className="mt-2.5 font-serif text-[22px] font-normal text-[#161613]">
              {dossier.etymology.surname} &mdash; &ldquo;
              {dossier.etymology.literalMeaning}&rdquo;
            </p>
            <p className="mt-1.5 text-[14px] leading-[21px] text-[#76746E]">
              {dossier.etymology.originNote}
            </p>
          </section>

          {/* Numbered 1-5 Elements Overview */}
          <section className="border-t border-[#D6D3CB] pt-6">
            <h2 className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.wizard.proposal.elementsLabel}
            </h2>
            <ol className="mt-4 space-y-3.5">
              {dossier.elements.map((element) => (
                <li
                  key={element.number}
                  className="flex min-w-0 items-start gap-3.5"
                >
                  <span className="w-6 shrink-0 pt-0.5 font-mono text-[12px] text-[#B5362B]">
                    0{element.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] text-[#161613]">
                      {element.title}{" "}
                      <span className="text-[#76746E]">
                        &middot; {element.subtitle}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[13px] leading-[20px] text-[#76746E]">
                      {element.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Key Symbol Meanings */}
          {dossier.symbolDeepMeanings.length > 0 && (
            <section className="border-t border-[#D6D3CB] pt-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                  />
                  {locale === "en"
                    ? "Symbolism from your story"
                    : "Symboliek uit uw verhaal"}
                </h2>
                {isAiEnriched && (
                  <span className="text-[11px] text-[#76746E]">AI</span>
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
                      size={48}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-serif text-[18px] font-normal text-[#161613]">
                        {symbol.title}
                      </p>
                      <div className="mt-1 space-y-1.5 text-[13px] leading-[20px] text-[#76746E]">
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
          <section className="border-t border-[#D6D3CB] pt-6">
            <h2 className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.wizard.proposal.blazonLabel}
            </h2>
            <blockquote className="mt-3 border-l border-[#161613] pl-4 font-serif text-[17px] italic leading-[25px] text-[#161613]">
              {dossier.blazon}
            </blockquote>
          </section>

          {/* Primary Actions */}
          <div className="flex flex-col gap-3 border-t border-[#D6D3CB] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleViewDossier}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-none bg-[#161613] px-5 text-[12px] font-normal tracking-[0.02em] text-white transition-colors hover:bg-[#333333] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] focus-visible:ring-offset-2"
            >
              <span>{t.wizard.proposal.openDossierCta}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleRefineInStudio}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-none border border-[#161613] bg-transparent px-5 text-[12px] font-normal tracking-[0.02em] text-[#161613] transition-colors hover:bg-[#EEEDE8] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] focus-visible:ring-offset-2"
            >
              {t.wizard.proposal.refineInStudioCta}
            </button>
          </div>
        </div>
      </div>

      {/* Alternative Interpretations Strip + New Compositions Refresh */}
      {safeProposals.length > 1 && (
        <section className="mt-14 border-t border-[#777777] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 max-w-xl">
              <h2 className="font-serif text-[30px] font-normal leading-[1.1] tracking-[-0.03em] text-[#161613]">
                {t.wizard.proposal.alternativesHeading}
              </h2>
              <p className="mt-1.5 text-[13px] text-[#76746E]">
                {t.wizard.proposal.alternativesSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRegenerateProposals}
              disabled={isRegenerating}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 py-2 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] disabled:cursor-wait disabled:opacity-60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613]"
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
            {safeProposals.map((proposal, index) => {
              const isSelected = proposal.id === activeProposal.id;
              const localizedMeta = localizeProposalMeta(
                proposal,
                proposalsLocale,
                locale
              );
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
                  className={`flex min-w-0 cursor-pointer items-center gap-4 rounded-none border p-4 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] ${
                    isSelected
                      ? "border-[#161613] bg-[#EEEDE8]"
                      : "border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]"
                  }`}
                >
                  <div className="w-16 shrink-0 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-1.5">
                    <CoatOfArmsSvg
                      config={proposal.config}
                      renderMode="color"
                      className="h-auto w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] tracking-[0.08em] uppercase ${
                        isSelected ? "text-[#161613]" : "text-[#76746E]"
                      }`}
                    >
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                        />
                      )}
                      {tagLabel}
                    </span>
                    <p className="mt-1 font-serif text-[18px] font-normal leading-[1.2] text-[#161613]">
                      {localizedMeta.title}
                    </p>
                    <p className="mt-1 text-[12px] leading-[17px] text-[#76746E]">
                      {localizedMeta.subtitle}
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
