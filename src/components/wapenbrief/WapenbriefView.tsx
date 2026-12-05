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
import { decodeCrestFromParam, validateCoatOfArms } from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import type { RenderMode } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import {
  WapenbriefActionBar,
  type ResultViewTab,
} from './WapenbriefActionBar';
import { WapendossierView } from './WapendossierView';
import { WapenbriefSheet } from './WapenbriefSheet';

const RENDER_MODES: { id: RenderMode; label: string }[] = [
  { id: 'color', label: 'Kleur' },
  { id: 'seal-gold', label: 'Zegelring' },
  { id: 'seal-ink', label: 'Kopergravure' },
];

export function WapenbriefView() {
  const searchParams = useSearchParams();
  const wParam = searchParams.get('w');

  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const renderMode = useDesignStore((s) => s.renderMode);
  const setRenderMode = useDesignStore((s) => s.setRenderMode);
  const loadFromShareParam = useDesignStore((s) => s.loadFromShareParam);
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const appliedParamRef = useRef<string | null>(null);

  const [activeView, setActiveView] = useState<ResultViewTab>('dossier');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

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

  const validation = validateCoatOfArms(config);
  const familyName = config.familyName.trim() || 'Uw Familie';

  const handleSave = () => {
    saveCurrentCrest();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white pb-20 pt-6 sm:pt-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Shared URL confirmation banner (screen only) */}
        {sharedBanner && (
          <div className="no-print mb-5 flex items-center justify-between gap-3 rounded-md border border-[#264B96]/25 bg-[#EEF2FA] px-4 py-2.5 text-xs text-[#111827]">
            <div className="flex min-w-0 items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-[#264B96]" />
              <span className="leading-relaxed">
                Gedeeld familiewapen voor{' '}
                <strong className="font-semibold">{familyName}</strong> geladen.
                U kunt dit dossier afdrukken, downloaden of{' '}
                <Link
                  href="/configurator"
                  className="font-medium text-[#264B96] underline underline-offset-2"
                >
                  verder bewerken in de Studio
                </Link>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Sluit melding"
              className="shrink-0 rounded p-1 text-[#4B5563] hover:bg-white/70 hover:text-[#111827]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Non-blocking heraldic contrast warning */}
        {!validation.isValid && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#A6262C]/30 bg-red-50/70 px-4 py-3 text-xs text-[#111827]">
            <div className="flex min-w-0 items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#A6262C]" />
              <div className="min-w-0">
                <p className="font-medium text-[#A6262C]">
                  Let op: dit ontwerp schendt momenteel de heraldische kleurenregel ({validation.score}/100).
                </p>
                <p className="mt-0.5 text-[#4B5563]">
                  U kunt gewoon downloaden, of het contrast eerst met één klik herstellen.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="rounded bg-[#264B96] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1D3B78]"
              >
                Herstel contrast
              </button>
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F8F9FB]"
              >
                <SlidersHorizontal className="h-3 w-3" />
                Studio
              </Link>
            </div>
          </div>
        )}

        {validation.isValid && validation.status === 'warning' && (
          <div className="no-print mb-5 flex items-center gap-2 rounded-md border border-amber-600/25 bg-amber-50/60 px-4 py-2.5 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Heraldisch geldig ({validation.score}/100). Bekijk eventueel de{' '}
              <Link
                href="/configurator"
                className="font-medium underline underline-offset-2"
              >
                Heraldische Coach in de Studio
              </Link>{' '}
              voor een tip rond eenvoud en leesbaarheid.
            </span>
          </div>
        )}

        {/* Calm Minimal Action Bar */}
        <WapenbriefActionBar
          svgRef={svgRef}
          activeView={activeView}
          onViewChange={setActiveView}
        />

        {/* Quiet Render Mode + Bookmark Utility Strip when in Wapenbrief (A4) view */}
        {activeView === 'wapenbrief' && (
          <div className="no-print mx-auto mb-5 flex max-w-[820px] flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6B7280]">
                Uitvoering
              </span>
              <div
                role="group"
                aria-label="Uitvoering voor Wapenbrief en export"
                className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
              >
                {RENDER_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setRenderMode(mode.id)}
                    className={cn(
                      'rounded px-2.5 py-1 text-xs font-medium transition-colors',
                      renderMode === mode.id
                        ? 'bg-white text-[#111827] shadow-2xs ring-1 ring-[#E5E7EB]'
                        : 'text-[#6B7280] hover:text-[#111827]'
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
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                savedToast
                  ? 'border-[#1F6341]/30 bg-[#1F6341]/10 text-[#1F6341]'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
              )}
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#1F6341]" />
                  Bewaard in browser
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#6B7280]" />
                  Bewaar ontwerp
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
          />
        ) : (
          <WapenbriefSheet
            config={config}
            surveyAnswers={surveyAnswers}
            renderMode={renderMode}
            svgRef={svgRef}
          />
        )}
      </div>
    </div>
  );
}
