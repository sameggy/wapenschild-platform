"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import {
  DEFAULT_SURVEY_ANSWERS,
  EXAMPLE_CRESTS,
  analyzeSurnameEtymology,
  synthesizeFromSurvey,
} from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type { CoatOfArmsConfig, SurveyAnswers } from "@/types/heraldry";

interface StripCrestPreset {
  id: string;
  familyName: string;
  config: CoatOfArmsConfig;
  surveyAnswers?: SurveyAnswers;
}

const EXTRA_STRIP_CRESTS: StripCrestPreset[] = [
  {
    id: "van-den-bos",
    familyName: "Van den Bos",
    surveyAnswers: {
      familyName: "Van den Bos",
      originPlace: "Brabant & Kempen",
      craftOrTradition: "Bosbouw, houtbewerking en landbeheer",
      foundedYear: "1742",
      values: ["standvastigheid", "wijsheid", "verbondenheid"],
      familyStory:
        "Geworteld in oude eikenbossen waar geduld en rentmeesterschap van generatie op generatie worden doorgegeven.",
      motto: "Diep geworteld, wijd vertakt",
      mottoLatin: "Alte Radicata, Late Ramosa",
      useLatinOnRibbon: false,
    },
    config: {
      familyName: "Van den Bos",
      foundedYear: "1742",
      shieldShape: "french",
      division: "plain",
      fieldColor: "sinopel",
      ordinary: "chevron",
      ordinaryColor: "zilver",
      mainCharge: "oak",
      chargeColor: "goud",
      chargeLayout: "single",
      ornaments: "full",
      crestCharge: "oak",
      motto: "Diep geworteld, wijd vertakt",
      mottoLatin: "Alte Radicata, Late Ramosa",
      useLatinMotto: false,
      mottoTranslation: "Alte Radicata, Late Ramosa",
      showMotto: true,
    },
  },
  {
    id: "de-leeuw",
    familyName: "De Leeuw",
    surveyAnswers: {
      familyName: "De Leeuw",
      originPlace: "Gent & Oost-Vlaanderen",
      craftOrTradition: "Rechtspraak, bestuur en koopmanschap",
      foundedYear: "1694",
      values: ["moed", "integriteit", "standvastigheid"],
      familyStory:
        "Een Vlaamse traditie van standvastigheid, helder oordeel en trouw aan het gegeven woord.",
      motto: "Met moed en maat",
      mottoLatin: "Fortiter et Aequo",
      useLatinOnRibbon: false,
    },
    config: {
      familyName: "De Leeuw",
      foundedYear: "1694",
      shieldShape: "spanish",
      division: "plain",
      fieldColor: "sabel",
      ordinary: "none",
      mainCharge: "lion",
      chargeColor: "goud",
      chargeLayout: "single",
      ornaments: "full",
      crestCharge: "lion",
      motto: "Met moed en maat",
      mottoLatin: "Fortiter et Aequo",
      useLatinMotto: false,
      mottoTranslation: "Fortiter et Aequo",
      showMotto: true,
    },
  },
];

const LIVE_STRIP_CRESTS: StripCrestPreset[] = [
  ...EXAMPLE_CRESTS.map((example) => ({
    id: example.id,
    familyName: example.familyName,
    config: example.config,
    surveyAnswers: example.surveyAnswers,
  })),
  ...EXTRA_STRIP_CRESTS,
];

