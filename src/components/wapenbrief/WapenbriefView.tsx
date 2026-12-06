'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Link2,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ProductShowcaseStrip } from '@/components/shop';
import { decodeCrestFromParam, validateCoatOfArms } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import type { DossierData, RenderMode } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import {
  WapenbriefActionBar,
  type ResultViewTab,
} from './WapenbriefActionBar';
import {
  WapendossierView,
  type ArtworkEditionView,
} from './WapendossierView';
import { WapenbriefSheet } from './WapenbriefSheet';
import {
  buildMergedDossier,
  downloadIllustrationImage,
} from './dossierMerge';

export function WapenbriefView() {
  const searchParams = useSearchParams();
  const wParam = searchParams.get('w');
  const { locale, t } = useLocale();

  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const renderMode = useDesignStore((s) => s.renderMode);
  const setRenderMode = useDesignStore((s) => s.setRenderMode);
  const loadFromShareParam = useDesignStore((s) => s.loadFromShareParam);
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);

  // Hybrid OpenRouter AI state from designStore
  const setAiLocale = useDesignStore((s) => s.setAiLocale);
  const aiEtymology = useDesignStore((s) => s.aiEtymology);
  const aiDossierOverrides = useDesignStore((s) => s.aiDossierOverrides);
  const aiDossierLocale = useDesignStore((s) => s.aiDossierLocale);
  const setAiDossierOverrides = useDesignStore((s) => s.setAiDossierOverrides);
  const aiIllustrationUrl = useDesignStore((s) => s.aiIllustrationUrl);
  const setAiIllustrationUrl = useDesignStore((s) => s.setAiIllustrationUrl);

  useEffect(() => {
    setAiLocale(locale);
  }, [locale, setAiLocale]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const appliedParamRef = useRef<string | null>(null);

  const [activeView, setActiveView] = useState<ResultViewTab>('dossier');
  const [artworkView, setArtworkView] =
    useState<ArtworkEditionView>('illustrated');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const [isEnriching, setIsEnriching] = useState(false);
  const [enrichNotice, setEnrichNotice] = useState<string | null>(null);

  const [isIllustrating, setIsIllustrating] = useState(false);
  const [illustrationNotice, setIllustrationNotice] = useState<string | null>(
    null
  );

  const hasValidShareParam = useMemo(
    () => Boolean(decodeCrestFromParam(wParam)),
    [wParam]
  );
  const sharedBanner = hasValidShareParam && !bannerDismissed;

  // Restore exact crest immediately from ?w=... share URL
  useEffect(() => {
    if (!wParam || appliedParamRef.current === wParam) return;
    appliedParamRef.current = wParam;
    loadFromShareParam(wParam);
  }, [wParam, loadFromShareParam]);

  const dossier = useMemo(
    () =>
      buildMergedDossier({
        config,
        surveyAnswers,
        locale,
        aiEtymology,
        aiDossierOverrides,
        aiDossierLocale,
      }),
    [config, surveyAnswers, locale, aiEtymology, aiDossierOverrides, aiDossierLocale]
  );

  const validation = validateCoatOfArms(config, locale);
  const fallbackFamily = locale === 'en' ? 'Your Family' : 'Uw Familie';
  const familyName = config.familyName.trim() || fallbackFamily;
  const effectiveArtworkView: ArtworkEditionView = aiIllustrationUrl
    ? artworkView
    : 'vector';
  const isEnriched = Boolean(aiDossierOverrides && aiDossierLocale === locale);

  const renderModes: { id: RenderMode; label: string }[] = [
    { id: 'color', label: t.result.actions.renderColor },
    { id: 'seal-gold', label: t.result.actions.renderGold },
    { id: 'seal-ink', label: t.result.actions.renderInk },
  ];

  const handleSave = () => {
    saveCurrentCrest();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  const handleEnrichDossier = async () => {
    if (isEnriching || isEnriched) return;
    setIsEnriching(true);
    setEnrichNotice(null);
    try {
      const response = await fetch('/api/ai/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          answers: surveyAnswers,
          locale,
        }),
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      const data = (await response.json()) as {
        overrides?: Partial<DossierData> | null;
        source?: 'openrouter' | 'local';
      };

      if (data.overrides && data.source === 'openrouter') {
        setAiDossierOverrides(data.overrides, locale);
      } else {
        setEnrichNotice(
          locale === 'en'
            ? 'AI editorial enrichment is not configured on this server — showing our complete archival dossier.'
            : 'AI-redactie is momenteel niet geconfigureerd op deze server — u bekijkt het volledige archiefdossier.'
        );
      }
    } catch {
      setEnrichNotice(
        locale === 'en'
          ? 'Could not reach the editorial service right now. Your complete archival dossier remains available.'
          : 'De redactieservice is momenteel niet bereikbaar. Uw volledige archiefdossier blijft beschikbaar.'
      );
    } finally {
      setIsEnriching(false);
    }
  };

  const handleGenerateIllustration = async () => {
    if (isIllustrating) return;
    setIsIllustrating(true);
    setIllustrationNotice(null);
    try {
      const response = await fetch('/api/ai/illustrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          blazon: dossier.blazon,
          locale,
        }),
      });

      const data = (await response.json()) as {
        imageUrl?: string | null;
        error?: string;
        source?: 'ai' | 'unavailable';
      };

      if (response.ok && data.source === 'ai' && data.imageUrl) {
        setAiIllustrationUrl(data.imageUrl);
        setArtworkView('illustrated');
      } else {
        setIllustrationNotice(
          data.error ||
            (locale === 'en'
              ? 'The AI Illustrated Edition is currently unavailable. Your crisp vector coat of arms remains ready for print and download.'
              : 'De geïllustreerde editie is momenteel niet beschikbaar. Uw scherpe vectorwapen blijft direct klaar voor druk en download.')
        );
      }
    } catch {
      setIllustrationNotice(
        locale === 'en'
          ? 'Could not generate the Illustrated Edition right now. Please try again shortly.'
          : 'Kon de geïllustreerde editie nu niet genereren. Probeer het later opnieuw.'
      );
    } finally {
      setIsIllustrating(false);
    }
  };

  const handleDownloadIllustration = () => {
    if (!aiIllustrationUrl) return;
    void downloadIllustrationImage(aiIllustrationUrl, config.familyName);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F5F1] pt-6 text-[#161613] sm:pt-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Shared URL confirmation banner (screen only) */}
        {sharedBanner && (
          <div className="no-print mb-5 flex items-center justify-between gap-3 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-4 py-2.5 text-[12px] text-[#161613]">
            <div className="flex min-w-0 items-center gap-2">
              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#161613]" />
              <span className="leading-relaxed">
                {locale === 'en' ? (
                  <>
                    Shared coat of arms for{' '}
                    <strong className="font-normal underline underline-offset-2">
                      {familyName}
                    </strong>{' '}
                    loaded. Print, download, or{' '}
                    <Link
                      href="/configurator"
                      className="text-[#161613] underline underline-offset-4 hover:text-[#333333]"
                    >
                      refine it in the Studio
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Gedeeld familiewapen voor{' '}
                    <strong className="font-normal underline underline-offset-2">
                      {familyName}
                    </strong>{' '}
                    geladen. U kunt dit dossier afdrukken, downloaden of{' '}
                    <Link
                      href="/configurator"
                      className="text-[#161613] underline underline-offset-4 hover:text-[#333333]"
                    >
                      verder bewerken in de Studio
                    </Link>
                    .
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label={locale === 'en' ? 'Dismiss notice' : 'Sluit melding'}
              className="shrink-0 cursor-pointer rounded-none p-1 text-[#76746E] transition-colors hover:bg-[#FFFFFF] hover:text-[#161613]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Non-blocking heraldic contrast warning */}
        {!validation.isValid && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#B5362B] bg-[#FFFFFF] px-4 py-3 text-[12px] text-[#161613]">
            <div className="flex min-w-0 items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B5362B]" />
              <div className="min-w-0">
                <p className="text-[#B5362B]">
                  {locale === 'en'
                    ? `Note: this composition currently breaks the rule of tincture (${validation.score}/100).`
                    : `Let op: dit ontwerp schendt momenteel de heraldische kleurenregel (${validation.score}/100).`}
                </p>
                <p className="mt-0.5 text-[#76746E]">
                  {locale === 'en'
                    ? 'You can still download as is, or restore valid heraldic contrast in one click.'
                    : 'U kunt gewoon downloaden, of het contrast eerst met één klik herstellen.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="cursor-pointer rounded-none bg-[#161613] px-3 py-1.5 text-[12px] font-normal text-white transition-colors hover:bg-[#333333]"
              >
                {t.studio.toolbar.autoFix}
              </button>
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8]"
              >
                <SlidersHorizontal className="h-3 w-3" />
                {t.nav.studio}
              </Link>
            </div>
          </div>
        )}

        {validation.isValid && validation.status === 'warning' && (
          <div className="no-print mb-5 flex items-center gap-2 rounded-none border border-amber-700/35 bg-[#FFFFFF] px-4 py-2.5 text-[12px] text-[#161613]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {locale === 'en' ? (
                <>
                  Heraldically sound ({validation.score}/100). Visit the{' '}
                  <Link
                    href="/configurator"
                    className="underline underline-offset-4"
                  >
                    Heraldic Coach in the Studio
                  </Link>{' '}
                  for a tip on clarity and restraint.
                </>
              ) : (
                <>
                  Heraldisch geldig ({validation.score}/100). Bekijk eventueel de{' '}
                  <Link
                    href="/configurator"
                    className="underline underline-offset-4"
                  >
                    Heraldische Coach in de Studio
                  </Link>{' '}
                  voor een tip rond eenvoud en leesbaarheid.
                </>
              )}
            </span>
          </div>
        )}

        {/* Calm Minimal Action Bar with AI Enrich & AI Illustrated Edition */}
        <WapenbriefActionBar
          svgRef={svgRef}
          activeView={activeView}
          onViewChange={setActiveView}
          isEnriching={isEnriching}
          isEnriched={isEnriched}
          enrichNotice={enrichNotice}
          onEnrichDossier={handleEnrichDossier}
          onDismissEnrichNotice={() => setEnrichNotice(null)}
          isIllustrating={isIllustrating}
          hasIllustration={Boolean(aiIllustrationUrl)}
          illustrationNotice={illustrationNotice}
          onGenerateIllustration={handleGenerateIllustration}
          onDownloadIllustration={handleDownloadIllustration}
          onDismissIllustrationNotice={() => setIllustrationNotice(null)}
        />

        {/* Quiet Render Mode + Bookmark Utility Strip when in Certificate (A4) view */}
        {activeView === 'wapenbrief' && (
          <div className="no-print mx-auto mb-5 flex max-w-[820px] flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
                {t.studio.toolbar.renderModeLabel}
              </span>
              <div
                role="group"
                aria-label={t.studio.toolbar.renderModeLabel}
                className="inline-flex rounded-none border border-[#D6D3CB] bg-[#FFFFFF]"
              >
                {renderModes.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setRenderMode(mode.id)}
                    className={cn(
                      'cursor-pointer rounded-none px-2.5 py-1 text-[11px] font-normal transition-colors',
                      renderMode === mode.id
                        ? 'bg-[#161613] text-white'
                        : 'text-[#76746E] hover:text-[#161613]'
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-none border px-3 py-1 text-[12px] font-normal transition-colors',
                savedToast
                  ? 'border-[#161613] bg-[#EEEDE8] text-[#161613]'
                  : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]'
              )}
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#161613]" />
                  {locale === 'en' ? 'Saved in browser' : 'Bewaard in browser'}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#76746E]" />
                  {locale === 'en' ? 'Save design' : 'Bewaar ontwerp'}
                </>
              )}
            </button>
          </div>
        )}

        {/* Active Document View */}
        {activeView === 'dossier' ? (
          <WapendossierView
            config={config}
            surveyAnswers={surveyAnswers}
            renderMode={renderMode}
            svgRef={svgRef}
            dossier={dossier}
            aiIllustrationUrl={aiIllustrationUrl}
            artworkView={effectiveArtworkView}
            onArtworkViewChange={setArtworkView}
            onDownloadIllustration={handleDownloadIllustration}
          />
        ) : (
          <WapenbriefSheet
            config={config}
            surveyAnswers={surveyAnswers}
            renderMode={renderMode}
            svgRef={svgRef}
            dossier={dossier}
            aiIllustrationUrl={aiIllustrationUrl}
            artworkView={effectiveArtworkView}
          />
        )}
      </div>

      {/* Heirloom Product Showcase Strip (screen only — .no-print built into component) */}
      <ProductShowcaseStrip
        variant="result"
        config={config}
        illustratedImageUrl={aiIllustrationUrl}
        className="mt-16"
      />
    </div>
  );
}
