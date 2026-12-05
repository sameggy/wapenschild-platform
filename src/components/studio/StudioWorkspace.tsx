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

  // Keyboard shortcuts for Undo / Redo (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z)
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
      // Fallback via temporary input if clipboard API is restricted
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
    <div className="bg-paper-grain min-h-[calc(100vh-4rem)] pb-14 pt-6 sm:pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Studio Header Strip */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="font-engraved text-[11px] tracking-[0.18em] text-gold">
              Heraldische Werkplaats
            </p>
            <h1 className="font-heraldic mt-0.5 text-2xl font-bold text-ink sm:text-3xl">
              Wapenstudio
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              Verfijn schildvorm, tincturen, herautstuk, wapenfiguren en versierselen met directe kleurregel-controle.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyStudioLink}
              className="h-9 border-hairline bg-ivory text-xs font-medium text-ink hover:border-gold hover:bg-parchment"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  Studiolink gekopieerd!
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-gold" />
                  Deel ontwerp
                </>
              )}
            </Button>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 border-hairline bg-ivory text-xs font-medium text-ink hover:border-gold hover:bg-parchment"
            >
              <Link href="/wizard">
                <Compass className="h-3.5 w-3.5 text-gold" />
                Vragenlijst openen
              </Link>
            </Button>
          </div>
        </div>

        {/* Shared URL restoration confirmation banner */}
        {sharedLoadedBanner && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-gold/45 bg-ivory px-4 py-2.5 text-xs text-ink shadow-xs">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-gold" />
              <span>
                Gedeeld familiewapen van{' '}
                <strong className="font-semibold">
                  {config.familyName.trim() || 'Uw Familie'}
                </strong>{' '}
                geladen in de Studio. U kunt elk detail direct aanpassen of de Wapenbrief openen.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Sluit melding"
              className="rounded-md p-1 text-ink-muted hover:bg-parchment hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Split Workspace Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,500px)] xl:grid-cols-[minmax(0,1.12fr)_minmax(460px,540px)]">
          {/* Left/Center Sticky Archival Canvas */}
          <StudioCanvas
            svgRef={svgRef}
            onOpenCoachTab={() => setActiveTab('coach')}
          />

          {/* Right 6-Tab Control Panel */}
          <StudioControlPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
      </div>
    </div>
  );
}
