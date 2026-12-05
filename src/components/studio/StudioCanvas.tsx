'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Redo2,
  ShieldAlert,
  Sparkles,
  Undo2,
  Wand2,
} from 'lucide-react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { Button } from '@/components/ui/button';
import { downloadCoatOfArmsSvg } from '@/lib/export';
import {
  generateBlazon,
  generateCrestReferenceId,
  generateShortBlazon,
  validateCoatOfArms,
} from '@/lib/heraldry';
import {
  selectCanRedo,
  selectCanUndo,
  useDesignStore,
} from '@/store/designStore';
import type { CanvasTheme, RenderMode } from '@/types/heraldry';
import { cn } from '@/lib/utils';

export interface StudioCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  onOpenCoachTab: () => void;
}

const CANVAS_THEMES: { id: CanvasTheme; label: string }[] = [
  { id: 'parchment', label: 'Perkament' },
  { id: 'dark', label: 'Donker archief' },
  { id: 'transparent', label: 'Transparant' },
];

const RENDER_MODES: { id: RenderMode; label: string }[] = [
  { id: 'color', label: 'Kleur' },
  { id: 'seal-gold', label: 'Gouden zegelring' },
  { id: 'seal-ink', label: 'Kopergravure' },
];

export function StudioCanvas({ svgRef, onOpenCoachTab }: StudioCanvasProps) {
  const config = useDesignStore((s) => s.config);
  const renderMode = useDesignStore((s) => s.renderMode);
  const canvasTheme = useDesignStore((s) => s.canvasTheme);
  const canUndo = useDesignStore(selectCanUndo);
  const canRedo = useDesignStore(selectCanRedo);
  const undo = useDesignStore((s) => s.undo);
  const redo = useDesignStore((s) => s.redo);
  const setRenderMode = useDesignStore((s) => s.setRenderMode);
  const setCanvasTheme = useDesignStore((s) => s.setCanvasTheme);
  const applyHarmoniousVariation = useDesignStore(
    (s) => s.applyHarmoniousVariation
  );
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);

  const [savedToast, setSavedToast] = useState(false);
  const [blazonExpanded, setBlazonExpanded] = useState(false);
  const [blazonCopied, setBlazonCopied] = useState(false);

  const validation = validateCoatOfArms(config);
  const fullBlazon = generateBlazon(config);
  const shortBlazon = generateShortBlazon(config);
  const referenceId = generateCrestReferenceId(config);

  const handleSave = () => {
    saveCurrentCrest();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  const handleQuickSvgDownload = () => {
    if (!svgRef.current) return;
    downloadCoatOfArmsSvg(svgRef.current, config, fullBlazon);
  };

  const handleCopyBlazon = async () => {
    try {
      await navigator.clipboard.writeText(fullBlazon);
      setBlazonCopied(true);
      window.setTimeout(() => setBlazonCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  const canvasSurfaceClass =
    canvasTheme === 'dark'
      ? 'bg-navy border-gold/40 text-parchment shadow-inner'
      : canvasTheme === 'transparent'
        ? 'border-hairline bg-[radial-gradient(#D9CFC0_1px,transparent_1px)] bg-[length:16px_16px] bg-[#FAF8F3]'
        : 'archival-frame';

  return (
    <div className="flex flex-col gap-3.5 lg:sticky lg:top-20">
      {/* Top Toolbar Card */}
      <div className="archival-card rounded-xl p-3">
        {/* Row 1: History, Variation, Save, Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center rounded-lg border border-hairline bg-parchment/70 p-0.5">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title="Ongedaan maken (⌘Z)"
                aria-label="Ongedaan maken"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title="Opnieuw uitvoeren (⇧⌘Z)"
                aria-label="Opnieuw uitvoeren"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyHarmoniousVariation()}
              className="h-9 border-hairline bg-ivory text-xs font-medium text-ink hover:border-gold hover:bg-parchment"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Harmonieuze variatie
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSave}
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
                  Bewaar wapen
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={handleQuickSvgDownload}
              title="Direct Vector SVG downloaden"
              aria-label="Direct Vector SVG downloaden"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-ivory text-ink-muted transition-colors hover:border-gold hover:bg-parchment hover:text-ink"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>

          <Button
            asChild
            size="sm"
            className="h-9 bg-burgundy text-xs font-semibold text-parchment shadow-xs hover:bg-burgundy-hover"
          >
            <Link href="/result">
              Bekijk &amp; download Wapenbrief
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Row 2: Render Mode & Canvas Background */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/75 pt-2.5">
          {/* Render Mode Segmented Control */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Weergave
            </span>
            <div
              role="group"
              aria-label="Weergavemodus"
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

          {/* Background Toggle */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Achtergrond
            </span>
            <div
              role="group"
              aria-label="Achtergrondthema"
              className="inline-flex rounded-lg border border-hairline bg-parchment/80 p-0.5"
            >
              {CANVAS_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCanvasTheme(theme.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                    canvasTheme === theme.id
                      ? 'bg-ivory text-ink shadow-xs ring-1 ring-hairline'
                      : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Archival Preview Stage */}
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border transition-colors duration-300',
          canvasSurfaceClass
        )}
      >
        {/* Top Meta Overlay Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 sm:px-5">
          <div>
            <p
              className={cn(
                'font-engraved text-[10px] tracking-[0.16em]',
                canvasTheme === 'dark' ? 'text-gold-light' : 'text-gold'
              )}
            >
              {referenceId}
            </p>
            <h2
              className={cn(
                'font-heraldic text-lg font-semibold leading-tight sm:text-xl',
                canvasTheme === 'dark' ? 'text-parchment' : 'text-ink'
              )}
            >
              Familiewapen {config.familyName.trim() || 'Uw Familie'}
              {config.foundedYear?.trim() ? (
                <span
                  className={cn(
                    'ml-2 text-sm font-normal italic',
                    canvasTheme === 'dark'
                      ? 'text-parchment/70'
                      : 'text-ink-muted'
                  )}
                >
                  sinds {config.foundedYear.trim()}
                </span>
              ) : null}
            </h2>
          </div>

          {/* Live Rule-of-Tincture Status Badge */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCoachTab}
              title="Open Heraldische Coach voor volledige toelichting"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all hover:opacity-90',
                validation.status === 'valid' &&
                  'border-emerald-700/25 bg-emerald-50/95 text-emerald-900',
                validation.status === 'warning' &&
                  'border-amber-700/30 bg-amber-50/95 text-amber-900',
                validation.status === 'violation' &&
                  'border-burgundy/40 bg-red-50/95 text-burgundy'
              )}
            >
              {validation.status === 'valid' && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              )}
              {validation.status === 'warning' && (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              )}
              {validation.status === 'violation' && (
                <ShieldAlert className="h-3.5 w-3.5 text-burgundy" />
              )}
              <span>
                {validation.status === 'valid'
                  ? 'Kleurregel OK'
                  : validation.status === 'warning'
                    ? 'Heraldische tip'
                    : 'Kleurregel geschonden'}
              </span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[11px] tabular-nums">
                {validation.score}/100
              </span>
            </button>

            {!validation.isValid && (
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="inline-flex items-center gap-1 rounded-full bg-burgundy px-2.5 py-1 text-xs font-semibold text-parchment shadow-xs transition-colors hover:bg-burgundy-hover"
                title="Herstel het contrast automatisch volgens de heraldische kleurenregel"
              >
                <Wand2 className="h-3 w-3" />
                Herstel
              </button>
            )}
          </div>
        </div>

        {/* Centerpiece SVG */}
        <div className="flex min-h-[340px] items-center justify-center px-6 py-4 sm:min-h-[430px] sm:py-6">
          <CoatOfArmsSvg
            ref={svgRef}
            config={config}
            renderMode={renderMode}
            blazonText={fullBlazon}
            className="h-auto max-h-[420px] w-full max-w-[360px] drop-shadow-[0_10px_22px_rgba(20,27,41,0.14)] transition-all duration-300"
          />
        </div>
      </div>

      {/* Collapsible Live Dutch Blazon Bar */}
      <div className="archival-card overflow-hidden rounded-xl">
        <button
          type="button"
          onClick={() => setBlazonExpanded((prev) => !prev)}
          aria-expanded={blazonExpanded}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-parchment/60"
        >
          <div className="min-w-0 flex-1">
            <span className="font-engraved block text-[10px] tracking-[0.14em] text-gold">
              Live Blazoenering (Nederlands)
            </span>
            <p className="font-heraldic mt-0.5 truncate text-sm italic text-ink">
              &ldquo;{shortBlazon}&rdquo;
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted">
            {blazonExpanded ? 'Inklappen' : 'Volledig blazoen'}
            {blazonExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {blazonExpanded && (
          <div className="border-t border-hairline bg-parchment/45 px-4 py-3.5">
            <blockquote className="blazon-quote text-base leading-relaxed">
              &ldquo;{fullBlazon}&rdquo;
            </blockquote>
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyBlazon}
                className="h-8 border-hairline bg-ivory text-xs text-ink hover:border-gold"
              >
                {blazonCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    Blazoenering gekopieerd
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-ink-muted" />
                    Kopieer blazoenering
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
