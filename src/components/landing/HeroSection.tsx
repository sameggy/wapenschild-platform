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
        caption: `${familyPrefix} ${FLAGSHIP_EXAMPLE.familyName} — ${flagshipEtymology.literalMeaning} (Aigremont)`,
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
      caption: `${localizedEtymology.surname} — ${localizedEtymology.literalMeaning}${partsLabel}`,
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
          ? { ...DEFAULT_SURVEY_ANSWERS, familyName: trimmedName }
          : { familyName: trimmedName }
      );
    }
    setSurveyStep(1);
    router.push("/wizard");
  }

  const captionPrefix = livePreview.isLive
    ? locale === "en"
      ? "Etymology: "
      : "Etymologie: "
    : locale === "en"
      ? "Example: "
      : "Voorbeeld: ";

  return (
    <section className="bg-white py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Editorial Copy & Surname Entry */}
          <div className="min-w-0 lg:col-span-6">
            <span className="editorial-eyebrow">{t.landing.heroEyebrow}</span>

            <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.12] tracking-[-0.02em] text-[#111827] sm:text-5xl lg:text-[3.25rem]">
              {t.landing.heroTitle}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg">
              {t.landing.heroSubtitle}
            </p>

            <form
              onSubmit={handleStart}
              className="mt-9 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-stretch"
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
                className="h-12 min-w-0 flex-1 rounded-md border border-[#D1D5DB] bg-white px-4 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
              >
                <span>{t.landing.startButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-4">
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1 text-sm text-[#4B5563] transition-colors hover:text-[#264B96]"
              >
                <span>{t.landing.studioLink}</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Right: Unframed Museum-Clean Coat of Arms on Pure White */}
          <div className="flex min-w-0 flex-col items-center lg:col-span-6">
            <div className="w-full max-w-[340px] sm:max-w-[390px]">
              <CoatOfArmsSvg
                config={livePreview.config}
                renderMode="color"
                className="h-auto w-full"
              />
            </div>

            <p
              aria-live="polite"
              className="mt-4 max-w-sm text-center text-xs leading-relaxed tracking-[0.02em] text-[#6B7280]"
            >
              {captionPrefix}
              <span className="text-[#4B5563]">{livePreview.caption}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
