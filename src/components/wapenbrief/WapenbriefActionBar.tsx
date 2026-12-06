'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  Download,
  ImageDown,
  Loader2,
  Palette,
  Printer,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  downloadCoatOfArmsPng,
  downloadCoatOfArmsSvg,
  serializeCoatOfArmsSvg,
  type ExportBackground,
} from '@/lib/export';
import { buildShareUrl, generateBlazon } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import { cn } from '@/lib/utils';

const REFERENCE_SNAPSHOT_WIDTH = 768;
const REFERENCE_SNAPSHOT_HEIGHT = 890;

/**
 * Captures a crisp 768×890 white-background PNG data URL of the mounted
 * <CoatOfArmsSvg /> to guide the AI Illustrated Edition 1:1.
 * Gracefully returns undefined if canvas/image rendering is unavailable.
 */
async function captureReferencePngDataUrl(
  svgElement: SVGSVGElement | null,
  config: CoatOfArmsConfig,
  blazon?: string
): Promise<string | undefined> {
  if (!svgElement || typeof document === 'undefined') return undefined;
  try {
    const svgString = serializeCoatOfArmsSvg(svgElement, config, blazon);
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Reference SVG load failed'));
      image.src = svgDataUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = REFERENCE_SNAPSHOT_WIDTH;
    canvas.height = REFERENCE_SNAPSHOT_HEIGHT;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, REFERENCE_SNAPSHOT_WIDTH, REFERENCE_SNAPSHOT_HEIGHT);

    const pad = 0.05;
    const availW = REFERENCE_SNAPSHOT_WIDTH * (1 - pad * 2);
    const availH = REFERENCE_SNAPSHOT_HEIGHT * (1 - pad * 2);
    const svgAspect = 500 / 580;

    let drawW = availW;
    let drawH = drawW / svgAspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * svgAspect;
    }

    const drawX = (REFERENCE_SNAPSHOT_WIDTH - drawW) / 2;
    const drawY = (REFERENCE_SNAPSHOT_HEIGHT - drawH) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl.startsWith('data:image/') ? dataUrl : undefined;
  } catch {
    return undefined;
  }
}

export type ResultViewTab = 'dossier' | 'wapenbrief';

export interface WapenbriefActionBarProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  activeView: ResultViewTab;
  onViewChange: (view: ResultViewTab) => void;
  isEnriching: boolean;
  isEnriched: boolean;
  enrichNotice: string | null;
  onEnrichDossier: () => void;
  onDismissEnrichNotice: () => void;
  isIllustrating: boolean;
  hasIllustration: boolean;
  illustrationNotice: string | null;
  onGenerateIllustration: () => void;
  onDownloadIllustration: () => void;
  onDismissIllustrationNotice: () => void;
}

