"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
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

const FLAGSHIP_EXAMPLE = EXAMPLE_CRESTS[0];

export function HeroSection() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const currentFamilyName = useDesignStore((s) => s.surveyAnswers.familyName);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  const [surnameInput, setSurnameInput] = useState("");
  const trimmedName = surnameInput.trim();

  const livePreview = useMemo(() => {
    if (trimmedName.length < 2) {
      const flagshipEtymology = analyzeSurnameEtymology(
        FLAGSHIP_EXAMPLE.familyName,
        locale
      );
      const familyPrefix = locale === "en" ? "Family" : "Familie";
      return {
        config: FLAGSHIP_EXAMPLE.config,
        title: `${familyPrefix} ${FLAGSHIP_EXAMPLE.familyName}`,
        caption: `${flagshipEtymology.literalMeaning} · Aigremont`,
        isLive: false,
      };
    }

    const synthesis = synthesizeFromSurvey({
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: trimmedName,
    });
    const localizedEtymology = analyzeSurnameEtymology(trimmedName, locale);

    const partsLabel =
      localizedEtymology.parts.length > 0
        ? ` · ${localizedEtymology.parts.map((p) => p.morpheme).join(" + ")}`
        : "";

    return {
      config: synthesis.primary,
      title: localizedEtymology.surname,
      caption: `${localizedEtymology.literalMeaning}${partsLabel}`,
      isLive: true,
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

  return (
    <section className="bg-white pb-20 pt-14 sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Modern SaaS Headline & Command Input Bar */}
          <div className="min-w-0 lg:col-span-6">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-zinc-950 sm:text-5xl lg:text-[3.35rem]">
              {locale === "en"
                ? "Bespoke family heraldry, designed with precision."
                : "Een tijdloos familiewapen, op maat ontworpen."}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 sm:text-[17px]">
              {locale === "en"
                ? "From surname etymology to an official blazon, armorial dossier, and heirloom objects."
                : "Van naametymologie tot officiële blazoenering, wapendossier en erfstukken op maat."}
            </p>

            <form
              onSubmit={handleStart}
              className="mt-8 flex min-w-0 flex-col gap-2 rounded-xl border border-zinc-200/90 bg-white p-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all focus-within:border-zinc-400 focus-within:ring-4 focus-within:ring-zinc-950/[0.04] sm:flex-row sm:items-center"
            >
              <label htmlFor="hero-surname-input" className="sr-only">
                {t.landing.surnameLabel}
              </label>
              <input
                id="hero-surname-input"
                type="text"
                value={surnameInput}
                onChange={(e) => setSurnameInput(e.target.value)}
                placeholder={t.landing.surnamePlaceholder}
                autoComplete="family-name"
                className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none sm:text-[15px]"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
              >
                <span>{locale === "en" ? "Start" : "Ontwerp"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-500">
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition-colors hover:text-zinc-950"
              >
                <span>{t.landing.studioLink}</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <span className="text-zinc-300" aria-hidden="true">
                ·
              </span>
              <Link
                href="/#voorbeelden"
                className="transition-colors hover:text-zinc-950"
              >
                {locale === "en" ? "Browse archive" : "Bekijk archief"}
              </Link>
            </div>
          </div>

          {/* Right: Studio-Lit Neutral Pedestal */}
          <div className="min-w-0 lg:col-span-6">
            <div className="flex flex-col items-center rounded-2xl border border-zinc-200/70 bg-[#F6F7F9] px-6 py-10 sm:px-12 sm:py-12">
              <div className="w-full max-w-[300px] transition-transform duration-300 ease-out hover:scale-[1.015] sm:max-w-[350px]">
                <CoatOfArmsSvg
                  config={livePreview.config}
                  renderMode="color"
                  className="h-auto w-full"
                />
              </div>

              <div
                aria-live="polite"
                className="mt-6 flex flex-col items-center text-center"
              >
                <p className="font-serif text-base font-medium text-zinc-950">
                  {livePreview.title}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {livePreview.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
