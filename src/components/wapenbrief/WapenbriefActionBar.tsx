'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Compass,
  Download,
  ImageDown,
  Loader2,
  Printer,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  downloadCoatOfArmsPng,
  downloadCoatOfArmsSvg,
  type ExportBackground,
} from '@/lib/export';
import { buildShareUrl, generateBlazon } from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import type { RenderMode } from '@/types/heraldry';
import { cn } from '@/lib/utils';

export interface WapenbriefActionBarProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
}

const PNG_BACKGROUNDS: { id: ExportBackground; label: string }[] = [
  { id: 'parchment', label: 'Perkament' },
  { id: 'transparent', label: 'Transparant' },
  { id: 'dark', label: 'Donker archief' },
];

const RENDER_MODES: { id: RenderMode; label: string }[] = [
  { id: 'color', label: 'Kleur' },
  { id: 'seal-gold', label: 'Gouden zegelring' },
  { id: 'seal-ink', label: 'Kopergravure' },
];

export function WapenbriefActionBar({ svgRef }: WapenbriefActionBarProps) {
  const config = useDesignStore((s) => s.config);
  const renderMode = useDesignStore((s) => s.renderMode);
  const setRenderMode = useDesignStore((s) => s.setRenderMode);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);

  const [pngBackground, setPngBackground] =
    useState<ExportBackground>('parchment');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const blazon = generateBlazon(config);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    setExportError(null);
    try {
      downloadCoatOfArmsSvg(svgRef.current, config, blazon);
    } catch {
      setExportError('Kon het vectorbestand (SVG) niet aanmaken.');
    }
  };

  const handleDownloadPng = async () => {
    if (!svgRef.current || isExportingPng) return;
    setIsExportingPng(true);
    setExportError(null);
    try {
      await downloadCoatOfArmsPng(svgRef.current, config, {
        background: pngBackground,
        width: 2048,
        height: 2400,
        blazon,
      });
    } catch {
      setExportError(
        'Kon de hoge-resolutie PNG niet aanmaken. Probeer eventueel een andere achtergrond of download de SVG.'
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

  const handleSaveCrest = () => {
    saveCurrentCrest();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="no-print archival-card mb-8 rounded-xl p-4 sm:p-5">
      {/* Top Row: Primary Export & Certificate Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Vector SVG Download */}
          <Button
            type="button"
            onClick={handleDownloadSvg}
            className="h-10 bg-burgundy text-xs font-semibold text-parchment shadow-xs hover:bg-burgundy-hover sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Download Vector SVG
          </Button>

          {/* High-Res PNG Download + Background Choice */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-hairline bg-parchment/75 p-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isExportingPng}
              onClick={handleDownloadPng}
              className="h-8 border-hairline bg-ivory text-xs font-semibold text-ink hover:border-gold hover:bg-parchment"
            >
              {isExportingPng ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-burgundy" />
                  Bezig (2048px)…
                </>
              ) : (
                <>
                  <ImageDown className="h-3.5 w-3.5 text-gold" />
                  Download PNG
                </>
              )}
            </Button>

            <div
              role="group"
              aria-label="PNG achtergrond"
              className="inline-flex items-center gap-0.5 px-0.5"
            >
              {PNG_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setPngBackground(bg.id)}
                  className={cn(
                    'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
                    pngBackground === bg.id
                      ? 'bg-navy text-parchment'
                      : 'text-ink-muted hover:bg-ivory hover:text-ink'
                  )}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Print / Save as PDF */}
          <Button
            type="button"
            variant="outline"
            onClick={handlePrint}
            className="h-10 border-gold/60 bg-ivory text-xs font-semibold text-ink hover:border-gold hover:bg-parchment sm:text-sm"
          >
            <Printer className="h-4 w-4 text-gold" />
            Druk Wapenbrief af / PDF
          </Button>
        </div>

        {/* Share & Bookmark */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyShareLink}
            className={cn(
              'h-9 border-hairline text-xs font-medium transition-colors',
              linkCopied
                ? 'border-emerald-600/40 bg-emerald-50 text-emerald-800'
                : 'bg-ivory text-ink hover:border-gold hover:bg-parchment'
            )}
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Link gekopieerd!
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-gold" />
                Kopieer deellink
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSaveCrest}
            className={cn(
              'h-9 border-hairline text-xs font-medium transition-colors',
              savedToast
                ? 'border-emerald-600/40 bg-emerald-50 text-emerald-800'
                : 'bg-ivory text-ink hover:border-gold hover:bg-parchment'
            )}
          >
            {savedToast ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-emerald-700" />
                Bewaard!
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5 text-ink-muted" />
                Bewaar
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Bottom Row: Render Mode Switcher & Secondary Navigation */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline/80 pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Uitvoering voor afdruk &amp; export
          </span>
          <div
            role="group"
            aria-label="Weergavemodus voor Wapenbrief en export"
            className="inline-flex rounded-lg border border-hairline bg-parchment/80 p-0.5"
          >
            {RENDER_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setRenderMode(mode.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                  renderMode === mode.id
                    ? 'bg-ivory text-ink shadow-xs ring-1 ring-hairline'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 border-hairline bg-ivory text-xs font-medium text-ink hover:border-gold hover:bg-parchment"
          >
            <Link href="/configurator">
              <SlidersHorizontal className="h-3.5 w-3.5 text-gold" />
              Verder verfijnen in Studio
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 border-hairline bg-ivory text-xs font-medium text-ink hover:border-gold hover:bg-parchment"
          >
            <Link href="/wizard">
              <Compass className="h-3.5 w-3.5 text-gold" />
              Nieuwe vragenlijst
            </Link>
          </Button>
        </div>
      </div>

      {exportError && (
        <p className="mt-3 rounded-md border border-burgundy/30 bg-red-50 px-3 py-2 text-xs text-burgundy">
          {exportError}
        </p>
      )}
    </div>
  );
}
