"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { EXAMPLE_CRESTS } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";

const TINCTURE_PLATE = [
  { hex: "#264B96", en: "Azure", nl: "Azuur", typeEn: "Colour", typeNl: "Kleur" },
  { hex: "#EAECEF", en: "Argent", nl: "Zilver", typeEn: "Metal", typeNl: "Metaal", bordered: true },
  { hex: "#D4A72C", en: "Or", nl: "Goud", typeEn: "Metal", typeNl: "Metaal" },
  { hex: "#A6262C", en: "Gules", nl: "Keel", typeEn: "Colour", typeNl: "Kleur" },
  { hex: "#1F6341", en: "Vert", nl: "Sinopel", typeEn: "Colour", typeNl: "Kleur" },
  { hex: "#1C1E21", en: "Sable", nl: "Sabel", typeEn: "Colour", typeNl: "Kleur" },
] as const;

const TRIO_EXAMPLES = EXAMPLE_CRESTS.slice(0, 3);

export function HowItWorksSection() {
  const { locale } = useLocale();
  const isEn = locale === "en";
  const [workshopImgError, setWorkshopImgError] = useState(false);

  return (
    <section id="hoe-het-werkt" className="bg-[#F6F5F1] text-[#161613]">
      {/* Direction 2: Spacious Asymmetric Editorial Statement */}
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-24 sm:px-7 sm:pb-28 sm:pt-32">
        <p className="max-w-[520px] font-serif text-[25px] font-normal leading-[1.24] tracking-[-0.03em] text-[#161613] sm:text-[28px]">
          {isEn
            ? "Armorial is an international platform dedicated to the art of heraldry. Through a guided interview, we help you design an authentic, historically grounded coat of arms — and turn it into beautiful, made-to-order artefacts for you and your family."
            : "Armorial is een hedendaags platform gewijd aan de kunst van de heraldiek. Via een begeleid interview ontwerpen wij een authentiek, historisch gefundeerd familiewapen — en brengen het tot leven in tijdloze erfstukken op maat."}
        </p>

        <ol className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-[14px] leading-5 text-[#161613]">
          <li>{isEn ? "Interview" : "Interview"}</li>
          <li aria-hidden="true" className="text-[#76746E]">
            &middot;
          </li>
          <li>{isEn ? "Design" : "Ontwerp"}</li>
          <li aria-hidden="true" className="text-[#76746E]">
            &middot;
          </li>
          <li>{isEn ? "Artefacts" : "Erfstukken"}</li>
        </ol>

        <div className="mt-9">
          <Link href="/wizard" className="btn-ink">
            <span>{isEn ? "Start your interview" : "Start uw interview"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-20 font-sans text-[12px] leading-4 tracking-[0.04em] text-[#76746E] sm:mt-24">
          1 / 3
        </div>
      </div>

      {/* Direction 1: ◆ HOW IT WORKS Hairline Section Band */}
      <div className="section-band">
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-2.5 px-5 sm:px-7">
          <span className="band-diamond" aria-hidden="true" />
          <h2 className="band-title">
            {isEn ? "HOW IT WORKS" : "HOE HET WERKT"}
          </h2>
        </div>
      </div>

      {/* Direction 1: 3 Crisp Hairline-Divided 2-Column Process Rows */}
      <div className="mx-auto max-w-[1440px] divide-y divide-[#D6D3CB] border-b border-[#D6D3CB]">
        {/* Row 1: Step 1 — Share Your Story + Live 3-Shield Heraldic Trio */}
        <article className="grid grid-cols-1 gap-8 px-5 py-10 sm:px-7 sm:py-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-4 lg:pl-6">
            <span className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
              {isEn ? "01 / Interview" : "01 / Interview"}
            </span>
            <h3 className="mt-2 font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#161613] sm:text-[42px]">
              {isEn ? "Step 1: Share Your Story" : "Stap 1: Deel uw verhaal"}
            </h3>
            <p className="mt-4 max-w-sm text-[13px] leading-[1.6] text-[#4A4945]">
              {isEn
                ? "Begin with your surname, geographic origins, family values, and personal motto. Our canting-arms engine translates etymology and heritage into authentic heraldic symbols."
                : "Start met uw familienaam, herkomst, kernwaarden en wapenspreuk. Onze etymologie-analyse vertaalt naam en geschiedenis naar sprekende heraldische symboliek."}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-3 border border-[#D6D3CB] bg-[#EEEDE8]">
              {TRIO_EXAMPLES.map((example, idx) => (
                <div
                  key={example.id}
                  className={`flex flex-col items-center justify-between px-3 py-8 sm:px-6 sm:py-10 ${
                    idx > 0 ? "border-l border-[#D6D3CB]" : ""
                  }`}
                >
                  <div className="w-full max-w-[116px] sm:max-w-[138px]">
                    <CoatOfArmsSvg
                      config={{
                        ...example.config,
                        ornaments: "none",
                        showMotto: false,
                      }}
                      renderMode="color"
                      className="h-auto w-full"
                    />
                  </div>
                  <div className="mt-5 text-center">
                    <p className="font-serif text-[16px] text-[#161613]">
                      {example.familyName}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.06em] text-[#76746E]">
                      {idx === 0
                        ? isEn
                          ? "Aigremont · Mount"
                          : "Aigremont · Drieberg"
                        : idx === 1
                          ? isEn
                            ? "Meulen · Windmill"
                            : "Meulen · Windmolen"
                          : isEn
                            ? "Dijk · Bridge"
                            : "Dijk · Boogbrug"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Row 2: Step 2 — Refine in the Studio + Typographic Blazon & Tincture Plate */}
        <article className="grid grid-cols-1 gap-8 px-5 py-10 sm:px-7 sm:py-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-4 lg:pl-6">
            <span className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
              {isEn ? "02 / Studio" : "02 / Studio"}
            </span>
            <h3 className="mt-2 font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#161613] sm:text-[42px]">
              {isEn ? "Step 2: Refine in the Studio" : "Stap 2: Verfijn in de studio"}
            </h3>
            <p className="mt-4 max-w-sm text-[13px] leading-[1.6] text-[#4A4945]">
              {isEn
                ? "Adjust shield geometry, divisions, ordinaries, and charges live in vector precision. Every combination is continuously verified against the classical Rule of Tincture."
                : "Verfijn schildvorm, delingen, herautstukken en wapenfiguren live in vectorprecisie. Elke combinatie wordt direct getoetst aan de klassieke kleurregel."}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="border border-[#D6D3CB] bg-[#EEEDE8] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6D3CB] pb-4">
                <span className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
                  {isEn ? "Official Blazon & Tincture System" : "Officiële Blazoenering & Kleursysteem"}
                </span>
                <span className="inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.06em] text-[#161613]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                  />
                  {isEn ? "Rule of Tincture · Verified" : "Kleurregel · Geverifieerd"}
                </span>
              </div>

              <blockquote className="mt-6 border-l border-[#161613] pl-5 font-serif text-[19px] italic leading-[1.45] text-[#161613] sm:text-[22px]">
                {isEn
                  ? "“Azure, a triple mount Argent; in chief two peonies Argent seeded Or flanking an eight-pointed star Or.”"
                  : "“In azuur een drieberg van zilver; in het schildhoofd twee pioenen van zilver, geknopt van goud, rond een achtpuntige ster van goud.”"}
              </blockquote>

              <div className="mt-7 grid grid-cols-3 border-t border-l border-[#D6D3CB] sm:grid-cols-6">
                {TINCTURE_PLATE.map((swatch) => (
                  <div
                    key={swatch.en}
                    className="border-b border-r border-[#D6D3CB] bg-[#F6F5F1] p-3"
                  >
                    <div
                      className={`h-6 w-full ${
                        "bordered" in swatch && swatch.bordered
                          ? "border border-[#D6D3CB]"
                          : ""
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <p className="mt-2 font-sans text-[11px] text-[#161613]">
                      {isEn ? swatch.en : swatch.nl}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.05em] text-[#76746E]">
                      {isEn ? swatch.typeEn : swatch.typeNl}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Row 3: Step 3 — Preserve & Order + Editorial Workshop Plate */}
        <article className="grid grid-cols-1 gap-8 px-5 py-10 sm:px-7 sm:py-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-4 lg:pl-6">
            <span className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
              {isEn ? "03 / Artefacts" : "03 / Erfstukken"}
            </span>
            <h3 className="mt-2 font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#161613] sm:text-[42px]">
              {isEn ? "Step 3: Preserve & Order" : "Stap 3: Bewaar & bestel"}
            </h3>
            <p className="mt-4 max-w-sm text-[13px] leading-[1.6] text-[#4A4945]">
              {isEn
                ? "Download your 7-section Armorial Dossier with illustrated artwork and formal blazon, then commission framed cotton-rag prints, letterpress stationery, and embroidered heirlooms."
                : "Bewaar uw 7-delig wapendossier met geïllustreerd wapen en officiële blazoenering, en bestel ingelijste wapenprints, brievenpapier en geborduurde erfstukken."}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="relative h-[280px] w-full overflow-hidden border border-[#D6D3CB] bg-[#EEEDE8] sm:h-[340px]">
              {!workshopImgError && (
                <Image
                  src="/images/editorial-workshop.png"
                  alt={
                    isEn
                      ? "Heraldic atelier workbench showing craft tools, embroidery, and archival printmaking"
                      : "Heraldische werkbank met ambachtsgereedschap, borduurwerk en drukwerk"
                  }
                  fill
                  unoptimized
                  onError={() => setWorkshopImgError(true)}
                  className="object-cover object-center"
                />
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
