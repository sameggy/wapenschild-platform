"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import {
  DEFAULT_SURVEY_ANSWERS,
  EXAMPLE_CRESTS,
  synthesizeFromSurvey,
} from "@/lib/heraldry";
import { useDesignStore } from "@/store/designStore";

const FLAGSHIP_EXAMPLE = EXAMPLE_CRESTS[0];

export function HeroSection() {
  const router = useRouter();
  const currentFamilyName = useDesignStore((s) => s.surveyAnswers.familyName);
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  const [surnameInput, setSurnameInput] = useState("");
  const trimmedName = surnameInput.trim();

  const livePreview = useMemo(() => {
    if (trimmedName.length < 2) {
      return {
        config: FLAGSHIP_EXAMPLE.config,
        caption: `Familie ${FLAGSHIP_EXAMPLE.familyName} — Steile Berg (Aigremont)`,
        isLive: false,
      };
    }

    const synthesis = synthesizeFromSurvey({
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: trimmedName,
    });

    const partsLabel =
      synthesis.etymology.parts.length > 0
        ? ` · ${synthesis.etymology.parts.map((p) => p.morpheme).join(" + ")}`
        : "";

    return {
      config: synthesis.primary,
      caption: `${synthesis.etymology.surname} — ${synthesis.etymology.literalMeaning}${partsLabel}`,
      isLive: true,
    };
  }, [trimmedName]);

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

  return (
    <section className="bg-white py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Editorial Copy & Surname Entry */}
          <div className="min-w-0 lg:col-span-6">
            <span className="editorial-eyebrow">
              Vlaams-Nederlandse Heraldiek
            </span>

            <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.12] tracking-[-0.02em] text-[#111827] sm:text-5xl lg:text-[3.25rem]">
              Een familiewapen, opgebouwd uit uw eigen verhaal.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg">
              Geen willekeurige sjablonen, maar een heraldisch zuiver ontwerp
              geworteld in de herkomst van uw familienaam, uw streek en uw
              kernwaarden. Beantwoord vier gerichte vragen en ontvang een
              volledig wapendossier met drukklare wapenbrief.
            </p>

            <form
              onSubmit={handleStart}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-stretch"
            >
              <label htmlFor="hero-surname-input" className="sr-only">
                Familienaam
              </label>
              <input
                id="hero-surname-input"
                type="text"
                value={surnameInput}
                onChange={(e) => setSurnameInput(e.target.value)}
                placeholder="Uw familienaam, bv. Eggermont"
                autoComplete="family-name"
                className="h-12 min-w-0 flex-1 rounded-md border border-[#D1D5DB] bg-white px-4 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#264B96] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
              >
                <span>Start het gesprek</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-4">
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1 text-sm text-[#4B5563] transition-colors hover:text-[#264B96]"
              >
                <span>Of ontwerp vrij in de Studio</span>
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
              {livePreview.isLive ? "Etymologie: " : "Voorbeeld: "}
              <span className="text-[#4B5563]">{livePreview.caption}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
