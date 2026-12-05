'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Compass, Link2, Share2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildShareUrl, decodeCrestFromParam } from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import { StudioCanvas } from './StudioCanvas';
import { StudioControlPanel, type StudioTabId } from './StudioControlPanel';

export function StudioWorkspace() {
  const searchParams = useSearchParams();
  const wParam = searchParams.get('w');

  const config = useDesignStore((s) => s.config);
  const loadFromShareParam = useDesignStore((s) => s.loadFromShareParam);
  const undo = useDesignStore((s) => s.undo);
  const redo = useDesignStore((s) => s.redo);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const appliedParamRef = useRef<string | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTabId>('shield');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const hasValidShareParam = useMemo(
    () => Boolean(decodeCrestFromParam(wParam)),
    [wParam]
  );
  const sharedLoadedBanner = hasValidShareParam && !bannerDismissed;

  // Restore coat of arms from ?w=... share param on mount
  useEffect(() => {
    if (!wParam || appliedParamRef.current === wParam) return;
    appliedParamRef.current = wParam;
    loadFromShareParam(wParam);
  }, [wParam, loadFromShareParam]);

  // Keyboard shortcuts for Undo / Redo (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, Cmd/Ctrl+Y)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'y'
      ) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleCopyStudioLink = async () => {
    const url = buildShareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2400);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2400);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white pb-16 pt-6 sm:pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Minimal Editorial Studio Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="min-w-0">
            <span className="editorial-eyebrow">Heraldische Werkplaats</span>
            <h1 className="mt-2 font-serif text-2xl font-medium tracking-tight text-[#111827] sm:text-3xl">
              Wapenstudio
            </h1>
            <p className="mt-1 text-xs text-[#4B5563] sm:text-sm">
              Verfijn schildvorm, tincturen, herautstuk, wapenfiguren en versierselen met directe kleurregel-controle.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyStudioLink}
              className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F6341]" />
                  Link gekopieerd
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#6B7280]" />
                  Deel ontwerp
                </>
              )}
            </Button>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
            >
              <Link href="/wizard">
                <Compass className="h-3.5 w-3.5 text-[#6B7280]" />
                Vragenlijst
              </Link>
            </Button>
          </div>
        </div>

        {/* Shared URL restoration confirmation banner */}
        {sharedLoadedBanner && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-md border border-[#264B96]/25 bg-[#EEF2FA] px-4 py-2.5 text-xs text-[#111827]">
            <div className="flex min-w-0 items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-[#264B96]" />
              <span className="leading-relaxed">
                Gedeeld familiewapen van{' '}
                <strong className="font-semibold">
                  {config.familyName.trim() || 'Uw Familie'}
                </strong>{' '}
                geladen. Pas elk detail direct aan of open het Wapendossier.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Sluit melding"
              className="shrink-0 rounded p-1 text-[#4B5563] transition-colors hover:bg-white/70 hover:text-[#111827]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Split Workspace Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,500px)] xl:grid-cols-[minmax(0,1.12fr)_minmax(460px,540px)]">
          <div className="min-w-0 lg:sticky lg:top-20">
            <StudioCanvas
              svgRef={svgRef}
              onOpenCoachTab={() => setActiveTab('coach')}
            />
          </div>

          <div className="min-w-0">
            <StudioControlPanel
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
