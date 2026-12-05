"use client";

import { useRouter } from "next/navigation";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { EXAMPLE_CRESTS, generateShortBlazon } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type { ExampleCrest } from "@/types/heraldry";

const EXAMPLE_EN_COPY: Record<
  string,
  { regionLabel: string; motto: string; blazonSummary: string }
> = {
  eggermont: {
    regionLabel: "Leuven & Flemish Brabant",
    motto: "By lifting others, we rise",
    blazonSummary:
      "Azure, a triple mount Argent; in chief two peonies Argent seeded Or flanking an eight-pointed mullet Or.",
  },
  vermeulen: {
    regionLabel: "Flemish & Brabant Milllands",
    motto: "What is built with care endures",
    blazonSummary:
      "Gules, a windmill Or; on a chief Or three garbs of wheat Gules.",
  },
  "van-dijk": {
    regionLabel: "Riverlands & Scheldt Polders",
    motto: "We build bridges across generations",
    blazonSummary:
      "Azure, a fess wavy Argent between two swans Argent in chief and an arched bridge Or in base.",
  },
  "de-vries": {
    regionLabel: "Friesland & North Sea Coast",
    motto: "Steadfast through every current",
    blazonSummary:
      "Azure, a fess wavy Argent accompanied by a three-masted sailing ship Or.",
  },
};

export function ExampleGallerySection() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const loadExamplePreset = useDesignStore((s) => s.loadExamplePreset);

  function handleInspectExample(example: ExampleCrest) {
    loadExamplePreset(example.config, example.surveyAnswers);
    router.push("/result");
  }

  return (
    <section
      id="voorbeelden"
      className="border-t border-[#E5E7EB] bg-[#F8F9FB] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 max-w-2xl">
          <span className="editorial-eyebrow">{t.landing.examplesEyebrow}</span>
          <h2 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
            {t.landing.examplesTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            {t.landing.examplesSubtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE_CRESTS.map((example) => {
            const enCopy = EXAMPLE_EN_COPY[example.id];
            const regionLabel =
              locale === "en" && enCopy
                ? enCopy.regionLabel
                : example.regionLabel;
            const motto =
              locale === "en" && enCopy ? enCopy.motto : example.config.motto;
            const shortBlazon =
              locale === "en" && enCopy
                ? enCopy.blazonSummary
                : generateShortBlazon(example.config);

            return (
              <article
                key={example.id}
                className="editorial-card flex min-w-0 flex-col justify-between p-6 transition-colors hover:border-[#D1D5DB]"
              >
                <div className="min-w-0">
                  <div className="mx-auto w-full max-w-[176px]">
                    <CoatOfArmsSvg
                      config={example.config}
                      renderMode="color"
                      className="h-auto w-full"
                    />
                  </div>

                  <div className="mt-5 border-t border-[#E5E7EB] pt-5">
                    <h3 className="font-serif text-xl font-medium text-[#111827]">
                      {example.familyName}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      {regionLabel}
                    </p>

                    <p className="mt-3 font-serif text-sm italic leading-snug text-[#111827]">
                      &ldquo;{motto}&rdquo;
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">
                      {shortBlazon}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#E5E7EB] pt-4">
                  <button
                    type="button"
                    onClick={() => handleInspectExample(example)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#264B96] transition-colors hover:text-[#1D3B78] focus:outline-none focus-visible:underline"
                  >
                    <span>{t.landing.inspectExampleCta}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