export function HeroSection() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const isEn = locale === "en";

  const currentFamilyName = useDesignStore((s) => s.surveyAnswers.familyName);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);
  const loadExamplePreset = useDesignStore((s) => s.loadExamplePreset);

  const [surnameInput, setSurnameInput] = useState("");
  const [heroImageError, setHeroImageError] = useState(false);

  const trimmedName = surnameInput.trim();

  const livePreview = useMemo(() => {
    if (trimmedName.length < 2) return null;

    const synthesis = synthesizeFromSurvey({
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: trimmedName,
    });
    const localizedEtymology = analyzeSurnameEtymology(trimmedName, locale);
    const partsLabel =
      localizedEtymology.parts.length > 0
        ? localizedEtymology.parts.map((p) => p.morpheme).join(" + ")
        : null;

    return {
      config: synthesis.primary,
      title: localizedEtymology.surname,
      meaning: localizedEtymology.literalMeaning,
      partsLabel,
    };
  }, [trimmedName, locale]);

  function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trimmedName.length > 0) {
      const isDifferentFamily =
        trimmedName.toLowerCase() !== currentFamilyName.trim().toLowerCase();
      updateSurvey(
        isDifferentFamily
          ? {
              ...DEFAULT_SURVEY_ANSWERS,
              familyName: trimmedName,
              originPlace: "",
              craftOrTradition: "",
              foundedYear: "",
              values: [],
              customValues: [],
              familyStory: "",
              motto: "",
              mottoLatin: "",
              useLatinOnRibbon: false,
            }
          : { familyName: trimmedName }
      );
    }
    setSurveyStep(1);
    router.push("/wizard");
  }

  function handleSelectCrest(preset: StripCrestPreset) {
    loadExamplePreset(preset.config, preset.surveyAnswers);
    router.push("/result");
  }

  const stats = isEn
    ? [
        { value: "100% Bespoke", label: "TAILORED TO YOUR SURNAME" },
        { value: "Rule of Tincture", label: "CLASSICAL HERALDIC GRAMMAR" },
        { value: "Vector + Illustrated", label: "ARCHIVAL STUDIO OUTPUT" },
        { value: "Made-to-Order", label: "HEIRLOOM ATELIER OBJECTS" },
      ]
    : [
        { value: "100% Maatwerk", label: "OP BASIS VAN UW FAMILIENAAM" },
        { value: "Kleurregel", label: "KLASSIEKE WAPENLEER" },
        { value: "Vector + Geïllustreerd", label: "ARCHIEFWAARDIGE AFWERKING" },
        { value: "Op Maat Vervaardigd", label: "ATELIER ERFSTUKKEN" },
      ];

  return (
    <section
      aria-label={isEn ? "Introduction" : "Introductie"}
      className="bg-[#F6F5F1] pt-7 sm:pt-10"
    >
      {/* Monumental Centered Tinos Display Headline */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-7">
        <h1 className="animate-gallery-rise text-center font-serif text-5xl font-normal leading-[0.94] tracking-[-0.04em] text-[#161613] sm:text-7xl lg:text-[82px]">
          {isEn
            ? "Heraldry for the modern world"
            : "Heraldiek voor de moderne tijd"}
        </h1>
      </div>

      {/* Full-Width Architectural Still-Life Hero Plate */}
      <div className="relative mt-5 h-[460px] w-full overflow-hidden bg-[#EEEDE8] sm:mt-7 sm:h-[580px]">
        {!heroImageError && (
          <Image
            src="/images/editorial-hero-stilllife.png"
            alt={
              isEn
                ? "Architectural studio still life of bespoke heraldic artefacts on pale warm stone"
                : "Architecturaal stilleven van op maat gemaakte heraldische objecten op lichte natuursteen"
            }
            fill
            priority
            unoptimized
            onError={() => setHeroImageError(true)}
            className="animate-gallery-fade object-cover object-center"
          />
        )}

        {/* Subtle bottom architectural scrim for legible floating command bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#161613]/25 via-[#161613]/8 to-transparent"
        />

        {/* Bottom-Center Floating Command Assembly + Live Shield Preview */}
        <div className="absolute inset-x-4 bottom-6 z-10 mx-auto flex max-w-[920px] flex-col items-center justify-center gap-3 sm:inset-x-7 sm:bottom-8 md:flex-row md:items-end">
          {/* Floating Sharp-Edged Surname Command Bar */}
          <form
            onSubmit={handleStart}
            className="flex w-full max-w-[560px] flex-col border border-[#161613] bg-[#F6F5F1]/95 p-1.5 backdrop-blur-sm sm:flex-row sm:items-stretch"
          >
            <label htmlFor="hero-surname-input" className="sr-only">
              {t.landing.surnameLabel}
            </label>
            <input
              id="hero-surname-input"
              type="text"
              value={surnameInput}
              onChange={(e) => setSurnameInput(e.target.value)}
              placeholder={
                isEn ? "Enter your surname..." : "Voer uw familienaam in..."
              }
              autoComplete="family-name"
              className="h-11 min-w-0 flex-1 bg-transparent px-3.5 font-sans text-[14px] text-[#161613] placeholder:text-[#76746E] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-ink h-11 shrink-0 px-5 py-0 text-[12px] tracking-[0.04em]"
            >
              <span>
                {isEn ? "Start your interview" : "Start uw interview"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>

          {/* Crisp Floating Live Coat-of-Arms Preview Card (2+ letters) */}
          {livePreview && (
            <div
              aria-live="polite"
              className="animate-gallery-rise flex w-full max-w-[560px] items-center gap-3.5 border border-[#161613] bg-[#F6F5F1]/95 px-3.5 py-2.5 backdrop-blur-sm md:w-auto md:max-w-[300px]"
            >
              <div className="flex h-[70px] w-[58px] shrink-0 items-center justify-center border border-[#D6D3CB] bg-[#EEEDE8] p-1">
                <CoatOfArmsSvg
                  config={{
                    ...livePreview.config,
                    ornaments: "none",
                    showMotto: false,
                  }}
                  renderMode="color"
                  className="h-full w-auto"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-[6px] w-[6px] shrink-0 rotate-45 bg-[#B5362B]"
                  />
                  <span className="truncate font-serif text-[17px] leading-tight text-[#161613]">
                    {livePreview.title}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-[1.35] text-[#76746E]">
                  {livePreview.meaning}
                  {livePreview.partsLabel ? ` · ${livePreview.partsLabel}` : ""}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Direction 1: 4-Column Hairline-Ruled Stats Bar */}
      <div className="mx-auto max-w-[1440px] px-5 pt-7 sm:px-7 sm:pt-9">
        <div
          aria-label={isEn ? "Platform highlights" : "Kenmerken van het atelier"}
          className="grid grid-cols-2 border-b border-t border-[#D6D3CB] lg:grid-cols-4"
        >
          {stats.map((stat, idx) => (
            <div
              key={stat.value}
              className={`flex min-h-[78px] flex-col justify-between p-4 sm:p-5 ${
                idx % 2 === 1 ? "border-l border-[#D6D3CB]" : ""
              } ${idx >= 2 ? "border-t border-[#D6D3CB] lg:border-l lg:border-t-0" : ""} ${
                idx === 0 ? "border-l border-[#D6D3CB]" : ""
              } ${
                idx === 1 ? "border-r border-[#D6D3CB] lg:border-r-0" : ""
              } ${idx === 3 ? "border-r border-[#D6D3CB]" : ""}`}
            >
              <span className="font-sans text-[13px] leading-5 text-[#161613]">
                {stat.value}
              </span>
              <span className="mt-2 font-sans text-[10px] uppercase leading-[14px] tracking-[0.06em] text-[#76746E]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Direction 1: 6-Column Hairline-Ruled Live Crest Strip */}
        <div
          aria-label={
            isEn ? "Curated family coats of arms" : "Voorbeelden van familiewapens"
          }
          className="mt-6 grid grid-cols-3 border-b border-t border-[#D6D3CB] sm:mt-8 sm:grid-cols-6"
        >
          {LIVE_STRIP_CRESTS.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectCrest(preset)}
              aria-label={
                isEn
                  ? `Inspect ${preset.familyName} armorial dossier`
                  : `Bekijk wapendossier ${preset.familyName}`
              }
              className={`group flex h-[112px] cursor-pointer flex-col items-center justify-center gap-1.5 border-l border-[#D6D3CB] bg-[#F6F5F1] px-2 transition-colors hover:bg-[#EEEDE8] focus:outline-none focus-visible:bg-[#EEEDE8] sm:h-[124px] ${
                idx >= 3 ? "border-t border-[#D6D3CB] sm:border-t-0" : ""
              } ${
                idx === 2 ? "border-r border-[#D6D3CB] sm:border-r-0" : ""
              } ${idx === 5 ? "border-r border-[#D6D3CB]" : ""}`}
            >
              <div className="h-[62px] w-[52px] transition-transform duration-200 group-hover:scale-105 sm:h-[68px] sm:w-[56px]">
                <CoatOfArmsSvg
                  config={{
                    ...preset.config,
                    ornaments: "none",
                    showMotto: false,
                  }}
                  renderMode="color"
                  className="h-full w-full"
                />
              </div>
              <span className="font-sans text-[10px] uppercase tracking-[0.06em] text-[#76746E] transition-colors group-hover:text-[#161613]">
                {preset.familyName}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
