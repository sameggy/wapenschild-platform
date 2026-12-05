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
      className="wapendossier-sheet mx-auto max-w-5xl rounded-md border border-[#E5E7EB] bg-white px-5 py-9 sm:px-12 sm:py-14 print:max-w-none print:border-0 print:px-0 print:py-0"
    >
      {/* ================================================================
          1. OPENING SPREAD (Slide 1)
         ================================================================ */}
      <section className="wapendossier-section pb-12 sm:pb-16 print:pb-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4 text-[11px] text-[#6B7280] print:mb-6">
          <span className="font-medium uppercase tracking-[0.12em] text-[#264B96]">
            {t.result.dossier.headerBrand}
          </span>
          <span className="font-mono tracking-wider">
            {dossier.referenceId}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
          {/* Left: Export-wired full Coat of Arms + optional AI Illustrated Edition */}
          <div className="relative flex min-w-0 flex-col items-center justify-center md:col-span-6">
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

                <div className="flex w-full flex-col items-center justify-center bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={aiIllustrationUrl}
                    alt={`${t.result.dossier.coatOfArmsOf} ${dossier.familyName} — ${t.result.actions.viewIllustrated}`}
                    className="h-auto max-h-[430px] w-full max-w-[380px] bg-white object-contain mix-blend-multiply print:max-h-[100mm]"
                  />
                  {config.showMotto && (config.mottoLatin?.trim() || latinMotto) && (
                    <p className="mt-2.5 text-center text-[11px] tracking-[0.06em] text-[#6B7280]">
                      <span className="uppercase">{t.result.actions.viewIllustrated}</span>
                      {' · '}
                      <span className="font-serif italic text-[#111827]">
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
                  className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={artworkView === 'vector'}
                    onClick={() => onArtworkViewChange('vector')}
                    className={cn(
                      'rounded px-3 py-1 text-xs font-medium transition-colors',
                      artworkView === 'vector'
                        ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    )}
                  >
                    {t.result.actions.viewVector}
                  </button>
                  <button
                    type="button"
                    aria-pressed={artworkView === 'illustrated'}
                    onClick={() => onArtworkViewChange('illustrated')}
                    className={cn(
                      'rounded px-3 py-1 text-xs font-medium transition-colors',
                      artworkView === 'illustrated'
                        ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    )}
                  >
                    {t.result.actions.viewIllustrated}
                  </button>
                </div>

                {showIllustrated && onDownloadIllustration && (
                  <button
                    type="button"
                    onClick={onDownloadIllustration}
                    className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#264B96]/40 hover:text-[#264B96]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#264B96]" />
                    <span>{t.result.actions.downloadIllustration}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Calm Cobalt Serif Title + Motto */}
          <div className="min-w-0 space-y-5 md:col-span-6">
            <div className="space-y-2.5">
              <span className="editorial-eyebrow">
                {t.result.dossier.sections.opening.eyebrow}
              </span>
              <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#264B96] sm:text-5xl print:text-4xl">
                {t.result.dossier.sections.opening.titlePrefix}{' '}
                {dossier.familyName}
              </h1>
              {metaBits.length > 0 && (
                <p className="text-sm text-[#6B7280]">{metaBits.join(' · ')}</p>
              )}
            </div>

            <div className="h-0.5 w-12 bg-[#264B96]" aria-hidden="true" />

            {config.showMotto && ribbonMotto && (
              <div className="space-y-1.5">
                <p className="font-serif text-xl italic leading-snug text-[#111827] sm:text-2xl">
                  &ldquo;{ribbonMotto}&rdquo;
                </p>
                {hasDistinctDutchBelowRibbon && (
                  <p className="text-sm text-[#4B5563]">{dutchMotto}</p>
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
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.etymology.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          {t.result.dossier.sections.etymology.titlePrefix}{' '}
          {dossier.familyName}
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Literal meaning highlight */}
          <div className="min-w-0 md:col-span-5">
            <div className="rounded-md border border-[#E5E7EB] border-l-2 border-l-[#264B96] bg-[#F8F9FB] p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                {t.result.dossier.sections.etymology.literalMeaningLabel}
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
              {locale === 'en' ? (
                <>
                  In classical European heraldry, the sound or linguistic root
                  of a surname frequently anchors{' '}
                  <em className="text-[#111827]">canting arms</em>: visual
                  emblems that let the shield speak the family name at a glance.
                </>
              ) : (
                <>
                  In de Vlaamse en Nederlandse wapenkunde vormt de klank of
                  betekenis van de familienaam vaak het vertrekpunt voor een{' '}
                  <em className="text-[#111827]">sprekend wapen</em>: een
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
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.heraldry.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          {t.result.dossier.sections.heraldry.title}
        </h2>

        <div className="mt-6 divide-y divide-[#E5E7EB] overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
          {dossier.elements.map((el) => (
            <div
              key={el.number}
              className="grid grid-cols-[3.25rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
            >
              {/* Numbered neutral left cell */}
              <div className="flex items-center justify-center border-r border-[#E5E7EB] bg-[#F8F9FB] py-5">
                <span className="font-serif text-xl font-medium tabular-nums text-[#264B96] sm:text-2xl">
                  {el.number}
                </span>
              </div>

              {/* Right element details */}
              <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">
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
          4. SYMBOLISM — Shield Preview + Bold Tincture Color Blocks (Slide 4)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.symbolism.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          {t.result.dossier.sections.symbolism.title}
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
                        {displayName}
                      </h3>
                      <span
                        className="text-xs font-medium"
                        style={{ color: palette.muted }}
                      >
                        ({displayCommon})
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
          5. DEEPER MEANING — SymbolMedallion Gallery + Personal Paragraphs (Slide 5)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.meaning.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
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
          6. MOTTO — Heart of the Family Philosophy (Slide 6)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] py-12 sm:py-16 print:py-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.philosophy.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          {t.result.dossier.sections.philosophy.title}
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
                {ribbonMotto ||
                  dutchMotto ||
                  (locale === 'en'
                    ? 'Personal Family Motto'
                    : 'Persoonlijk Familiedevies')}
              </p>
              {hasDistinctDutchBelowRibbon && (
                <p className="mt-2 font-serif text-lg italic text-[#111827]">
                  &ldquo;{dutchMotto}&rdquo;
                </p>
              )}
              {!hasDistinctDutchBelowRibbon && hasDistinctLatinNote && (
                <p className="mt-2 font-serif text-base italic text-[#6B7280]">
                  {t.result.dossier.sections.philosophy.latinNoteLabel}:{' '}
                  {latinMotto}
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
          7. BLAZON — Official Heraldic Description (Slide 7)
         ================================================================ */}
      <section className="wapendossier-section border-t border-[#E5E7EB] pt-12 sm:pt-16 print:pt-8">
        <span className="editorial-eyebrow">
          {t.result.dossier.sections.blazon.eyebrow}
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-[#111827] sm:text-3xl">
          {t.result.dossier.sections.blazon.title}
        </h2>

        <div className="mt-6 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-6 sm:p-8">
          <blockquote className="editorial-quote font-serif text-lg italic leading-relaxed text-[#111827] sm:text-xl">
            &ldquo;{dossier.blazon}&rdquo;
          </blockquote>

          {config.showMotto && ribbonMotto && (
            <p className="mt-5 border-t border-[#E5E7EB] pt-4 text-sm text-[#4B5563]">
              <strong className="font-medium text-[#111827]">
                {t.result.certificate.mottoHeading}:
              </strong>{' '}
              <span className="font-serif italic">
                &ldquo;{ribbonMotto}&rdquo;
              </span>
              {hasDistinctDutchBelowRibbon ? ` — ${dutchMotto}` : ''}
            </p>
          )}
        </div>

        {/* Subtle Archival Colophon */}
        <footer className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#E5E7EB] pt-5 text-xs leading-relaxed text-[#6B7280]">
          <p className="max-w-3xl">{t.footer.legalNote}</p>
          <span className="shrink-0 font-mono text-[11px] text-[#6B7280]">
            {t.result.dossier.referenceLabel} {dossier.referenceId}
          </span>
        </footer>
      </section>
    </article>
  );
}
