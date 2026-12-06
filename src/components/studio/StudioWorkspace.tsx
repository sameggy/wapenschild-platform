'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Compass, Link2, Share2, ShoppingBag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildShareUrl, decodeCrestFromParam } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { StudioCanvas } from './StudioCanvas';
import { StudioControlPanel, type StudioTabId } from './StudioControlPanel';

export function StudioWorkspace() {
  const searchParams = useSearchParams();
  const wParam = searchParams.get('w');
  const { locale, t } = useLocale();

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

  const fallbackFamily = locale === 'en' ? 'Your Family' : 'Uw Familie';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F5F1] pb-16 pt-5 text-[#161613] sm:pt-6">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-7">
        {/* Sharp 0px Gallery-Atelier Studio Top Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-[#B5362B]"
            />
            <h1 className="truncate font-serif text-[22px] font-normal leading-tight tracking-[-0.025em] text-[#161613] sm:text-[26px]">
              {t.studio.title}
            </h1>
            <span
              className="hidden h-4 w-px bg-[#D6D3CB] sm:inline-block"
              aria-hidden="true"
            />
            <p className="hidden truncate text-[12px] text-[#76746E] md:block">
              {locale === 'en'
                ? 'Live vector heraldry with rule-of-tincture verification'
                : 'Live vectorheraldiek met directe kleurregel-controle'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyStudioLink}
              className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-800" />
                  {t.studio.toolbar.copied}
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#76746E]" />
                  {t.studio.toolbar.share}
                </>
              )}
            </Button>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
            >
              <Link href="/shop">
                <ShoppingBag className="h-3.5 w-3.5 text-[#76746E]" />
                {t.studio.toolbar.orderObjects}
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
            >
              <Link href="/wizard">
                <Compass className="h-3.5 w-3.5 text-[#76746E]" />
                {locale === 'en' ? 'Interview' : 'Vragenlijst'}
              </Link>
            </Button>
          </div>
        </div>

        {/* Shared URL restoration confirmation banner */}
        {sharedLoadedBanner && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-4 py-2.5 text-[12px] text-[#161613]">
            <div className="flex min-w-0 items-center gap-2">
              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#161613]" />
              <span className="leading-relaxed">
                {locale === 'en' ? (
                  <>
                    Shared coat of arms for{' '}
                    <strong className="font-normal underline underline-offset-2 text-[#161613]">
                      {config.familyName.trim() || fallbackFamily}
                    </strong>{' '}
                    loaded. Refine any detail below or open the Armorial Dossier.
                  </>
                ) : (
                  <>
                    Gedeeld familiewapen van{' '}
                    <strong className="font-normal underline underline-offset-2 text-[#161613]">
                      {config.familyName.trim() || fallbackFamily}
                    </strong>{' '}
                    geladen. Pas elk detail direct aan of open het Wapendossier.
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

        {/* Split Workspace Layout */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,500px)] xl:grid-cols-[minmax(0,1.12fr)_minmax(460px,540px)]">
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
