"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { EXAMPLE_CRESTS } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type { ExampleCrest } from "@/types/heraldry";

const EXAMPLE_EN_COPY: Record<
  string,
  { regionLabel: string; motto: string }
> = {
  eggermont: {
    regionLabel: "Leuven & Flemish Brabant",
    motto: "By lifting others, we rise",
  },
  vermeulen: {
    regionLabel: "Flemish & Brabant Milllands",
    motto: "What is built with care endures",
  },
  "van-dijk": {
    regionLabel: "Riverlands & Scheldt Polders",
    motto: "We build bridges across generations",
  },
  "de-vries": {
    regionLabel: "Friesland & North Sea Coast",
    motto: "Steadfast through every current",
  },
};

export function ExampleGallerySection() {
  const router = useRouter();
  const { locale } = useLocale();
  const isEn = locale === "en";
  const loadExamplePreset = useDesignStore((s) => s.loadExamplePreset);
  const [craftPlateError, setCraftPlateError] = useState(false);

  function handleInspectExample(example: ExampleCrest) {
    loadExamplePreset(example.config, example.surveyAnswers);
    router.push("/result");
  }

  return (
    <section id="voorbeelden" className="bg-[#F6F5F1] text-[#161613]">
      {/* Centered Monumental Dossier Showcase */}
      <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-20 sm:px-7 sm:pb-24 sm:pt-28">
        <div className="mx-auto max-w-[640px] text-center">
          <h2 className="font-serif text-4xl font-normal leading-[1.0] tracking-[-0.045em] text-[#161613] sm:text-[56px] lg:text-[64px]">
            {isEn ? "Your family dossier" : "Uw familiedossier"}
          </h2>
          <p className="mx-auto mt-6 max-w-[460px] text-[15px] leading-[1.45] text-[#76746E]">
            {isEn
              ? "Every journey culminates in a carefully crafted family dossier — inspect four complete armorial records from our archive."
              : "Elk traject mondt uit in een zorgvuldig opgebouwd familiedossier — verken vier uitgewerkte wapendossiers uit ons archief."}
          </p>
        </div>

        {/* 4 Curated Example Dossiers in Sharp 1px Hairline Gallery Frames */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE_CRESTS.map((example) => {
            const enCopy = EXAMPLE_EN_COPY[example.id];
            const regionLabel =
              isEn && enCopy ? enCopy.regionLabel : example.regionLabel;
            const motto = isEn && enCopy ? enCopy.motto : example.config.motto;

            return (
              <article
                key={example.id}
                className="group flex flex-col justify-between border border-[#D6D3CB] bg-[#F6F5F1] transition-colors hover:border-[#161613]"
              >
                <div>
                  <div className="flex aspect-[4/5] items-center justify-center bg-[#EEEDE8] p-7">
                    <div className="w-full max-w-[170px] transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                      <CoatOfArmsSvg
                        config={example.config}
                        renderMode="color"
                        className="h-auto w-full"
                      />
                    </div>
                  </div>

                  {/* Direction 2 Hairline Rule + Minimal Caption */}
                  <div className="h-px w-full bg-[#777777] transition-colors duration-200 group-hover:bg-[#161613]" />

                  <div className="px-5 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-[22px] font-normal leading-tight tracking-[-0.02em] text-[#161613]">
                        {example.familyName}
                      </h3>
                      {example.config.foundedYear && (
                        <span className="font-sans text-[11px] tracking-[0.04em] text-[#76746E]">
                          {example.config.foundedYear}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.05em] text-[#76746E]">
                      {regionLabel}
                    </p>
                    <p className="mt-3 font-serif text-[14px] italic leading-[1.45] text-[#4A4945]">
                      &ldquo;{motto}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#D6D3CB] px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleInspectExample(example)}
                    className="link-underline inline-flex cursor-pointer items-center gap-1.5 font-sans text-[12px] tracking-[0.02em] text-[#161613]"
                  >
                    <span>{isEn ? "Explore dossier" : "Bekijk dossier"}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Direction 2: Full-Bleed Architectural Craft Plate */}
      <div className="w-full py-4 sm:py-6">
        <div className="relative h-[420px] w-full overflow-hidden bg-[#EEEDE8] sm:h-[540px]">
          {!craftPlateError && (
            <Image
              src="/images/editorial-workshop.png"
              alt={
                isEn
                  ? "Full-bleed architectural study of the Armorial craft workshop"
                  : "Architecturaal overzicht van het Armorial atelier"
              }
              fill
              unoptimized
              onError={() => setCraftPlateError(true)}
              className="object-cover object-center"
            />
          )}
        </div>
      </div>
    </section>
  );
}
