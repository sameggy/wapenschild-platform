"use client";

import { useRouter } from "next/navigation";
import { Compass, FileText } from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { EXAMPLE_CRESTS, generateShortBlazon } from "@/lib/heraldry";
import { useDesignStore } from "@/store/designStore";
import type { ExampleCrest } from "@/types/heraldry";

export function ExampleGallerySection() {
  const router = useRouter();
  const loadExamplePreset = useDesignStore((s) => s.loadExamplePreset);

  const handleOpenInStudio = (example: ExampleCrest) => {
    loadExamplePreset(example.config);
    router.push("/configurator");
  };

  const handleViewWapenbrief = (example: ExampleCrest) => {
    loadExamplePreset(example.config);
    router.push("/result");
  };

  return (
    <section
      id="voorbeelden"
      className="scroll-mt-20 border-b border-hairline bg-ivory py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ornamental-divider mx-auto max-w-xs">
            <span className="font-engraved text-[10.5px] font-semibold tracking-[0.18em] text-gold">
              Voorbeeldgalerij
            </span>
          </div>
          <h2 className="font-heraldic mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            Zes Vlaams-Nederlandse familiewapens uit het wapenboek
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Elk voorbeeld is live opgebouwd met onze vector-heraldiek en voldoet
            volledig aan de kleurenregel. Open een ontwerp als startpunt in de
            Studio of bekijk de bijbehorende Wapenbrief.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMPLE_CRESTS.map((example) => {
            const shortBlazon = generateShortBlazon(example.config);
            return (
              <article
                key={example.id}
                className="archival-card group flex flex-col overflow-hidden rounded-xl transition-shadow hover:shadow-md"
              >
                {/* Live Vector Shield Showcase */}
                <div className="relative flex flex-col items-center border-b border-hairline bg-parchment/85 px-6 pb-5 pt-6">
                  <span className="font-engraved text-[9.5px] font-medium tracking-[0.15em] text-ink-muted">
                    {example.regionLabel}
                  </span>
                  <CoatOfArmsSvg
                    config={example.config}
                    blazonText={example.blazon}
                    className="mt-2 h-52 w-auto max-w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-heraldic text-2xl font-semibold text-ink">
                      {example.familyName}
                    </h3>
                    {example.config.foundedYear && (
                      <span className="font-engraved text-[10px] text-gold">
                        Est. {example.config.foundedYear}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs font-medium text-burgundy">
                    {example.tagline}
                  </p>

                  <p className="blazon-quote mt-3 text-sm leading-snug text-ink-muted">
                    “{shortBlazon}”
                  </p>

                  <p className="mt-3 flex-1 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
                    {example.story}
                  </p>

                  {/* Actions */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-hairline/80 pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenInStudio(example)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-hairline bg-parchment px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-gold/70 hover:bg-linen"
                    >
                      <Compass
                        className="h-3.5 w-3.5 text-gold"
                        aria-hidden="true"
                      />
                      <span>Open in Studio</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleViewWapenbrief(example)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-burgundy/85 bg-burgundy px-3 py-2 text-xs font-medium text-parchment transition-colors hover:bg-burgundy-hover"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bekijk Wapenbrief</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
