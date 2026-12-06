'use client';

import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { CoatOfArmsSvg, SymbolMedallion } from '@/components/heraldry';
import { getTincture } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import type {
  CoatOfArmsConfig,
  DossierData,
  RenderMode,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { buildMergedDossier } from './dossierMerge';

export type ArtworkEditionView = 'vector' | 'illustrated';

export interface WapendossierViewProps {
  config: CoatOfArmsConfig;
  surveyAnswers?: Partial<SurveyAnswers>;
  renderMode: RenderMode;
  svgRef: React.RefObject<SVGSVGElement | null>;
  dossier?: DossierData;
  aiIllustrationUrl?: string | null;
  artworkView?: ArtworkEditionView;
  onArtworkViewChange?: (view: ArtworkEditionView) => void;
  onDownloadIllustration?: () => void;
}

const TINCTURE_EN_COMMON: Record<TinctureId, string> = {
  azuur: 'Royal Blue',
  zilver: 'White / Silver',
  goud: 'Gold / Yellow',
  keel: 'Crimson Red',
  sinopel: 'Forest Green',
  sabel: 'Black',
  purper: 'Purple',
};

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
        bg: '#EEEDE8',
        text: '#161613',
        muted: '#76746E',
        badgeBg: 'rgba(22, 22, 19, 0.08)',
        bullet: '#161613',
        border: '#D6D3CB',
      };
    case 'goud':
      return {
        bg: '#D4A72C',
        text: '#161613',
        muted: '#2C2208',
        badgeBg: 'rgba(22, 22, 19, 0.11)',
        bullet: '#161613',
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
  dossier: providedDossier,
  aiIllustrationUrl = null,
  artworkView = 'vector',
  onArtworkViewChange,
  onDownloadIllustration,
}: WapendossierViewProps) {
  const { locale, t } = useLocale();

  const fallbackDossier = useMemo(
    () =>
      providedDossier ??
      buildMergedDossier({
        config,
        surveyAnswers,
        locale,
      }),
    [providedDossier, config, surveyAnswers, locale]
  );

  const dossier = providedDossier ?? fallbackDossier;

  // Clean shield-only config for Section 4 (SYMBOLIEK)
  const shieldOnlyConfig = useMemo<CoatOfArmsConfig>(
    () => ({
      ...config,
      ornaments: 'none',
      showMotto: false,
    }),
    [config]
  );

  const showIllustrated =
    Boolean(aiIllustrationUrl) && artworkView === 'illustrated';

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
    dossier.foundedYear
      ? `${t.result.dossier.sinceLabel} ${dossier.foundedYear}`
      : undefined,
  ].filter(Boolean);

  return (
    <article
      aria-label={`${t.result.tabs.dossier} ${t.result.dossier.coatOfArmsOf} ${dossier.familyName}`}
      className="wapendossier-sheet mx-auto max-w-5xl rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-5 py-9 text-[#161613] sm:px-12 sm:py-14 print:max-w-none print:border-0 print:bg-white print:px-0 print:py-0"
    >
      {/* ================================================================
          1. OPENING SPREAD (Slide 1)
         ================================================================ */}
      <section className="wapendossier-section pb-12 sm:pb-16 print:pb-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#777777] pb-4 text-[11px] text-[#76746E] print:mb-6">
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.14em] text-[#161613]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
            />
            {t.result.dossier.headerBrand}
          </span>
          <span className="font-mono tracking-wider">
            {dossier.referenceId}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
          {/* Left: Export-wired full Coat of Arms + optional AI Illustrated Edition */}
          <div className="relative flex min-w-0 flex-col items-center justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-6 sm:p-8 md:col-span-6 print:border-0 print:bg-white print:p-0">
            {showIllustrated && aiIllustrationUrl ? (
              <>
                {/* Keep CoatOfArmsSvg mounted offscreen so Download SVG / PNG ALWAYS works */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -z-10 h-0 w-0 overflow-hidden opacity-0"
                >
                  <CoatOfArmsSvg
                    ref={svgRef}
                    config={config}
                    renderMode={renderMode}
                    blazonText={dossier.blazon}
                  />
                </div>

                <div className="flex w-full flex-col items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={aiIllustrationUrl}
                    alt={`${t.result.dossier.coatOfArmsOf} ${dossier.familyName} — ${t.result.actions.viewIllustrated}`}
                    className="h-auto max-h-[430px] w-full max-w-[380px] object-contain mix-blend-multiply print:max-h-[100mm]"
                  />
                  {config.showMotto && (config.mottoLatin?.trim() || latinMotto) && (
                    <p className="mt-3 text-center text-[11px] tracking-[0.06em] text-[#76746E]">
                      <span className="uppercase">{t.result.actions.viewIllustrated}</span>
                      {' · '}
                      <span className="font-serif italic text-[#161613]">
                        &ldquo;{(config.mottoLatin?.trim() || latinMotto).toUpperCase()}&rdquo;
                      </span>
                    </p>
                  )}
                </div>
              </>
            ) : (
              <CoatOfArmsSvg
                ref={svgRef}
                config={config}
                renderMode={renderMode}
                blazonText={dossier.blazon}
                className="h-auto max-h-[430px] w-full max-w-[360px] print:max-h-[100mm]"
              />
            )}

            {/* Clean 2-option Edition Switcher directly beneath opening coat of arms */}
            {aiIllustrationUrl && onArtworkViewChange && (
              <div className="no-print mt-5 flex flex-wrap items-center justify-center gap-2">
                <div
                  role="group"
                  aria-label={
                    locale === 'en' ? 'Artwork edition' : 'Wapenuitvoering'
                  }
                  className="inline-flex rounded-none border border-[#D6D3CB] bg-[#FFFFFF]"
                >
                  <button
                    type="button"
                    aria-pressed={artworkView === 'vector'}
                    onClick={() => onArtworkViewChange('vector')}
                    className={cn(
                      'cursor-pointer rounded-none px-3 py-1 text-[11px] font-normal transition-colors',
                      artworkView === 'vector'
                        ? 'bg-[#161613] text-white'
                        : 'text-[#76746E] hover:text-[#161613]'
                    )}
                  >
                    {t.result.actions.viewVector}
                  </button>
                  <button
                    type="button"
                    aria-pressed={artworkView === 'illustrated'}
                    onClick={() => onArtworkViewChange('illustrated')}
                    className={cn(
                      'cursor-pointer rounded-none px-3 py-1 text-[11px] font-normal transition-colors',
                      artworkView === 'illustrated'
                        ? 'bg-[#161613] text-white'
                        : 'text-[#76746E] hover:text-[#161613]'
                    )}
                  >
                    {t.result.actions.viewIllustrated}
                  </button>
                </div>

                {showIllustrated && onDownloadIllustration && (
                  <button
                    type="button"
                    onClick={onDownloadIllustration}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-2.5 text-[11px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#F6F5F1]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#161613]" />
                    <span>{t.result.actions.downloadIllustration}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Monumental Tinos Serif Title + Motto */}
          <div className="min-w-0 space-y-5 md:col-span-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                />
                {t.result.dossier.sections.opening.eyebrow}
              </span>
              <h1 className="font-serif text-[42px] font-normal leading-[1.03] tracking-[-0.04em] text-[#161613] sm:text-[54px] print:text-4xl">
                {t.result.dossier.sections.opening.titlePrefix}{' '}
                {dossier.familyName}
              </h1>
              {metaBits.length > 0 && (
                <p className="text-[13px] tracking-[0.03em] text-[#76746E]">
                  {metaBits.join(' · ')}
                </p>
              )}
            </div>

            <div className="h-px w-16 bg-[#777777]" aria-hidden="true" />

            {config.showMotto && ribbonMotto && (
              <div className="space-y-1.5">
                <p className="font-serif text-[22px] italic leading-snug text-[#161613] sm:text-[26px]">
                  &ldquo;{ribbonMotto}&rdquo;
                </p>
                {hasDistinctDutchBelowRibbon && (
                  <p className="text-[13px] text-[#76746E]">{dutchMotto}</p>
                )}
                {!hasDistinctDutchBelowRibbon && hasDistinctLatinNote && (
                  <p className="font-serif text-[15px] italic text-[#76746E]">
                    {latinMotto}
                  </p>
                )}
              </div>
            )}

            {dossier.craftOrTradition && (
              <p className="text-[12px] leading-[19px] text-[#76746E]">
                {locale === 'en' ? 'Family tradition:' : 'Familietraditie:'}{' '}
                {dossier.craftOrTradition}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================
          2. ETYMOLOGY (Slide 2)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] py-12 sm:py-16 print:py-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.etymology.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.etymology.titlePrefix}{' '}
          {dossier.familyName}
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Literal meaning highlight */}
          <div className="min-w-0 md:col-span-5">
            <div className="rounded-none border border-[#D6D3CB] border-l-2 border-l-[#161613] bg-[#F6F5F1] p-6 print:bg-white">
              <p className="text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
                {t.result.dossier.sections.etymology.literalMeaningLabel}
              </p>
              <p className="mt-2 font-serif text-[26px] font-normal leading-[1.15] text-[#161613] sm:text-[30px]">
                &ldquo;{dossier.etymology.literalMeaning}&rdquo;
              </p>
              {dossier.etymology.parts.length > 0 && (
                <ul className="mt-5 space-y-2.5 border-t border-[#D6D3CB] pt-4">
                  {dossier.etymology.parts.map((part, idx) => (
                    <li
                      key={`${part.morpheme}-${idx}`}
                      className="flex items-start gap-2.5 text-[13px] leading-[19px]"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#B5362B]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 text-[#76746E]">
                        <strong className="font-normal text-[#161613]">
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
            <p className="text-[14px] leading-[22px] text-[#161613] sm:text-[15px]">
              {dossier.etymology.originNote}
            </p>
            <p className="text-[12px] leading-[19px] text-[#76746E]">
              {locale === 'en' ? (
                <>
                  In classical European heraldry, the sound or linguistic root
                  of a surname frequently anchors{' '}
                  <em className="text-[#161613]">canting arms</em>: visual
                  emblems that let the shield speak the family name at a glance.
                </>
              ) : (
                <>
                  In de Vlaamse en Nederlandse wapenkunde vormt de klank of
                  betekenis van de familienaam vaak het vertrekpunt voor een{' '}
                  <em className="text-[#161613]">sprekend wapen</em>: een
                  beeldtaal die de naam zelf in één oogopslag zichtbaar maakt.
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. HERALDRY — Numbered Elements 1–5 (Slide 3)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] py-12 sm:py-16 print:py-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.heraldry.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.heraldry.title}
        </h2>

        <div className="mt-7 divide-y divide-[#D6D3CB] overflow-hidden rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
          {dossier.elements.map((el) => (
            <div
              key={el.number}
              className="grid grid-cols-[3.25rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
            >
              {/* Numbered archival left cell */}
              <div className="flex items-center justify-center border-r border-[#D6D3CB] bg-[#F6F5F1] py-5 print:bg-white">
                <span className="font-serif text-[22px] font-normal tabular-nums text-[#161613] sm:text-[26px]">
                  {el.number}
                </span>
              </div>

              {/* Right element details */}
              <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-serif text-[20px] font-normal text-[#161613] sm:text-[22px]">
                    {el.title}
                  </h3>
                  <span className="text-[12px] text-[#76746E]">
                    {el.subtitle}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-[20px] text-[#76746E]">
                  {el.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          4. SYMBOLISM — Shield Preview + Bold Tincture Color Blocks (Slide 4)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] py-12 sm:py-16 print:py-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.symbolism.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.symbolism.title}
        </h2>

        <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Clean shield without ornaments or motto */}
          <div className="flex min-w-0 flex-col items-center justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-6 py-8 lg:col-span-4 print:bg-white">
            <CoatOfArmsSvg
              config={shieldOnlyConfig}
              renderMode={renderMode}
              className="h-auto max-h-[260px] w-full max-w-[220px]"
            />
            <p className="mt-4 text-center text-[12px] leading-[18px] text-[#76746E]">
              {locale === 'en'
                ? 'Pure escutcheon — tinctures and contrast verified by the rule of tincture'
                : 'Zuiver wapenschild — kleuren en contrast volgens de heraldische kleurenregel'}
            </p>
          </div>

          {/* Bold, high-contrast tincture color blocks */}
          <div className="min-w-0 space-y-4 lg:col-span-8">
            {dossier.colorMeanings.map((cm) => {
              const palette = getTinctureCardStyle(cm.tincture);
              const tinctureInfo = getTincture(cm.tincture);
              const displayName =
                locale === 'en' ? tinctureInfo.englishName : cm.name;
              const displayCommon =
                locale === 'en'
                  ? TINCTURE_EN_COMMON[cm.tincture] ?? cm.commonName
                  : cm.commonName;
              return (
                <div
                  key={cm.tincture}
                  className="rounded-none border p-5 sm:p-6"
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3
                        className="font-serif text-[22px] font-normal sm:text-[26px]"
                        style={{ color: palette.text }}
                      >
                        {displayName}
                      </h3>
                      <span
                        className="text-[12px]"
                        style={{ color: palette.muted }}
                      >
                        ({displayCommon})
                      </span>
                    </div>

                    <span
                      className="rounded-none px-2 py-0.5 text-[11px]"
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
                        className="flex items-start gap-2.5 text-[13px] leading-[19px]"
                        style={{ color: palette.text }}
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45"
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
          5. DEEPER MEANING — SymbolMedallion Gallery + Personal Paragraphs (Slide 5)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] py-12 sm:py-16 print:py-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.meaning.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.meaning.title}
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
              className="flex min-w-0 flex-col rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-6"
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
                  <h3 className="font-serif text-[22px] font-normal leading-tight text-[#161613]">
                    {sym.title}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#76746E]">{sym.subtitle}</p>
                </div>
              </div>

              <div className="space-y-3 text-[13px] leading-[20px] text-[#76746E]">
                {sym.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          6. MOTTO — Heart of the Family Philosophy (Slide 6)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] py-12 sm:py-16 print:py-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.philosophy.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.philosophy.title}
        </h2>

        <div className="mt-7 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="flex min-w-0 justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-6 md:col-span-4 print:border-0 print:bg-white print:p-0">
            <CoatOfArmsSvg
              config={config}
              renderMode={renderMode}
              className="h-auto max-h-[260px] w-full max-w-[220px]"
            />
          </div>

          <div className="min-w-0 space-y-4 md:col-span-8">
            <div className="border-l-2 border-[#161613] pl-5">
              <p className="font-serif text-[26px] font-normal uppercase tracking-[0.04em] text-[#161613] sm:text-[32px]">
                {ribbonMotto ||
                  dutchMotto ||
                  (locale === 'en'
                    ? 'Personal Family Motto'
                    : 'Persoonlijk Familiedevies')}
              </p>
              {hasDistinctDutchBelowRibbon && (
                <p className="mt-2 font-serif text-[18px] italic text-[#161613]">
                  &ldquo;{dutchMotto}&rdquo;
                </p>
              )}
              {!hasDistinctDutchBelowRibbon && hasDistinctLatinNote && (
                <p className="mt-2 font-serif text-[16px] italic text-[#76746E]">
                  {t.result.dossier.sections.philosophy.latinNoteLabel}:{' '}
                  {latinMotto}
                </p>
              )}
            </div>

            <p className="text-[14px] leading-[22px] text-[#76746E] sm:text-[15px]">
              {dossier.mottoPhilosophy.intro}
            </p>
          </div>
        </div>

        {/* 3 Editorial Pillar Cards with crisp 1px top ink rule */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {dossier.mottoPhilosophy.pillars.map((pillar, idx) => (
            <div
              key={`${pillar.title}-${idx}`}
              className="min-w-0 rounded-none border border-[#D6D3CB] border-t-2 border-t-[#161613] bg-[#FFFFFF] p-5"
            >
              <h3 className="font-serif text-[20px] font-normal text-[#161613]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-[13px] leading-[20px] text-[#76746E]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          7. BLAZON — Official Heraldic Description (Slide 7)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#D6D3CB] pt-12 sm:pt-16 print:pt-8">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#76746E]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
          />
          {t.result.dossier.sections.blazon.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[40px]">
          {t.result.dossier.sections.blazon.title}
        </h2>

        <div className="mt-7 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-6 sm:p-8 print:bg-white">
          <blockquote className="border-l-2 border-[#161613] pl-5 font-serif text-[19px] italic leading-[28px] text-[#161613] sm:text-[22px]">
            &ldquo;{dossier.blazon}&rdquo;
          </blockquote>

          {config.showMotto && ribbonMotto && (
            <p className="mt-5 border-t border-[#D6D3CB] pt-4 text-[13px] text-[#76746E]">
              <strong className="font-normal text-[#161613]">
                {t.result.certificate.mottoHeading}:
              </strong>{' '}
              <span className="font-serif italic text-[#161613]">
                &ldquo;{ribbonMotto}&rdquo;
              </span>
              {hasDistinctDutchBelowRibbon ? ` — ${dutchMotto}` : ''}
            </p>
          )}
        </div>

        {/* Subtle Archival Colophon */}
        <footer className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#777777] pt-5 text-[12px] leading-[18px] text-[#76746E]">
          <p className="max-w-3xl">{t.footer.legalNote}</p>
          <span className="shrink-0 font-mono text-[11px] text-[#76746E]">
            {t.result.dossier.referenceLabel} {dossier.referenceId}
          </span>
        </footer>
      </section>
    </article>
  );
}
