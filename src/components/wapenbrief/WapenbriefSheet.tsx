'use client';

import React, { useMemo } from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import {
  generateDossier,
  generateSymbolismStory,
  getTincture,
  resolveRibbonMotto,
} from '@/lib/heraldry';
import type {
  CoatOfArmsConfig,
  RenderMode,
  SurveyAnswers,
  TinctureId,
  TinctureInfo,
} from '@/types/heraldry';

export interface WapenbriefSheetProps {
  config: CoatOfArmsConfig;
  surveyAnswers?: Partial<SurveyAnswers>;
  renderMode: RenderMode;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

function collectUsedTinctures(config: CoatOfArmsConfig): TinctureInfo[] {
  const ids: TinctureId[] = [config.fieldColor];
  if (config.division !== 'plain' && config.secondaryFieldColor) {
    ids.push(config.secondaryFieldColor);
  }
  if (config.ordinary !== 'none' && config.ordinaryColor) {
    ids.push(config.ordinaryColor);
  }
  ids.push(config.chargeColor);

  if (config.chargeLayout === 'chief-triad') {
    if (config.chiefChargeColor) ids.push(config.chiefChargeColor);
    if (config.chiefCenterChargeColor) ids.push(config.chiefCenterChargeColor);
  } else {
    const showsChief =
      Boolean(config.chiefCharge) &&
      (config.chargeLayout === 'in-chief-two' ||
        (config.chargeLayout === 'with-ordinary' &&
          config.ordinary === 'chief'));
    if (showsChief && config.chiefChargeColor) {
      ids.push(config.chiefChargeColor);
    }
  }

  const seen = new Set<TinctureId>();
  const result: TinctureInfo[] = [];
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      result.push(getTincture(id));
    }
  }
  return result;
}

