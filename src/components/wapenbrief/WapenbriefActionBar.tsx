'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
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
import { cn } from '@/lib/utils';

export type ResultViewTab = 'dossier' | 'wapenbrief';

export interface WapenbriefActionBarProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  activeView: ResultViewTab;
  onViewChange: (view: ResultViewTab) => void;
}

const PNG_MENU_OPTIONS: {
  id: ExportBackground;
  label: string;
  hint: string;
}[] = [
  { id: 'white', label: 'Witte achtergrond', hint: 'Voor documenten & druk' },
  { id: 'transparent', label: 'Transparant', hint: 'Zonder achtergrond' },
  { id: 'dark', label: 'Donkere achtergrond', hint: 'Nachtblauw archief' },
];

export function WapenbriefActionBar({
  svgRef,
  activeView,
  onViewChange,
}: WapenbriefActionBarProps) {
  const config = useDesignStore((s) => s.config);

  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const pngMenuRef = useRef<HTMLDivElement | null>(null);
  const blazon = generateBlazon(config);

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
      setExportError('Kon het vectorbestand (SVG) niet aanmaken.');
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
        'Kon de hoge-resolutie PNG niet aanmaken. Probeer een andere achtergrond of download de SVG.'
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
    <div className="no-print mb-8 rounded-md border border-[#E5E7EB] bg-white px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Calm 2-Tab Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Documentweergave"
          className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'dossier'}
            onClick={() => onViewChange('dossier')}
            className={cn(
              'rounded px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
              activeView === 'dossier'
                ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
            )}
          >
            Wapendossier
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'wapenbrief'}
            onClick={() => onViewChange('wapenbrief')}
            className={cn(
              'rounded px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
              activeView === 'wapenbrief'
                ? 'bg-white text-[#264B96] shadow-2xs ring-1 ring-[#E5E7EB]'
                : 'text-[#4B5563] hover:text-[#111827]'
            )}
          >
            Wapenbrief (A4)
          </button>
        </div>

        {/* Right: Quiet Uncluttered Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadSvg}
            className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
          >
            <Download className="h-3.5 w-3.5 text-[#6B7280]" />
            Download SVG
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
                  Bezig…
                </>
              ) : (
                <>
                  <ImageDown className="h-3.5 w-3.5 text-[#6B7280]" />
                  Download PNG
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
                </>
              )}
            </Button>

            {pngMenuOpen && (
              <div
                role="menu"
                aria-label="Kies PNG-achtergrond"
                className="absolute right-0 z-30 mt-1.5 w-56 rounded-md border border-[#E5E7EB] bg-white p-1 shadow-md"
              >
                {PNG_MENU_OPTIONS.map((option) => (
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
            Afdrukken / PDF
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
                Gekopieerd
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#6B7280]" />
                Deel link
              </>
            )}
          </Button>

          <Link
            href="/configurator"
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F8F9FB] hover:text-[#111827]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Studio
          </Link>
        </div>
      </div>

      {exportError && (
        <p className="mt-3 rounded border border-[#A6262C]/30 bg-red-50 px-3 py-2 text-xs text-[#A6262C]">
          {exportError}
        </p>
      )}
    </div>
  );
}
