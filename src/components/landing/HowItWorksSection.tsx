"use client";

import { Check } from "lucide-react";
import { useLocale } from "@/lib/i18n";

const TINCTURE_SWATCHES = [
  { hex: "#264B96", labelEn: "Azure", labelNl: "Azuur" },
  { hex: "#EAECEF", labelEn: "Argent", labelNl: "Zilver", border: true },
  { hex: "#D4A72C", labelEn: "Or", labelNl: "Goud" },
  { hex: "#A6262C", labelEn: "Gules", labelNl: "Keel" },
  { hex: "#1F6341", labelEn: "Vert", labelNl: "Sinopel" },
  { hex: "#1C1E21", labelEn: "Sable", labelNl: "Sabel" },
];

export function HowItWorksSection() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  return (
    <section
      id="hoe-het-werkt"
      className="border-t border-zinc-200/75 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">
            {isEn
              ? "Classical heraldry, engineered as a modern studio."
              : "Klassieke heraldiek, gebouwd als moderne studio."}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
            {isEn
              ? "Every composition follows European heraldic grammar—from etymology to finished heirloom."
              : "Elk ontwerp volgt de Europese wapenleer — van naamherkomst tot tastbaar erfstuk."}
          </p>
        </div>

        {/* Asymmetric 4-Card Modern SaaS Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Card 1: Etymology & Story (7 cols) */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-zinc-200/70 bg-[#F6F7F9] p-6 sm:p-8 md:col-span-7">
            <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                <span className="font-mono text-[11px] text-zinc-400">
                  {isEn ? "Canting analysis" : "Naamanalyse"}
                </span>
                <span className="font-medium text-[#264B96]">
                  {isEn ? "Direct match" : "Sprekend wapen"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-zinc-950 px-2.5 py-1 text-xs font-medium text-white">
                  Eggermont
                </span>
                <span className="text-xs text-zinc-400">&rarr;</span>
                <span className="rounded-md border border-zinc-200 bg-[#F6F7F9] px-2.5 py-1 text-xs font-medium text-zinc-800">
                  Aigre · {isEn ? "Sharp / Oak" : "Scherp / Eik"}
                </span>
                <span className="text-xs text-zinc-400">+</span>
                <span className="rounded-md border border-zinc-200 bg-[#F6F7F9] px-2.5 py-1 text-xs font-medium text-zinc-800">
                  Mont · {isEn ? "Triple Mount" : "Drieberg"}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-base font-semibold tracking-[-0.02em] text-zinc-950">
                {isEn ? "Etymology & Story" : "Etymologie & Verhaal"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {isEn
                  ? "Translates your surname, origins, and family values into canting symbols."
                  : "Vertaalt familienaam, herkomst en kernwaarden naar sprekende symboliek."}
              </p>
            </div>
          </div>

          {/* Card 2: Rule-of-Tincture Studio (5 cols) */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-zinc-200/70 bg-[#F6F7F9] p-6 sm:p-8 md:col-span-5">
            <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-900">
                  {isEn ? "Rule of Tincture" : "Kleurregel"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {isEn ? "Verified" : "Geverifieerd"}
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-2">
                {TINCTURE_SWATCHES.map((swatch) => {
                  const swatchLabel = isEn ? swatch.labelEn : swatch.labelNl;
                  return (
                    <span
                      key={swatch.labelEn}
                      title={swatchLabel}
                      className={`h-7 w-7 rounded-full ${
                        swatch.border ? "border border-zinc-300" : ""
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-base font-semibold tracking-[-0.02em] text-zinc-950">
                {isEn ? "Rule-of-Tincture Studio" : "Heraldische Studio"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {isEn
                  ? "Refine shields, divisions, charges, and contrast live in vector precision."
                  : "Verfijn schildvorm, delingen, figuren en contrast live in vectorprecisie."}
              </p>
            </div>
          </div>

          {/* Card 3: Official Blazon & Dossier (5 cols) */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-zinc-200/70 bg-[#F6F7F9] p-6 sm:p-8 md:col-span-5">
            <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <p className="border-l-2 border-[#264B96] pl-3 font-serif text-sm italic leading-relaxed text-zinc-800">
                {isEn
                  ? "“Azure, a triple mount Argent; in chief two peonies Argent flanking an eight-pointed star Or.”"
                  : "“In azuur een drieberg van zilver; in het schildhoofd twee pioenen van zilver rond een ster van goud.”"}
              </p>
            </div>

            <div className="mt-8">
              <h3 className="text-base font-semibold tracking-[-0.02em] text-zinc-950">
                {isEn ? "Illustrated Dossier & Blazon" : "Wapendossier & Blazoen"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {isEn
                  ? "A 7-section archival dossier with formal blazon, motto philosophy, and print PDF."
                  : "Een volledig 7-delig archiefdossier met officiële blazoenering en drukklaar PDF."}
              </p>
            </div>
          </div>

          {/* Card 4: Heirloom Objects (7 cols) */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-zinc-200/70 bg-[#F6F7F9] p-6 sm:p-8 md:col-span-7">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(isEn
                ? [
                    { name: "Signet Ring", meta: "18k Gold / Silver" },
                    { name: "Archival Print", meta: "Cotton Rag A3" },
                    { name: "Brass Wax Seal", meta: "Hand-engraved" },
                    { name: "Silk Scarf", meta: "Como Twill" },
                  ]
                : [
                    { name: "Zegelring", meta: "18k Goud / Zilver" },
                    { name: "Wapenbrief", meta: "Katoenpapier A3" },
                    { name: "Lakstempel", meta: "Gegraveerd messing" },
                    { name: "Zijden Sjaal", meta: "Fijne twill" },
                  ]
              ).map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-zinc-200/80 bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <p className="text-xs font-medium text-zinc-950">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {item.meta}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <h3 className="text-base font-semibold tracking-[-0.02em] text-zinc-950">
                {isEn ? "Heirloom Objects" : "Atelier Erfstukken"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {isEn
                  ? "Commission your finished coat of arms on engraved rings, archival prints, and brass seals."
                  : "Laat uw voltooide wapen uitvoeren op zegelringen, museumdrukwerk en lakstempels."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
