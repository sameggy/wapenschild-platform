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
  type ExportBackground,
} from '@/lib/export';
import { buildShareUrl, generateBlazon } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';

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
  onGenerateIllustration,
  onDownloadIllustration,
  onDismissIllustrationNotice,
}: WapenbriefActionBarProps) {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);

  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const pngMenuRef = useRef<HTMLDivElement | null>(null);
  const blazon = generateBlazon(config);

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
    <div className="no-print mb-8 overflow-visible rounded-md border border-[#E5E7EB] bg-white">
      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Left: Calm 2-Tab Segmented Switcher */}
        <div
          role="tablist"
          aria-label={locale === 'en' ? 'Document view' : 'Documentweergave'}
          className="inline-flex max-w-full rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'dossier'}
            onClick={() => onViewChange('dossier')}
            className={cn(
              'rounded px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm',
              activeView === 'dossier'
                ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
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
              'rounded px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm',
              activeView === 'wapenbrief'
                ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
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
            className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
          >
            <Download className="h-3.5 w-3.5 text-[#6B7280]" />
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
              className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
            >
              {isExportingPng ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#264B96]" />
                  {locale === 'en' ? 'Exporting…' : 'Bezig…'}
                </>
              ) : (
                <>
                  <ImageDown className="h-3.5 w-3.5 text-[#6B7280]" />
                  {t.result.actions.downloadPng}
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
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
                className="absolute left-0 z-30 mt-1.5 w-56 rounded-md border border-[#E5E7EB] bg-white p-1 shadow-md sm:left-auto sm:right-0"
              >
                {pngMenuOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleDownloadPng(option.id)}
                    className="flex w-full flex-col rounded px-2.5 py-2 text-left transition-colors hover:bg-[#F8F9FB]"
                  >
                    <span className="text-xs font-medium text-[#111827]">
                      {option.label}
                    </span>
                    <span className="text-[11px] text-[#6B7280]">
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
            className="h-9 bg-[#264B96] text-xs font-medium text-white hover:bg-[#1D3B78]"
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
              'h-9 border-[#E5E7EB] text-xs font-medium transition-colors',
              linkCopied
                ? 'border-[#1F6341]/35 bg-[#1F6341]/10 text-[#1F6341]'
                : 'bg-white text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
            )}
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1F6341]" />
                {t.result.actions.linkCopied}
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#6B7280]" />
                {t.result.actions.copyLink}
              </>
            )}
          </Button>

          <Link
            href="/configurator"
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F8F9FB] hover:text-[#111827]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t.result.actions.editInStudio}
          </Link>
        </div>
      </div>

      {/* Quiet Editorial AI & Illustrated Edition Sub-Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E5E7EB] bg-[#F8F9FB]/75 px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!isEnriched && (
            <button
              type="button"
              onClick={onEnrichDossier}
              disabled={isEnriching}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] transition-colors hover:border-[#264B96]/40 hover:text-[#264B96] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEnriching ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#264B96]" />
                  <span>{t.result.actions.enrichingWithAi}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#264B96]" />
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
            <span className="inline-flex items-center gap-1.5 text-xs text-[#4B5563]">
              <Check className="h-3.5 w-3.5 text-[#1F6341]" />
              <span>{t.result.actions.aiEnrichedBadge}</span>
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!hasIllustration ? (
            <button
              type="button"
              onClick={onGenerateIllustration}
              disabled={isIllustrating}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#264B96]/30 bg-white px-3 text-xs font-medium text-[#264B96] transition-colors hover:border-[#264B96] hover:bg-[#EEF2FA]/60 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isIllustrating ? (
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
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] transition-colors hover:border-[#264B96]/40 hover:text-[#264B96]"
            >
              <Download className="h-3.5 w-3.5 text-[#264B96]" />
              <span>{t.result.actions.downloadIllustration}</span>
            </button>
          )}
        </div>
      </div>

      {/* Calm Inline Notices */}
      {(exportError || illustrationNotice || enrichNotice) && (
        <div className="space-y-2 border-t border-[#E5E7EB] px-4 py-2.5">
          {exportError && (
            <p className="rounded border border-[#A6262C]/30 bg-red-50 px-3 py-2 text-xs text-[#A6262C]">
              {exportError}
            </p>
          )}

          {illustrationNotice && (
            <div className="flex items-center justify-between gap-2 rounded border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-xs text-[#4B5563]">
              <span>{illustrationNotice}</span>
              <button
                type="button"
                onClick={onDismissIllustrationNotice}
                aria-label={locale === 'en' ? 'Dismiss' : 'Sluit'}
                className="shrink-0 rounded p-0.5 text-[#6B7280] hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {enrichNotice && (
            <div className="flex items-center justify-between gap-2 rounded border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-xs text-[#4B5563]">
              <span>{enrichNotice}</span>
              <button
                type="button"
                onClick={onDismissEnrichNotice}
                aria-label={locale === 'en' ? 'Dismiss' : 'Sluit'}
                className="shrink-0 rounded p-0.5 text-[#6B7280] hover:text-[#111827]"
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
