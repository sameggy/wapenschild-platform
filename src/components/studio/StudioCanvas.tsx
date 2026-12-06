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
import { useLocale } from '@/lib/i18n';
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

export function StudioCanvas({ svgRef, onOpenCoachTab }: StudioCanvasProps) {
  const { locale, t } = useLocale();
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

  const validation = validateCoatOfArms(config, locale);
  const fullBlazon = generateBlazon(config, locale);
  const shortBlazon = generateShortBlazon(config, locale);
  const referenceId = generateCrestReferenceId(config);

  const canvasThemes: { id: CanvasTheme; label: string }[] = [
    { id: 'parchment', label: t.studio.toolbar.canvasLight },
    { id: 'dark', label: t.studio.toolbar.canvasDark },
    {
      id: 'transparent',
      label: locale === 'en' ? 'Transparent' : 'Transparant',
    },
  ];

  const renderModes: { id: RenderMode; label: string }[] = [
    { id: 'color', label: t.studio.toolbar.renderColor },
    { id: 'seal-gold', label: t.studio.toolbar.renderGold },
    { id: 'seal-ink', label: t.studio.toolbar.renderInk },
  ];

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
      // Clipboard may be unavailable
    }
  };

  const canvasSurfaceClass =
    canvasTheme === 'dark'
      ? 'border-zinc-800 bg-[#111215] text-white'
      : canvasTheme === 'transparent'
        ? 'border-zinc-200/80 bg-[#F6F7F9] bg-[radial-gradient(#D4D4D8_1px,transparent_1px)] [background-size:16px_16px]'
        : 'border-zinc-200/80 bg-[#F6F7F9]';

  const fallbackFamily = locale === 'en' ? 'Your Family' : 'Uw Familie';

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Sleek Tool Action Bar */}
      <div className="rounded-xl border border-zinc-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {/* Row 1: History, Variation, Save, Quick Export, Primary Dark CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-0.5">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title={`${t.studio.toolbar.undo} (⌘Z)`}
                aria-label={t.studio.toolbar.undo}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title={`${t.studio.toolbar.redo} (⇧⌘Z)`}
                aria-label={t.studio.toolbar.redo}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyHarmoniousVariation()}
              className="h-8 rounded-lg border-zinc-200 bg-white text-xs font-medium text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#264B96]" />
              {locale === 'en' ? 'Variation' : 'Variatie'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSave}
              className={cn(
                'h-8 rounded-lg border-zinc-200 text-xs font-medium transition-colors',
                savedToast
                  ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800'
                  : 'bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50'
              )}
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-emerald-700" />
                  {t.studio.toolbar.saved}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-zinc-500" />
                  {t.studio.toolbar.save}
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={handleQuickSvgDownload}
              title={t.studio.export.svg}
              aria-label={t.studio.export.svg}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            asChild
            size="sm"
            className="h-8 rounded-lg bg-[#09090B] px-3.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Link href="/result">
              {t.studio.toolbar.viewDossier}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Row 2: Render Mode & Canvas Background */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-zinc-500">
              {t.studio.toolbar.renderModeLabel}
            </span>
            <div
              role="group"
              aria-label={t.studio.toolbar.renderModeLabel}
              className="inline-flex max-w-full flex-wrap rounded-lg bg-zinc-100/80 p-0.5"
            >
              {renderModes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setRenderMode(mode.id)}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                    renderMode === mode.id
                      ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-zinc-500 hover:text-zinc-950'
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-zinc-500">
              {locale === 'en' ? 'Surface' : 'Achtergrond'}
            </span>
            <div
              role="group"
              aria-label={locale === 'en' ? 'Canvas surface' : 'Achtergrondthema'}
              className="inline-flex max-w-full flex-wrap rounded-lg bg-zinc-100/80 p-0.5"
            >
              {canvasThemes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCanvasTheme(theme.id)}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                    canvasTheme === theme.id
                      ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-zinc-500 hover:text-zinc-950'
                  )}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generous Artboard Canvas */}
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border transition-colors duration-200',
          canvasSurfaceClass
        )}
      >
        {/* Top Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-5">
          <div className="min-w-0">
            <p
              className={cn(
                'font-mono text-[10px] tracking-[0.06em] uppercase',
                canvasTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-400'
              )}
            >
              {referenceId}
            </p>
            <h2
              className={cn(
                'truncate font-serif text-lg font-medium leading-tight sm:text-xl',
                canvasTheme === 'dark' ? 'text-white' : 'text-zinc-950'
              )}
            >
              {t.result.dossier.coatOfArmsOf}{' '}
              {config.familyName.trim() || fallbackFamily}
              {config.foundedYear?.trim() ? (
                <span
                  className={cn(
                    'ml-2 text-sm font-normal italic',
                    canvasTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
                  )}
                >
                  {t.result.dossier.sinceLabel} {config.foundedYear.trim()}
                </span>
              ) : null}
            </h2>
          </div>

          {/* Live Rule-of-Tincture Status */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCoachTab}
              title={t.studio.coach.title}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                validation.status === 'valid' &&
                  'border-emerald-600/20 bg-white text-emerald-700 hover:bg-emerald-50/60',
                validation.status === 'warning' &&
                  'border-amber-600/25 bg-amber-50 text-amber-900 hover:bg-amber-100/70',
                validation.status === 'violation' &&
                  'border-[#A6262C]/30 bg-red-50 text-[#A6262C] hover:bg-red-100/60'
              )}
            >
              {validation.status === 'valid' && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              )}
              {validation.status === 'warning' && (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              )}
              {validation.status === 'violation' && (
                <ShieldAlert className="h-3.5 w-3.5 text-[#A6262C]" />
              )}
              <span>
                {validation.status === 'valid'
                  ? locale === 'en'
                    ? 'Tincture OK'
                    : 'Kleurregel OK'
                  : validation.status === 'warning'
                    ? 'Tip'
                    : t.studio.coach.tinctureRuleLabel}
              </span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">
                {validation.score}
              </span>
            </button>

            {!validation.isValid && (
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#09090B] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                title={t.studio.coach.autoFixButton}
              >
                <Wand2 className="h-3 w-3" />
                {locale === 'en' ? 'Fix' : 'Herstel'}
              </button>
            )}
          </div>
        </div>

        {/* Centerpiece SVG */}
        <div className="flex min-h-[360px] items-center justify-center px-6 py-8 sm:min-h-[450px] sm:py-10">
          <CoatOfArmsSvg
            ref={svgRef}
            config={config}
            renderMode={renderMode}
            blazonText={fullBlazon}
            className="h-auto max-h-[420px] w-full max-w-[360px] transition-all duration-200"
          />
        </div>
      </div>

      {/* Collapsible Live Blazon */}
      <div className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <button
          type="button"
          onClick={() => setBlazonExpanded((prev) => !prev)}
          aria-expanded={blazonExpanded}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50/80"
        >
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-zinc-500">
              {locale === 'en' ? 'Live Blazon' : 'Live Blazoenering'}
            </span>
            <p className="mt-0.5 truncate font-serif text-sm italic text-zinc-900">
              &ldquo;{shortBlazon}&rdquo;
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-500">
            {blazonExpanded
              ? locale === 'en'
                ? 'Collapse'
                : 'Inklappen'
              : locale === 'en'
                ? 'Full text'
                : 'Volledig'}
            {blazonExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {blazonExpanded && (
          <div className="border-t border-zinc-100 bg-[#F6F7F9] px-4 py-4">
            <blockquote className="editorial-quote font-serif text-base italic leading-relaxed text-zinc-900">
              &ldquo;{fullBlazon}&rdquo;
            </blockquote>
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyBlazon}
                className="h-8 rounded-lg border-zinc-200 bg-white text-xs text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50"
              >
                {blazonCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    {t.result.actions.linkCopied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-zinc-500" />
                    {locale === 'en' ? 'Copy blazon' : 'Kopieer blazoen'}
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
