"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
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
  const { locale, t } = useLocale();
  const loadExamplePreset = useDesignStore((s) => s.loadExamplePreset);

  function handleInspectExample(example: ExampleCrest) {
    loadExamplePreset(example.config, example.surveyAnswers);
    router.push("/result");
  }

  return (
    <section
      id="voorbeelden"
      className="border-t border-zinc-200/75 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">
            {t.landing.examplesTitle}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
            {locale === "en"
              ? "Explore four complete family coats of arms and inspect their full armorial dossiers."
              : "Verken vier uitgewerkte familiewapens en open het bijhorende wapendossier."}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE_CRESTS.map((example) => {
            const enCopy = EXAMPLE_EN_COPY[example.id];
            const regionLabel =
              locale === "en" && enCopy
                ? enCopy.regionLabel
                : example.regionLabel;
            const motto =
              locale === "en" && enCopy ? enCopy.motto : example.config.motto;

            return (
              <article
                key={example.id}
                className="group flex min-w-0 flex-col justify-between rounded-2xl border border-zinc-200/75 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-center rounded-xl bg-[#F6F7F9] px-5 py-7">
                    <div className="w-full max-w-[152px]">
                      <CoatOfArmsSvg
                        config={example.config}
                        renderMode="color"
                        className="h-auto w-full"
                      />
                    </div>
                  </div>

                  <div className="px-1 pt-4">
                    <h3 className="font-serif text-lg font-medium text-zinc-950">
                      {example.familyName}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {regionLabel}
                    </p>
                    <p className="mt-2.5 font-serif text-sm italic leading-snug text-zinc-600">
                      &ldquo;{motto}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-zinc-100 px-1 pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleInspectExample(example)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-950 transition-colors hover:text-[#264B96] focus:outline-none focus-visible:underline"
                  >
                    <span>{t.landing.inspectExampleCta}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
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