export function WapenbriefActionBar({
  svgRef,
  activeView,
  onViewChange,
  isEnriching,
  isEnriched,
  enrichNotice,
  onEnrichDossier,
  onDismissEnrichNotice,
  isIllustrating,
  hasIllustration,
  illustrationNotice,
  onDownloadIllustration,
  onDismissIllustrationNotice,
}: WapenbriefActionBarProps) {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);
  const setAiIllustrationUrl = useDesignStore((s) => s.setAiIllustrationUrl);

  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [localIllustrating, setLocalIllustrating] = useState(false);
  const [localIllustrationNotice, setLocalIllustrationNotice] = useState<
    string | null
  >(null);

  const pngMenuRef = useRef<HTMLDivElement | null>(null);
  const blazon = generateBlazon(config, locale);
  const effectiveIsIllustrating = isIllustrating || localIllustrating;
  const effectiveIllustrationNotice =
    localIllustrationNotice ?? illustrationNotice;

  const handleGenerateIllustratedEdition = async () => {
    if (effectiveIsIllustrating) return;
    setLocalIllustrating(true);
    setLocalIllustrationNotice(null);
    onDismissIllustrationNotice();

    try {
      const referenceImageDataUrl = await captureReferencePngDataUrl(
        svgRef.current,
        config,
        blazon
      );

      const response = await fetch('/api/ai/illustrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          blazon,
          locale,
          ...(referenceImageDataUrl ? { referenceImageDataUrl } : {}),
        }),
      });

      const data = (await response.json()) as {
        imageUrl?: string | null;
        latinMotto?: string | null;
        error?: string;
        source?: 'ai' | 'unavailable';
      };

      if (response.ok && data.source === 'ai' && data.imageUrl) {
        if (data.latinMotto && !config.mottoLatin?.trim()) {
          updateConfig(
            { mottoLatin: data.latinMotto },
            { recordHistory: false }
          );
        }
        // Set illustration URL after updateConfig so it is not cleared by config update
        setAiIllustrationUrl(data.imageUrl);
      } else {
        setLocalIllustrationNotice(
          data.error ||
            (locale === 'en'
              ? 'The AI Illustrated Edition is currently unavailable. Your crisp vector coat of arms remains ready for print and download.'
              : 'De geïllustreerde editie is momenteel niet beschikbaar. Uw scherpe vectorwapen blijft direct klaar voor druk en download.')
        );
      }
    } catch {
      setLocalIllustrationNotice(
        locale === 'en'
          ? 'Could not generate the Illustrated Edition right now. Please try again shortly.'
          : 'Kon de geïllustreerde editie nu niet genereren. Probeer het later opnieuw.'
      );
    } finally {
      setLocalIllustrating(false);
    }
  };

  const pngMenuOptions: {
    id: ExportBackground;
    label: string;
    hint: string;
  }[] = [
    {
      id: 'white',
      label: locale === 'en' ? 'White background' : 'Witte achtergrond',
      hint:
        locale === 'en'
          ? 'For documents & print'
          : 'Voor documenten & druk',
    },
    {
      id: 'transparent',
      label: locale === 'en' ? 'Transparent' : 'Transparant',
      hint: locale === 'en' ? 'No background' : 'Zonder achtergrond',
    },
    {
      id: 'dark',
      label: locale === 'en' ? 'Dark slate' : 'Donkere achtergrond',
      hint: locale === 'en' ? 'Midnight archival' : 'Nachtblauw archief',
    },
  ];

  useEffect(() => {
    if (!pngMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        pngMenuRef.current &&
        !pngMenuRef.current.contains(event.target as Node)
      ) {
        setPngMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPngMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [pngMenuOpen]);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    setExportError(null);
    try {
      downloadCoatOfArmsSvg(svgRef.current, config, blazon);
    } catch {
      setExportError(
        locale === 'en'
          ? 'Could not generate the vector SVG file.'
          : 'Kon het vectorbestand (SVG) niet aanmaken.'
      );
    }
  };

  const handleDownloadPng = async (background: ExportBackground) => {
    if (!svgRef.current || isExportingPng) return;
    setPngMenuOpen(false);
    setIsExportingPng(true);
    setExportError(null);
    try {
      await downloadCoatOfArmsPng(svgRef.current, config, {
        background,
        width: 2048,
        height: 2400,
        blazon,
      });
    } catch {
      setExportError(
        locale === 'en'
          ? 'Could not generate the high-resolution PNG. Please try another background or download SVG.'
          : 'Kon de hoge-resolutie PNG niet aanmaken. Probeer een andere achtergrond of download de SVG.'
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl(config);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    }
  };

  return (
    <div className="no-print mb-8 overflow-visible rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        {/* Left: Crisp 2-Tab Hairline Switcher */}
        <div
          role="tablist"
          aria-label={locale === 'en' ? 'Document view' : 'Documentweergave'}
          className="inline-flex max-w-full rounded-none border border-[#D6D3CB] bg-[#F6F5F1]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'dossier'}
            onClick={() => onViewChange('dossier')}
            className={cn(
              'cursor-pointer rounded-none px-3.5 py-1.5 text-[12px] font-normal transition-colors sm:px-4',
              activeView === 'dossier'
                ? 'bg-[#161613] text-white'
                : 'text-[#76746E] hover:text-[#161613]'
            )}
          >
            {t.result.tabs.dossier}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'wapenbrief'}
            onClick={() => onViewChange('wapenbrief')}
            className={cn(
              'cursor-pointer rounded-none px-3.5 py-1.5 text-[12px] font-normal transition-colors sm:px-4',
              activeView === 'wapenbrief'
                ? 'bg-[#161613] text-white'
                : 'text-[#76746E] hover:text-[#161613]'
            )}
          >
            {t.result.tabs.certificate}
          </button>
        </div>

        {/* Right: Quiet Uncluttered Export & Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadSvg}
            className="h-9 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
          >
            <Download className="h-3.5 w-3.5 text-[#76746E]" />
            {t.result.actions.downloadSvg}
          </Button>

          {/* PNG Dropdown */}
          <div ref={pngMenuRef} className="relative">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isExportingPng}
              aria-haspopup="menu"
              aria-expanded={pngMenuOpen}
              onClick={() => setPngMenuOpen((prev) => !prev)}
              className="h-9 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
            >
              {isExportingPng ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#161613]" />
                  {locale === 'en' ? 'Exporting…' : 'Bezig…'}
                </>
              ) : (
                <>
                  <ImageDown className="h-3.5 w-3.5 text-[#76746E]" />
                  {t.result.actions.downloadPng}
                  <ChevronDown className="h-3.5 w-3.5 text-[#76746E]" />
                </>
              )}
            </Button>

            {pngMenuOpen && (
              <div
                role="menu"
                aria-label={
                  locale === 'en'
                    ? 'Select PNG background'
                    : 'Kies PNG-achtergrond'
                }
                className="absolute left-0 z-30 mt-1.5 w-56 rounded-none border border-[#161613] bg-[#FFFFFF] p-1 sm:left-auto sm:right-0"
              >
                {pngMenuOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleDownloadPng(option.id)}
                    className="flex w-full cursor-pointer flex-col rounded-none px-2.5 py-2 text-left transition-colors hover:bg-[#EEEDE8]"
                  >
                    <span className="text-[12px] text-[#161613]">
                      {option.label}
                    </span>
                    <span className="text-[11px] text-[#76746E]">
                      {option.hint} · 2048px
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handlePrint}
            className="h-9 rounded-none bg-[#161613] text-[12px] font-normal text-white hover:bg-[#333333]"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.result.actions.printPdf}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyShareLink}
            className={cn(
              'h-9 rounded-none border text-[12px] font-normal transition-colors',
              linkCopied
                ? 'border-[#161613] bg-[#EEEDE8] text-[#161613]'
                : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]'
            )}
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1F6341]" />
                {t.result.actions.linkCopied}
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#76746E]" />
                {t.result.actions.copyLink}
              </>
            )}
          </Button>

          <Link
            href="/configurator"
            className="inline-flex h-9 items-center gap-1.5 rounded-none px-2.5 text-[12px] font-normal text-[#76746E] transition-colors hover:bg-[#EEEDE8] hover:text-[#161613]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t.result.actions.editInStudio}
          </Link>
        </div>
      </div>

      {/* Quiet Editorial AI & Illustrated Edition Sub-Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D6D3CB] bg-[#F6F5F1] px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!isEnriched && (
            <button
              type="button"
              onClick={onEnrichDossier}
              disabled={isEnriching}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEnriching ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#161613]" />
                  <span>{t.result.actions.enrichingWithAi}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#B5362B]" />
                  <span>
                    {locale === 'en'
                      ? 'Enrich story with AI'
                      : 'Verrijk verhaal met AI'}
                  </span>
                </>
              )}
            </button>
          )}

          {isEnriched && (
            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#76746E]">
              <Check className="h-3.5 w-3.5 text-[#1F6341]" />
              <span>{t.result.actions.aiEnrichedBadge}</span>
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!hasIllustration ? (
            <button
              type="button"
              onClick={handleGenerateIllustratedEdition}
              disabled={effectiveIsIllustrating}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-none border border-[#161613] bg-[#FFFFFF] px-3 text-[12px] font-normal text-[#161613] transition-colors hover:bg-[#161613] hover:text-white disabled:cursor-not-allowed disabled:opacity-65"
            >
              {effectiveIsIllustrating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.result.actions.generatingIllustration}</span>
                </>
              ) : (
                <>
                  <Palette className="h-3.5 w-3.5" />
                  <span>{t.result.actions.generateIllustration}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDownloadIllustration}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-none border border-[#161613] bg-[#FFFFFF] px-3 text-[12px] font-normal text-[#161613] transition-colors hover:bg-[#161613] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.result.actions.downloadIllustration}</span>
            </button>
          )}
        </div>
      </div>

      {/* Calm Inline Notices */}
      {(exportError || effectiveIllustrationNotice || enrichNotice) && (
        <div className="space-y-2 border-t border-[#D6D3CB] px-4 py-2.5 sm:px-5">
          {exportError && (
            <p className="rounded-none border border-[#B5362B] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#B5362B]">
              {exportError}
            </p>
          )}

          {effectiveIllustrationNotice && (
            <div className="flex items-center justify-between gap-2 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-3 py-2 text-[12px] text-[#161613]">
              <span>{effectiveIllustrationNotice}</span>
              <button
                type="button"
                onClick={() => {
                  setLocalIllustrationNotice(null);
                  onDismissIllustrationNotice();
                }}
                aria-label={locale === 'en' ? 'Dismiss' : 'Sluit'}
                className="shrink-0 cursor-pointer rounded-none p-0.5 text-[#76746E] hover:text-[#161613]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {enrichNotice && (
            <div className="flex items-center justify-between gap-2 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-3 py-2 text-[12px] text-[#161613]">
              <span>{enrichNotice}</span>
              <button
                type="button"
                onClick={onDismissEnrichNotice}
                aria-label={locale === 'en' ? 'Dismiss' : 'Sluit'}
                className="shrink-0 cursor-pointer rounded-none p-0.5 text-[#76746E] hover:text-[#161613]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
