'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, Link2, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import { decodeCrestFromParam, validateCoatOfArms } from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import { WapenbriefActionBar } from './WapenbriefActionBar';
import { WapenbriefSheet } from './WapenbriefSheet';

export function WapenbriefView() {
  const searchParams = useSearchParams();
  const wParam = searchParams.get('w');

  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);
  const renderMode = useDesignStore((s) => s.renderMode);
  const loadFromShareParam = useDesignStore((s) => s.loadFromShareParam);
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const appliedParamRef = useRef<string | null>(null);

  const [bannerDismissed, setBannerDismissed] = useState(false);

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

  return (
    <div className="bg-paper-grain min-h-[calc(100vh-4rem)] pb-16 pt-6 sm:pt-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Page Heading (screen only) */}
        <div className="no-print mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-engraved text-[11px] tracking-[0.18em] text-gold">
              Archiefdossier &amp; Export
            </p>
            <h1 className="font-heraldic mt-0.5 text-2xl font-bold text-ink sm:text-3xl">
              Uw Wapenbrief — {familyName}
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              Download uw familiewapen als schaalbare vector-SVG, hoge-resolutie PNG of druk de Wapenbrief direct af als A4-PDF.
            </p>
          </div>
        </div>

        {/* Shared URL confirmation banner (screen only) */}
        {sharedBanner && (
          <div className="no-print mb-5 flex items-center justify-between gap-3 rounded-xl border border-gold/45 bg-ivory px-4 py-2.5 text-xs text-ink shadow-xs">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-gold" />
              <span>
                Gedeelde Wapenbrief voor{' '}
                <strong className="font-semibold">{familyName}</strong> geladen. U kunt dit familiewapen direct afdrukken, downloaden of{' '}
                <Link
                  href="/configurator"
                  className="font-semibold text-burgundy underline underline-offset-2"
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
              className="rounded-md p-1 text-ink-muted hover:bg-parchment hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Helpful non-blocking heraldic warning if user exported with a contrast violation */}
        {!validation.isValid && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-burgundy/35 bg-red-50/75 px-4 py-3 text-xs text-ink">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
              <div>
                <p className="font-semibold text-burgundy">
                  Let op: dit ontwerp schendt momenteel de heraldische kleurenregel ({validation.score}/100).
                </p>
                <p className="mt-0.5 text-ink-muted">
                  U kunt de Wapenbrief gewoon downloaden, of het contrast eerst met één klik herstellen.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="rounded-md bg-burgundy px-3 py-1.5 text-xs font-semibold text-parchment transition-colors hover:bg-burgundy-hover"
              >
                Herstel contrast automatisch
              </button>
              <Link
                href="/configurator"
                className="inline-flex items-center gap-1 rounded-md border border-hairline bg-ivory px-2.5 py-1.5 text-xs font-medium text-ink hover:border-gold"
              >
                <SlidersHorizontal className="h-3 w-3" />
                Studio
              </Link>
            </div>
          </div>
        )}

        {validation.isValid && validation.status === 'warning' && (
          <div className="no-print mb-5 flex items-center gap-2 rounded-xl border border-amber-700/25 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Heraldisch geldig ({validation.score}/100). Tip: open de{' '}
              <Link
                href="/configurator"
                className="font-semibold underline underline-offset-2"
              >
                Heraldische Coach in de Studio
              </Link>{' '}
              voor een suggestie rond eenvoud en leesbaarheid.
            </span>
          </div>
        )}

        {/* Export, Print, Share & Render Mode Action Bar */}
        <WapenbriefActionBar svgRef={svgRef} />

        {/* Printable Archival Certificate */}
        <WapenbriefSheet
          config={config}
          surveyAnswers={surveyAnswers}
          renderMode={renderMode}
          svgRef={svgRef}
        />
      </div>
    </div>
  );
}