export function WapenbriefSheet({
  config,
  surveyAnswers,
  renderMode,
  svgRef,
}: WapenbriefSheetProps) {
  const dossier = useMemo(
    () => generateDossier(config, surveyAnswers),
    [config, surveyAnswers]
  );
  const story = useMemo(
    () => generateSymbolismStory(config, surveyAnswers),
    [config, surveyAnswers]
  );
  const usedTinctures = useMemo(() => collectUsedTinctures(config), [config]);

  const familyName = dossier.familyName;
  const ribbonMotto = resolveRibbonMotto(config);
  const dutchMotto = dossier.mottoPhilosophy.dutch?.trim();
  const hasDistinctDutchSubtitle =
    Boolean(ribbonMotto) &&
    Boolean(dutchMotto) &&
    ribbonMotto.toLowerCase() !== dutchMotto.toLowerCase();

  const subtitleParts = [
    dossier.originPlace,
    config.foundedYear?.trim()
      ? `Geslachtstraditie sinds ${config.foundedYear.trim()}`
      : undefined,
  ].filter(Boolean);

  return (
    <article
      aria-label={`Wapenbrief Familiewapen ${familyName}`}
      className="wapenbrief-sheet relative mx-auto max-w-[820px] rounded-xs border border-[#172540] bg-white p-7 sm:p-11 md:p-14 print:p-6"
    >
      {/* Clean inner hairline frame (Swiss typographic, zero flourishes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-[#E5E7EB] print:inset-2"
      />

      <div className="relative space-y-6 print:space-y-3.5">
        {/* Top Archival Metadata Bar */}
        <header className="wapenbrief-section">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5 text-[10px] text-[#6B7280] sm:text-[11px]">
            <span className="font-medium uppercase tracking-[0.12em] text-[#264B96]">
              Wapenatelier · Vlaams-Nederlands Wapenboek
            </span>
            <span className="font-mono tracking-wider text-[#6B7280]">
              Archiefref.{' '}
              <strong className="font-medium text-[#111827]">
                {dossier.referenceId}
              </strong>
            </span>
          </div>

          <div className="mt-6 text-center print:mt-3">
            <span className="editorial-eyebrow">Wapenbrief</span>
            <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-[#264B96] sm:text-5xl print:mt-1.5 print:text-3xl">
              Familiewapen {familyName}
            </h1>
            {subtitleParts.length > 0 && (
              <p className="mt-1.5 font-serif text-sm italic text-[#6B7280] sm:text-base print:mt-1 print:text-xs">
                {subtitleParts.join(' · ')}
              </p>
            )}
          </div>
        </header>

        {/* Centerpiece Coat of Arms */}
        <section className="wapenbrief-section flex flex-col items-center py-1 print:py-0">
          <div className="flex w-full justify-center">
            <CoatOfArmsSvg
              ref={svgRef}
              config={config}
              renderMode={renderMode}
              blazonText={dossier.blazon}
              className="h-auto max-h-[380px] w-full max-w-[330px] print:max-h-[82mm]"
            />
          </div>

          {config.showMotto && ribbonMotto && (
            <div className="mt-3 text-center print:mt-1.5">
              <p className="font-serif text-base font-medium uppercase tracking-[0.12em] text-[#111827] sm:text-lg print:text-xs">
                &ldquo;{ribbonMotto}&rdquo;
              </p>
              {hasDistinctDutchSubtitle && (
                <p className="mt-0.5 font-serif text-sm italic text-[#6B7280] print:text-[11px]">
                  {dutchMotto}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Formal Dutch Blazon */}
        <section className="wapenbrief-section rounded-md border border-[#E5E7EB] bg-[#F8F9FB] px-5 py-4 print:px-4 print:py-2.5">
          <h2 className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#264B96]">
            Blazoenering
          </h2>
          <blockquote className="editorial-quote mt-2 font-serif text-base italic leading-relaxed text-[#111827] sm:text-lg print:mt-1 print:text-[12.5px] print:leading-snug">
            &ldquo;{dossier.blazon}&rdquo;
          </blockquote>
        </section>

        {/* Concise Symbolism Summary */}
        <section className="wapenbrief-section space-y-2.5 print:space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#E5E7EB] pb-1.5">
            <h2 className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#264B96]">
              Symboliek &amp; Duiding
            </h2>
            <span className="text-[11px] text-[#6B7280] print:text-[9.5px]">
              {dossier.etymology.literalMeaning}
            </span>
          </div>

          <div className="space-y-2 text-sm leading-relaxed text-[#4B5563] print:space-y-1 print:text-[10.5px] print:leading-snug">
            {story.paragraphs.slice(0, 2).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Crisp Tincture Swatch Strip */}
        <section className="wapenbrief-section space-y-2.5 print:space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#E5E7EB] pb-1.5">
            <h2 className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#264B96]">
              Heraldische Tincturen
            </h2>
            <span className="text-[11px] text-[#6B7280] print:text-[9.5px]">
              {usedTinctures.length}{' '}
              {usedTinctures.length === 1 ? 'tinctuur' : 'tincturen'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 print:gap-2">
            {usedTinctures.map((tincture) => (
              <div
                key={tincture.id}
                className="flex min-w-0 items-center gap-2.5 rounded border border-[#E5E7EB] bg-white px-2.5 py-2 print:px-2 print:py-1.5"
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-xs border border-black/15 print:h-5 print:w-5"
                  style={{ backgroundColor: tincture.hex }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium leading-tight text-[#111827] print:text-[10px]">
                    {tincture.name}
                  </p>
                  <p className="truncate text-[10px] leading-tight text-[#6B7280] print:text-[8.5px]">
                    {tincture.kind === 'metal' ? 'Metaal' : 'Kleur'} ·{' '}
                    {tincture.commonName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Understated Archival Colophon */}
        <footer className="wapenbrief-section flex flex-wrap items-baseline justify-between gap-3 border-t border-[#E5E7EB] pt-3.5 text-[11px] leading-relaxed text-[#6B7280] print:pt-2 print:text-[8.5px] print:leading-snug">
          <p className="max-w-xl">
            Persoonlijk burgerlijk familiewapen voor {familyName}; dit document vormt geen overheidsregistratie en kan dienen als basis bij de Vlaamse Heraldische Raad (VHR) of het CBG | Centrum voor familiegeschiedenis.
          </p>
          <span className="shrink-0 font-mono text-[10px] text-[#6B7280] print:text-[8.5px]">
            Wapenatelier · {dossier.referenceId}
          </span>
        </footer>
      </div>
    </article>
  );
}
