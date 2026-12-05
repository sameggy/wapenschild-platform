'use client';

import React, { useMemo } from 'react';
import { CoatOfArmsSvg, SymbolMedallion } from '@/components/heraldry';
import { generateDossier, getTincture } from '@/lib/heraldry';
import type {
  CoatOfArmsConfig,
  RenderMode,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';

export interface WapendossierViewProps {
  config: CoatOfArmsConfig;
  surveyAnswers?: Partial<SurveyAnswers>;
  renderMode: RenderMode;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

function getTinctureCardStyle(tincture: TinctureId): {
  bg: string;
  text: string;
  muted: string;
  badgeBg: string;
  bullet: string;
  border: string;
} {
  switch (tincture) {
    case 'zilver':
      return {
        bg: '#EAECEF',
        text: '#111827',
        muted: '#4B5563',
        badgeBg: 'rgba(17, 24, 39, 0.08)',
        bullet: '#264B96',
        border: '#D1D5DB',
      };
    case 'goud':
      return {
        bg: '#D4A72C',
        text: '#111827',
        muted: '#2C2208',
        badgeBg: 'rgba(17, 24, 39, 0.11)',
        bullet: '#111827',
        border: '#B68A1B',
      };
    default: {
      const info = getTincture(tincture);
      return {
        bg: info.hex,
        text: '#FFFFFF',
        muted: 'rgba(255, 255, 255, 0.84)',
        badgeBg: 'rgba(255, 255, 255, 0.15)',
        bullet: 'rgba(255, 255, 255, 0.9)',
        border: info.strokeHex,
      };
    }
  }
}

export function WapendossierView({
  config,
  surveyAnswers,
  renderMode,
  svgRef,
}: WapendossierViewProps) {
  const dossier = useMemo(
    () => generateDossier(config, surveyAnswers),
    [config, surveyAnswers]
  );

  // Clean shield-only config for Section 4 (SYMBOLIEK)
  const shieldOnlyConfig = useMemo<CoatOfArmsConfig>(
    () => ({
      ...config,
      ornaments: 'none',
      showMotto: false,
    }),
    [config]
  );

  const ribbonMotto = dossier.mottoPhilosophy.displayOnRibbon?.trim() ?? '';
  const dutchMotto = dossier.mottoPhilosophy.dutch?.trim() ?? '';
  const latinMotto = dossier.mottoPhilosophy.latin?.trim() ?? '';

  const hasDistinctDutchBelowRibbon =
    ribbonMotto.length > 0 &&
    dutchMotto.length > 0 &&
    ribbonMotto.toLowerCase() !== dutchMotto.toLowerCase();

  const hasDistinctLatinNote =
    ribbonMotto.length > 0 &&
    latinMotto.length > 0 &&
    ribbonMotto.toLowerCase() !== latinMotto.toLowerCase();

  const metaBits = [
    dossier.originPlace,
    dossier.foundedYear ? `sinds ${dossier.foundedYear}` : undefined,
  ].filter(Boolean);

  return (
    <article
      aria-label={`Wapendossier Familiewapen ${dossier.familyName}`}
      className="wapendossier-sheet mx-auto max-w-5xl rounded-md border border-[#E5E7EB] bg-white px-6 py-10 sm:px-12 sm:py-14 print:max-w-none print:border-0 print:px-0 print:py-0"
    >
      {/* ================================================================
          1. OPENING SPREAD (Slide 1)
         ================================================================ */}
      <section className="wapendossier-section pb-12 sm:pb-16 print:pb-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4 text-[11px] text-[#6B7280] print:mb-6">
          <span className="font-medium uppercase tracking-[0.12em] text-[#264B96]">
            Wapenatelier · Wapendossier
          </span>
          <span className="font-mono tracking-wider">
            {dossier.referenceId}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
          {/* Left: Export-wired full Coat of Arms */}
          <div className="flex min-w-0 items-center justify-center md:col-span-6">
            <CoatOfArmsSvg
              ref={svgRef}
              config={config}
              renderMode={renderMode}
              blazonText={dossier.blazon}
              className="h-auto max-h-[430px] w-full max-w-[360px] print:max-h-[100mm]"
            />
          </div>

          {/* Right: Calm Cobalt Serif Title + Motto */}
          <div className="min-w-0 space-y-5 md:col-span-6">
            <div className="space-y-2.5">
              <span className="editorial-eyebrow">Persoonlijk Wapendossier</span>
              <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#264B96] sm:text-5xl print:text-4xl">
                Familiewapen {dossier.familyName}
              </h1>
              {metaBits.length > 0 && (
                <p className="text-sm text-[#6B7280]">
                  {metaBits.join(' · ')}
                </p>
              )}
            </div>

            <div className="h-0.5 w-12 bg-[#264B96]" aria-hidden="true" />

            {config.showMotto && ribbonMotto && (
              <div className="space-y-1.5">
                <p className="font-serif text-xl italic leading-snug text-[#111827] sm:text-2xl">
                  &ldquo;{ribbonMotto}&rdquo;
                </p>
                {hasDistinctDutchBelowRibbon && (
                  <p className="text-sm text-[#4B5563]">
                    {dutchMotto}
                  </p>
                )}
                {!hasDistinctDutchBelowRibbon && hasDistinctLatinNote && (
                  <p className="font-serif text-sm italic text-[#6B7280]">
                    {latinMotto}
                  </p>
                )}
              </div>
            )}

            {dossier.craftOrTradition && (
              <p className="text-xs leading-relaxed text-[#6B7280]">
                Familietraditie: {dossier.craftOrTradition}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================
          2. ETYMOLOGIE (Slide 2)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">Etymologie</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          Oorsprong van de Naam {dossier.familyName}
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Literal meaning highlight */}
          <div className="min-w-0 md:col-span-5">
            <div className="rounded-md border border-[#E5E7EB] border-l-2 border-l-[#264B96] bg-[#F8F9FB] p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                Letterlijke betekenis
              </p>
              <p className="mt-2 font-serif text-2xl font-medium text-[#264B96] sm:text-3xl">
                &ldquo;{dossier.etymology.literalMeaning}&rdquo;
              </p>
              {dossier.etymology.parts.length > 0 && (
                <ul className="mt-5 space-y-2.5 border-t border-[#E5E7EB] pt-4">
                  {dossier.etymology.parts.map((part, idx) => (
                    <li
                      key={`${part.morpheme}-${idx}`}
                      className="flex items-start gap-2.5 text-sm leading-snug"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#264B96]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 text-[#4B5563]">
                        <strong className="font-semibold text-[#111827]">
                          {part.morpheme}
                        </strong>
                        : {part.meaning}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Origin note narrative */}
          <div className="flex min-w-0 flex-col justify-center space-y-4 md:col-span-7">
            <p className="text-[15px] leading-relaxed text-[#4B5563] sm:text-base">
              {dossier.etymology.originNote}
            </p>
            <p className="text-xs leading-relaxed text-[#6B7280]">
              In de Vlaamse en Nederlandse wapenkunde vormt de klank of betekenis van de familienaam vaak het vertrekpunt voor een{' '}
              <em className="text-[#111827]">sprekend wapen</em>: een beeldtaal die de naam zelf in één oogopslag zichtbaar maakt.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. HERALDIEK — Numbered Elements 1–5 (Slide 3)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">Heraldiek</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          De Elementen van het Wapen
        </h2>

        <div className="mt-6 overflow-hidden rounded-md border border-[#E5E7EB] divide-y divide-[#E5E7EB] bg-white">
          {dossier.elements.map((el) => (
            <div
              key={el.number}
              className="grid grid-cols-[3.5rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
            >
              {/* Numbered neutral left cell */}
              <div className="flex items-center justify-center border-r border-[#E5E7EB] bg-[#F8F9FB] py-5">
                <span className="font-serif text-xl font-medium tabular-nums text-[#264B96] sm:text-2xl">
                  {el.number}
                </span>
              </div>

              {/* Right element details */}
              <div className="min-w-0 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-serif text-lg font-medium text-[#111827] sm:text-xl">
                    {el.title}
                  </h3>
                  <span className="text-xs font-medium text-[#6B7280]">
                    {el.subtitle}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                  {el.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          4. SYMBOLIEK — Shield Preview + Bold Tincture Color Blocks (Slide 4)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">Symboliek</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          De Kleuren en Hun Betekenis
        </h2>

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Clean shield without ornaments or motto */}
          <div className="flex min-w-0 flex-col items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8F9FB] px-6 py-8 lg:col-span-4">
            <CoatOfArmsSvg
              config={shieldOnlyConfig}
              renderMode={renderMode}
              className="h-auto max-h-[260px] w-full max-w-[220px]"
            />
            <p className="mt-4 text-center text-xs text-[#6B7280]">
              Zuiver wapenschild — kleuren en contrast volgens de heraldische kleurenregel
            </p>
          </div>

          {/* Bold, high-contrast tincture color blocks */}
          <div className="min-w-0 space-y-4 lg:col-span-8">
            {dossier.colorMeanings.map((cm) => {
              const palette = getTinctureCardStyle(cm.tincture);
              return (
                <div
                  key={cm.tincture}
                  className="rounded-md border p-5 sm:p-6"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3
                        className="font-serif text-xl font-medium sm:text-2xl"
                        style={{ color: palette.text }}
                      >
                        {cm.name}
                      </h3>
                      <span
                        className="text-xs font-medium"
                        style={{ color: palette.muted }}
                      >
                        ({cm.commonName})
                      </span>
                    </div>

                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: palette.badgeBg,
                        color: palette.text,
                      }}
                    >
                      {cm.role}
                    </span>
                  </div>

                  <ul className="mt-3.5 space-y-1.5">
                    {cm.virtues.map((virtue, vIdx) => (
                      <li
                        key={vIdx}
                        className="flex items-start gap-2.5 text-sm leading-snug"
                        style={{ color: palette.text }}
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: palette.bullet }}
                          aria-hidden="true"
                        />
                        <span>{virtue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          5. BETEKENIS — SymbolMedallion Gallery + Deep Personal Paragraphs (Slide 5)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">Betekenis</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          De Symbolen en Hun Diepere Betekenis
        </h2>

        <div
          className={`mt-7 grid grid-cols-1 gap-6 ${
            dossier.symbolDeepMeanings.length === 1
              ? 'max-w-xl'
              : dossier.symbolDeepMeanings.length === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
          }`}
        >
          {dossier.symbolDeepMeanings.map((sym) => (
            <div
              key={`${sym.chargeId}-${sym.tincture}`}
              className="flex min-w-0 flex-col rounded-md border border-[#E5E7EB] bg-white p-6"
            >
              <div className="mb-5 flex items-center gap-4">
                <SymbolMedallion
                  charge={sym.chargeId}
                  chargeColor={sym.tincture}
                  fieldColor={sym.fieldColor}
                  shape={sym.chargeId === 'triple-mount' ? 'square' : 'circle'}
                  size={76}
                  renderMode={renderMode}
                  label={sym.title}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-serif text-xl font-medium leading-tight text-[#111827]">
                    {sym.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B7280]">{sym.subtitle}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-[#4B5563]">
                {sym.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          6. HET MOTTO — Kern van de Familiefilosofie (Slide 6)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">Familiefilosofie</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          Het Motto: Kern van de Familiefilosofie
        </h2>

        <div className="mt-7 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="flex min-w-0 justify-center md:col-span-4">
            <CoatOfArmsSvg
              config={config}
              renderMode={renderMode}
              className="h-auto max-h-[260px] w-full max-w-[220px]"
            />
          </div>

          <div className="min-w-0 space-y-4 md:col-span-8">
            <div className="editorial-quote">
              <p className="font-serif text-2xl font-medium uppercase tracking-[0.04em] text-[#264B96] sm:text-3xl">
                {ribbonMotto || dutchMotto || 'Persoonlijk Familiedevies'}
              </p>
              {hasDistinctDutchBelowRibbon && (
                <p className="mt-2 font-serif text-lg italic text-[#111827]">
                  &ldquo;{dutchMotto}&rdquo;
                </p>
              )}
              {!hasDistinctDutchBelowRibbon && hasDistinctLatinNote && (
                <p className="mt-2 font-serif text-base italic text-[#6B7280]">
                  Latijn: {latinMotto}
                </p>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
              {dossier.mottoPhilosophy.intro}
            </p>
          </div>
        </div>

        {/* 3 Editorial Pillar Cards with subtle cobalt top rule */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {dossier.mottoPhilosophy.pillars.map((pillar, idx) => (
            <div
              key={`${pillar.title}-${idx}`}
              className="min-w-0 rounded-md border border-[#E5E7EB] border-t-2 border-t-[#264B96] bg-white p-5"
            >
              <h3 className="font-serif text-lg font-medium text-[#111827]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          7. BLAZOEN — Heraldische Beschrijving (Slide 7)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] pt-12 sm:pt-16 print:pt-8">
        <span className="editorial-eyebrow">Blazoen</span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          Heraldische Beschrijving
        </h2>

        <div className="mt-6 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-6 sm:p-8">
          <blockquote className="editorial-quote font-serif text-lg italic leading-relaxed text-[#111827] sm:text-xl">
            &ldquo;{dossier.blazon}&rdquo;
          </blockquote>

          {config.showMotto && ribbonMotto && (
            <p className="mt-5 border-t border-[#E5E7EB] pt-4 text-sm text-[#4B5563]">
              <strong className="font-medium text-[#111827]">
                Wapenspreuk:
              </strong>{' '}
              <span className="font-serif italic">&ldquo;{ribbonMotto}&rdquo;</span>
              {hasDistinctDutchBelowRibbon ? ` — ${dutchMotto}` : ''}
            </p>
          )}
        </div>

        {/* Subtle Archival Colophon */}
        <footer className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#E5E7EB] pt-5 text-xs leading-relaxed text-[#6B7280]">
          <p className="max-w-3xl">
            Dit wapendossier documenteert een persoonlijk burgerlijk familiewapen en vormt geen overheidsregistratie; voor officiële registratie kan dit dossier dienen als basis bij de Vlaamse Heraldische Raad (VHR) of het CBG | Centrum voor familiegeschiedenis.
          </p>
          <span className="shrink-0 font-mono text-[11px] text-[#6B7280]">
            Ref. {dossier.referenceId}
          </span>
        </footer>
      </section>
    </article>
  );
}
