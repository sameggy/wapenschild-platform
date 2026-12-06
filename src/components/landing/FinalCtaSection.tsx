"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";

export function FinalCtaSection() {
  const router = useRouter();
  const { locale } = useLocale();
  const isEn = locale === "en";
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);
  const [stationeryImgError, setStationeryImgError] = useState(false);

  function handleStartWizard() {
    setSurveyStep(1);
    router.push("/wizard");
  }

  return (
    <section className="border-t border-[#D6D3CB] bg-[#F6F5F1] text-[#161613]">
      {/* Direction 2: Monumental Centered Heritage Statement */}
      <div className="mx-auto max-w-[1440px] px-5 py-20 text-center sm:px-7 sm:py-28">
        <h2 className="mx-auto max-w-[780px] font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.04em] text-[#161613] sm:text-[42px] lg:text-[44px]">
          {isEn
            ? "Heraldic traditions span over a thousand years, connecting generations through symbols of identity and legacy."
            : "Heraldische tradities overspannen meer dan duizend jaar en verbinden generaties door symbolen van identiteit en erfgoed."}
        </h2>

        <p className="mx-auto mt-6 max-w-[440px] font-sans text-[15px] leading-[1.45] text-[#76746E]">
          {isEn
            ? "Armorial bridges this timeless craft with the digital studio — preserving lineage, honouring story, and creating heirlooms for the families of today."
            : "Armorial verbindt dit tijdloze ambacht met de moderne studio — om herkomst te bewaren en blijvende erfstukken te scheppen voor de families van vandaag."}
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleStartWizard}
            className="btn-ink"
          >
            <span>{isEn ? "Start your interview" : "Start uw interview"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-Bleed Closing Studio Stationery Plate */}
      <div className="w-full pb-6">
        <div className="relative h-[420px] w-full overflow-hidden bg-[#EEEDE8] sm:h-[560px]">
          {!stationeryImgError && (
            <Image
              src="/images/studio-stationery.png"
              alt={
                isEn
                  ? "Bespoke heraldic letterpress stationery and archival crest folders on pale stone"
                  : "Op maat gedrukt heraldisch briefpapier en wapendossiers op lichte natuursteen"
              }
              fill
              unoptimized
              onError={() => setStationeryImgError(true)}
              className="object-cover object-center"
            />
          )}
        </div>
      </div>
    </section>
  );
}
