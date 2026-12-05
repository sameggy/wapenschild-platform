"use client";

import { useRouter } from "next/navigation";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { EXAMPLE_CRESTS, generateShortBlazon } from "@/lib/heraldry";
import { useDesignStore } from "@/store/designStore";
import type { ExampleCrest } from "@/types/heraldry";

export function ExampleGallerySection() {
  const router = useRouter();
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
        <div className="max-w-2xl">
          <span className="editorial-eyebrow">Uitgewerkte voorbeelden</span>
          <h2 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
            Vier families, vier eigen verhalen
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            Bekijk hoe naamherkomst, traditie en wapenspreuk samenkomen in een
            volledig gedocumenteerd wapendossier.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLE_CRESTS.map((example) => {
            const shortBlazon = generateShortBlazon(example.config);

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
                      {example.regionLabel}
                    </p>

                    <p className="mt-3 font-serif text-sm italic leading-snug text-[#111827]">
                      &ldquo;{example.config.motto}&rdquo;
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
                    <span>Bekijk wapendossier</span>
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
