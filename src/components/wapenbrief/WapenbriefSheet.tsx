'use client';

import React from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import {
  generateBlazon,
  generateCrestReferenceId,
  generateSymbolismStory,
  getTincture,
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

  const showsChief =
    Boolean(config.chiefCharge) &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'));
  if (showsChief && config.chiefChargeColor) {
    ids.push(config.chiefChargeColor);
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

function CornerFleuron({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const positionClass = {
    tl: 'left-3 top-3',
    tr: 'right-3 top-3 -scale-x-100',
    bl: 'bottom-3 left-3 -scale-y-100',
    br: 'bottom-3 right-3 -scale-x-100 -scale-y-100',
  }[position];

  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      className={`pointer-events-none absolute h-6 w-6 text-gold/75 print:h-5 print:w-5 ${positionClass}`}
    >
      <path
        d="M2 26V6C2 3.8 3.8 2 6 2H26"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M6 18V8C6 6.9 6.9 6 8 6H18"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <circle cx="6" cy="6" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function WapenbriefSheet({
  config,
  surveyAnswers,
  renderMode,
  svgRef,
}: WapenbriefSheetProps) {
  const familyName = config.familyName.trim() || 'Uw Familie';
  const blazon = generateBlazon(config);
  const referenceId = generateCrestReferenceId(config);
  const story = generateSymbolismStory(config, surveyAnswers);
  const usedTinctures = collectUsedTinctures(config);

  const hasDistinctTranslation =
    config.showMotto &&
    Boolean(config.motto.trim()) &&
    Boolean(config.mottoTranslation?.trim()) &&
    config.mottoTranslation!.trim().toLowerCase() !==
      config.motto.trim().toLowerCase();

  return (
    <article
      aria-label={`Wapenbrief Familiewapen ${familyName}`}
      className="wapenbrief-sheet relative mx-auto max-w-[860px] rounded-sm border-[1.5px] border-gold/80 bg-[#FAF6EE] p-6 shadow-[0_18px_48px_-24px_rgba(20,27,41,0.28)] sm:p-10 md:p-12 print:p-6"
    >
      {/* Inner Ornamental Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-gold/35 print:inset-2"
      />
      <CornerFleuron position="tl" />
      <CornerFleuron position="tr" />
      <CornerFleuron position="bl" />
      <CornerFleuron position="br" />

      <div className="relative space-y-6 print:space-y-3.5">
        {/* Archival Certificate Header */}
        <header className="wapenbrief-section text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5 text-[10px] text-ink-muted sm:text-[11px]">
            <span className="font-engraved tracking-[0.16em] text-gold">
              Wapenatelier · Vlaams-Nederlands Wapenboek
            </span>
            <span className="font-mono tracking-wider text-ink-muted">
              Archiefref.: <strong className="font-semibold text-ink">{referenceId}</strong>
            </span>
          </div>

          <div className="mt-5 print:mt-3">
            <p className="font-engraved text-xs tracking-[0.28em] text-gold sm:text-sm print:text-xs">
              Wapenbrief
            </p>
            <h1 className="font-heraldic mt-1 text-3xl font-bold tracking-tight text-ink sm:text-5xl print:text-3xl">
              Familiewapen {familyName}
            </h1>
            {config.foundedYear?.trim() && (
              <p className="font-heraldic mt-1 text-base italic text-ink-muted sm:text-lg print:text-sm">
                Geslachtstraditie sinds {config.foundedYear.trim()}
              </p>
            )}
          </div>

          <div className="ornamental-divider mx-auto mt-4 max-w-md print:mt-2.5">
            <span className="text-xs leading-none" aria-hidden="true">
              ✦
            </span>
          </div>
        </header>

        {/* Centerpiece Coat of Arms */}
        <section className="wapenbrief-section flex flex-col items-center py-1 print:py-0">
          <div className="flex w-full justify-center">
            <CoatOfArmsSvg
              ref={svgRef}
              config={config}
              renderMode={renderMode}
              blazonText={blazon}
              className="h-auto max-h-[390px] w-full max-w-[340px] drop-shadow-[0_10px_24px_rgba(20,27,41,0.12)] print:max-h-[86mm] print:drop-shadow-none"
            />
          </div>

          {config.showMotto && config.motto.trim() && (
            <div className="mt-2 text-center print:mt-1">
              <p className="font-engraved text-xs tracking-[0.18em] text-ink sm:text-sm print:text-[11px]">
                &ldquo;{config.motto.trim()}&rdquo;
              </p>
              {hasDistinctTranslation && (
                <p className="font-heraldic mt-0.5 text-sm italic text-ink-muted print:text-xs">
                  {config.mottoTranslation?.trim()}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Formal Dutch Blazon */}
        <section className="wapenbrief-section rounded-lg border border-gold/30 bg-ivory/75 px-5 py-4 print:px-4 print:py-2.5">
          <h2 className="font-engraved text-[11px] tracking-[0.18em] text-gold print:text-[10px]">
            Blazoenering
          </h2>
          <blockquote className="blazon-quote mt-2 text-base leading-relaxed sm:text-lg print:mt-1 print:text-[13px] print:leading-snug">
            &ldquo;{blazon}&rdquo;
          </blockquote>
        </section>

        {/* Symbolism & Family Story */}
        <section className="wapenbrief-section space-y-3.5 print:space-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-1.5">
            <h2 className="font-engraved text-[11px] tracking-[0.18em] text-gold print:text-[10px]">
              Symboliek &amp; Familieverhaal
            </h2>
            <span className="font-heraldic text-xs italic text-ink-muted">
              Herkomst &amp; duiding
            </span>
          </div>

          {/* Provenance Pills */}
          <div className="flex flex-wrap gap-1.5 print:gap-1">
            {story.items.map((item, idx) => {
              const tincture = item.tincture
                ? getTincture(item.tincture)
                : null;
              return (
                <span
                  key={`${item.element}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-2.5 py-1 text-[11px] font-medium text-ink print:px-2 print:py-0.5 print:text-[9.5px]"
                >
                  {tincture && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                      style={{ backgroundColor: tincture.hex }}
                    />
                  )}
                  <span>{item.label}</span>
                </span>
              );
            })}
          </div>

          {/* Narrative Paragraphs */}
          <div className="space-y-2.5 text-sm leading-relaxed text-ink sm:text-[15px] print:space-y-1.5 print:text-[10.5px] print:leading-snug">
            {story.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Heraldic Tincture Palette Swatch Strip */}
        <section className="wapenbrief-section space-y-2.5 print:space-y-1.5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-1.5">
            <h2 className="font-engraved text-[11px] tracking-[0.18em] text-gold print:text-[10px]">
              Heraldisch Kleurenpalet
            </h2>
            <span className="text-[11px] text-ink-muted print:text-[9.5px]">
              {usedTinctures.length}{' '}
              {usedTinctures.length === 1 ? 'tinctuur' : 'tincturen'} toegepast
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 print:gap-2">
            {usedTinctures.map((tincture) => (
              <div
                key={tincture.id}
                className="flex items-center gap-2.5 rounded-md border border-hairline bg-ivory px-2.5 py-2 print:px-2 print:py-1.5"
              >
                <span
                  className="h-7 w-7 shrink-0 rounded-sm border border-black/20 shadow-inner print:h-5 print:w-5"
                  style={{ backgroundColor: tincture.hex }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold leading-tight text-ink print:text-[10px]">
                    {tincture.name}
                  </p>
                  <p className="truncate text-[10px] leading-tight text-ink-muted print:text-[8.5px]">
                    {tincture.kind === 'metal' ? 'Metaal' : 'Kleur'} ·{' '}
                    {tincture.commonName}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wide text-ink-muted print:text-[8.5px]">
                    {tincture.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Dignified Bottom Archival Colophon */}
        <footer className="wapenbrief-section border-t border-gold/40 pt-4 text-[11px] leading-relaxed text-ink-muted print:pt-2.5 print:text-[9px] print:leading-snug">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl space-y-1">
              <p className="font-semibold text-ink">
                Burgerlijk familiewapen &amp; registratie-informatie
              </p>
              <p>
                Deze Wapenbrief documenteert een persoonlijk, heraldisch vormgegeven{' '}
                <em>burgerlijk familiewapen</em> voor het geslacht {familyName} — vrij te gebruiken voor familiegeschiedenis, zegelringen, briefpapier, ex-libris en aandenkens.
              </p>
              <p>
                Dit document vormt geen overheidsregistratie. Wie zijn familiewapen officieel wil laten toetsen en registreren, kan dit ontwerpdossier en de blazoenering als basis gebruiken bij de{' '}
                <strong className="font-medium text-ink">
                  Vlaamse Heraldische Raad (VHR)
                </strong>{' '}
                in Vlaanderen of het{' '}
                <strong className="font-medium text-ink">
                  CBG | Centrum voor familiegeschiedenis
                </strong>{' '}
                en het{' '}
                <strong className="font-medium text-ink">
                  Nederlands Genootschap voor Heraldiek (NGH)
                </strong>{' '}
                in Nederland.
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="font-engraved text-[10px] tracking-[0.16em] text-gold">
                Wapenatelier
              </p>
              <p className="font-mono text-[10px] text-ink-muted">
                {referenceId}
              </p>
            </div>
          </div>
        </footer>
      </div>
    </article>
  );
}
