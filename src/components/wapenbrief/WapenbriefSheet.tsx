'use client';

import React, { useMemo } from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import {
  generateSymbolismStory,
  getTincture,
  resolveRibbonMotto,
} from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import type {
  CoatOfArmsConfig,
  DossierData,
  RenderMode,
  SurveyAnswers,
  TinctureId,
  TinctureInfo,
} from '@/types/heraldry';
import { buildMergedDossier } from './dossierMerge';
import type { ArtworkEditionView } from './WapendossierView';

export interface WapenbriefSheetProps {
  config: CoatOfArmsConfig;
  surveyAnswers?: Partial<SurveyAnswers>;
  renderMode: RenderMode;
  svgRef: React.RefObject<SVGSVGElement | null>;
  dossier?: DossierData;
  aiIllustrationUrl?: string | null;
  artworkView?: ArtworkEditionView;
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
  dossier: providedDossier,
  aiIllustrationUrl = null,
  artworkView = 'vector',
}: WapenbriefSheetProps) {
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

  const story = useMemo(
    () => generateSymbolismStory(config, surveyAnswers, { locale }),
    [config, surveyAnswers, locale]
  );
  const usedTinctures = useMemo(() => collectUsedTinctures(config), [config]);

  const showIllustrated =
    Boolean(aiIllustrationUrl) && artworkView === 'illustrated';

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
      ? locale === 'en'
        ? `Family lineage since ${config.foundedYear.trim()}`
        : `Geslachtstraditie sinds ${config.foundedYear.trim()}`
      : undefined,
  ].filter(Boolean);

  // Prefer AI-enriched symbol paragraphs on the certificate when available
  const summaryParagraphs = useMemo(() => {
    const firstSymbol = dossier.symbolDeepMeanings[0];
    if (
      providedDossier &&
      firstSymbol &&
      firstSymbol.paragraphs.length > 0 &&
      locale === 'en'
    ) {
      return [
        dossier.etymology.originNote,
        ...firstSymbol.paragraphs.slice(0, 1),
      ];
    }
    return story.paragraphs.slice(0, 2);
  }, [dossier, providedDossier, locale, story.paragraphs]);

  return (
    <article
      aria-label={`${t.result.certificate.eyebrow} ${t.result.dossier.coatOfArmsOf} ${familyName}`}
      className="wapenbrief-sheet relative mx-auto max-w-[820px] rounded-none border border-[#161613] bg-[#FFFFFF] p-6 text-[#161613] sm:p-11 md:p-14 print:bg-white print:p-6"
    >
      {/* Clean inner hairline frame (European archival monograph, zero flourishes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-[#D6D3CB] print:inset-2 print:border-[#D6D3CB]"
      />

      <div className="relative space-y-6 print:space-y-3.5">
        {/* Top Archival Metadata Bar */}
        <header className="wapenbrief-section">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#777777] pb-2.5 text-[10px] text-[#76746E] sm:text-[11px]">
            <span className="inline-flex items-center gap-2 uppercase tracking-[0.14em] text-[#161613]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.result.certificate.issuedBy}
            </span>
            <span className="font-mono tracking-wider text-[#76746E]">
              {t.result.dossier.referenceLabel}{' '}
              <strong className="font-normal text-[#161613]">
                {dossier.referenceId}
              </strong>
            </span>
          </div>

          <div className="mt-6 text-center print:mt-3">
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#76746E]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.result.certificate.eyebrow}
            </span>
            <h1 className="mt-2.5 font-serif text-[38px] font-normal leading-[1.06] tracking-[-0.035em] text-[#161613] sm:text-[52px] print:mt-1.5 print:text-3xl">
              {t.result.dossier.coatOfArmsOf} {familyName}
            </h1>
            {subtitleParts.length > 0 && (
              <p className="mt-1.5 font-serif text-[15px] italic text-[#76746E] sm:text-[16px] print:mt-1 print:text-xs">
                {subtitleParts.join(' · ')}
              </p>
            )}
          </div>
        </header>

        {/* Centerpiece Coat of Arms */}
        <section className="wapenbrief-section relative flex flex-col items-center py-1 print:py-0">
          <div className="flex w-full justify-center">
            {showIllustrated && aiIllustrationUrl ? (
              <>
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aiIllustrationUrl}
                  alt={`${t.result.dossier.coatOfArmsOf} ${familyName}`}
                  className="h-auto max-h-[380px] w-full max-w-[340px] bg-white object-contain mix-blend-multiply print:max-h-[82mm]"
                />
              </>
            ) : (
              <CoatOfArmsSvg
                ref={svgRef}
                config={config}
                renderMode={renderMode}
                blazonText={dossier.blazon}
                className="h-auto max-h-[380px] w-full max-w-[330px] print:max-h-[82mm]"
              />
            )}
          </div>

          {config.showMotto && ribbonMotto && (
            <div className="mt-3 text-center print:mt-1.5">
              <p className="font-serif text-[17px] font-normal uppercase tracking-[0.12em] text-[#161613] sm:text-[20px] print:text-xs">
                &ldquo;{ribbonMotto}&rdquo;
              </p>
              {hasDistinctDutchSubtitle && (
                <p className="mt-0.5 font-serif text-[14px] italic text-[#76746E] print:text-[11px]">
                  {dutchMotto}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Formal Heraldic Blazon */}
        <section className="wapenbrief-section rounded-none border border-[#D6D3CB] bg-[#F6F5F1] px-5 py-4 print:bg-white print:px-4 print:py-2.5">
          <h2 className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#76746E]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
            />
            {t.result.certificate.blazonHeading}
          </h2>
          <blockquote className="mt-2 border-l-2 border-[#161613] pl-4 font-serif text-[17px] italic leading-[25px] text-[#161613] sm:text-[19px] print:mt-1 print:text-[12.5px] print:leading-snug">
            &ldquo;{dossier.blazon}&rdquo;
          </blockquote>
        </section>

        {/* Concise Symbolism Summary */}
        <section className="wapenbrief-section space-y-2.5 print:space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D6D3CB] pb-1.5">
            <h2 className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#76746E]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {locale === 'en'
                ? 'Symbolism & Provenance'
                : 'Symboliek & Duiding'}
            </h2>
            <span className="text-[11px] text-[#76746E] print:text-[9.5px]">
              {dossier.etymology.literalMeaning}
            </span>
          </div>

          <div className="space-y-2 text-[13px] leading-[20px] text-[#76746E] print:space-y-1 print:text-[10.5px] print:leading-snug">
            {summaryParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Crisp Tincture Swatch Strip */}
        <section className="wapenbrief-section space-y-2.5 print:space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#D6D3CB] pb-1.5">
            <h2 className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#76746E]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {locale === 'en'
                ? 'Heraldic Tinctures'
                : 'Heraldische Tincturen'}
            </h2>
            <span className="text-[11px] text-[#76746E] print:text-[9.5px]">
              {usedTinctures.length}{' '}
              {locale === 'en'
                ? usedTinctures.length === 1
                  ? 'tincture'
                  : 'tinctures'
                : usedTinctures.length === 1
                  ? 'tinctuur'
                  : 'tincturen'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 print:gap-2">
            {usedTinctures.map((tincture) => (
              <div
                key={tincture.id}
                className="flex min-w-0 items-center gap-2.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-2.5 py-2 print:px-2 print:py-1.5"
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-none border border-black/15 print:h-5 print:w-5"
                  style={{ backgroundColor: tincture.hex }}
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] leading-tight text-[#161613] print:text-[10px]">
                    {locale === 'en' ? tincture.englishName : tincture.name}
                  </p>
                  <p className="truncate text-[10px] leading-tight text-[#76746E] print:text-[8.5px]">
                    {tincture.kind === 'metal'
                      ? t.result.dossier.sections.symbolism.metalBadge
                      : t.result.dossier.sections.symbolism.colourBadge}{' '}
                    ·{' '}
                    {locale === 'en'
                      ? TINCTURE_EN_COMMON[tincture.id] ?? tincture.commonName
                      : tincture.commonName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Understated Archival Colophon */}
        <footer className="wapenbrief-section flex flex-wrap items-baseline justify-between gap-3 border-t border-[#777777] pt-3.5 text-[11px] leading-[17px] text-[#76746E] print:pt-2 print:text-[8.5px] print:leading-snug">
          <p className="max-w-xl">{t.result.certificate.registrationNote}</p>
          <span className="shrink-0 font-mono text-[10px] text-[#76746E] print:text-[8.5px]">
            Armorial · {dossier.referenceId}
          </span>
        </footer>
      </div>
    </article>
  );
}
