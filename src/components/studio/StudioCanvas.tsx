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

  const validation = validateCoatOfArms(config);
  const fullBlazon = generateBlazon(config);
  const shortBlazon = generateShortBlazon(config);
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
      ? 'border-[#1E293B] bg-[#151B28] text-white'
      : canvasTheme === 'transparent'
        ? 'border-[#E5E7EB] bg-[#F8F9FB] bg-[radial-gradient(#D1D5DB_1px,transparent_1px)] [background-size:16px_16px]'
        : 'border-[#E5E7EB] bg-white';

  const fallbackFamily = locale === 'en' ? 'Your Family' : 'Uw Familie';

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Calm Architectural Toolbar */}
      <div className="editorial-card p-3">
        {/* Row 1: History, Variation, Save, Quick Export, Primary Cobalt CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title={`${t.studio.toolbar.undo} (⌘Z)`}
                aria-label={t.studio.toolbar.undo}
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#111827] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title={`${t.studio.toolbar.redo} (⇧⌘Z)`}
                aria-label={t.studio.toolbar.redo}
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#111827] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyHarmoniousVariation()}
              className="h-9 border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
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
                'h-9 border-[#E5E7EB] text-xs font-medium transition-colors',
                savedToast
                  ? 'border-[#1F6341]/35 bg-[#1F6341]/10 text-[#1F6341]'
                  : 'bg-white text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
              )}
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#1F6341]" />
                  {t.studio.toolbar.saved}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#6B7280]" />
                  {t.studio.toolbar.save}
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={handleQuickSvgDownload}
              title={t.studio.export.svg}
              aria-label={t.studio.export.svg}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#4B5563] transition-colors hover:border-[#D1D5DB] hover:bg-[#F8F9FB] hover:text-[#111827]"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>

          <Button
            asChild
            size="sm"
            className="h-9 bg-[#264B96] text-xs font-medium text-white hover:bg-[#1D3B78]"
          >
            <Link href="/result">
              {t.studio.toolbar.viewDossier}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Row 2: Render Mode & Canvas Background */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6B7280]">
              {t.studio.toolbar.renderModeLabel}
            </span>
            <div
              role="group"
              aria-label={t.studio.toolbar.renderModeLabel}
              className="inline-flex max-w-full flex-wrap rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
            >
              {renderModes.map((mode) => (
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

          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#6B7280]">
              {locale === 'en' ? 'Surface' : 'Achtergrond'}
            </span>
            <div
              role="group"
              aria-label={locale === 'en' ? 'Canvas surface' : 'Achtergrondthema'}
              className="inline-flex max-w-full flex-wrap rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-0.5"
            >
              {canvasThemes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCanvasTheme(theme.id)}
                  className={cn(
                    'rounded px-2.5 py-1 text-xs font-medium transition-colors',
                    canvasTheme === theme.id
                      ? 'bg-white text-[#111827] shadow-2xs ring-1 ring-[#E5E7EB]'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  )}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Preview Stage */}
      <div
        className={cn(
          'relative overflow-hidden rounded-md border transition-colors duration-200',
          canvasSurfaceClass
        )}
      >
        {/* Top Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-5">
          <div className="min-w-0">
            <p
              className={cn(
                'font-mono text-[10px] tracking-[0.08em] uppercase',
                canvasTheme === 'dark' ? 'text-[#9CA3AF]' : 'text-[#6B7280]'
              )}
            >
              {referenceId}
            </p>
            <h2
              className={cn(
                'truncate font-serif text-lg font-medium leading-tight sm:text-xl',
                canvasTheme === 'dark' ? 'text-white' : 'text-[#111827]'
              )}
            >
              {t.result.dossier.coatOfArmsOf}{' '}
              {config.familyName.trim() || fallbackFamily}
              {config.foundedYear?.trim() ? (
                <span
                  className={cn(
                    'ml-2 text-sm font-normal italic',
                    canvasTheme === 'dark' ? 'text-[#9CA3AF]' : 'text-[#6B7280]'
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
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                validation.status === 'valid' &&
                  'border-[#1F6341]/25 bg-white text-[#1F6341] hover:bg-[#F8F9FB]',
                validation.status === 'warning' &&
                  'border-amber-600/30 bg-amber-50 text-amber-900 hover:bg-amber-100/70',
                validation.status === 'violation' &&
                  'border-[#A6262C]/35 bg-red-50 text-[#A6262C] hover:bg-red-100/60'
              )}
            >
              {validation.status === 'valid' && (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1F6341]" />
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
                    ? locale === 'en'
                      ? 'Tip'
                      : 'Tip'
                    : t.studio.coach.tinctureRuleLabel}
              </span>
              <span className="font-mono text-[11px] tabular-nums opacity-80">
                {validation.score}
              </span>
            </button>

            {!validation.isValid && (
              <button
                type="button"
                onClick={applyAutoFixContrast}
                className="inline-flex items-center gap-1 rounded-md bg-[#264B96] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#1D3B78]"
                title={t.studio.coach.autoFixButton}
              >
                <Wand2 className="h-3 w-3" />
                {locale === 'en' ? 'Fix' : 'Herstel'}
              </button>
            )}
          </div>
        </div>

        {/* Centerpiece SVG */}
        <div className="flex min-h-[340px] items-center justify-center px-6 py-6 sm:min-h-[440px] sm:py-8">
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
      <div className="editorial-card overflow-hidden">
        <button
          type="button"
          onClick={() => setBlazonExpanded((prev) => !prev)}
          aria-expanded={blazonExpanded}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F8F9FB]"
        >
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-medium uppercase tracking-[0.08em] text-[#264B96]">
              {locale === 'en' ? 'Live Blazon' : 'Live Blazoenering'}
            </span>
            <p className="mt-0.5 truncate font-serif text-sm italic text-[#111827]">
              &ldquo;{shortBlazon}&rdquo;
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#6B7280]">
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
          <div className="border-t border-[#E5E7EB] bg-[#F8F9FB] px-4 py-4">
            <blockquote className="editorial-quote font-serif text-base italic leading-relaxed text-[#111827]">
              &ldquo;{fullBlazon}&rdquo;
            </blockquote>
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyBlazon}
                className="h-8 border-[#E5E7EB] bg-white text-xs text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
              >
                {blazonCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1F6341]" />
                    {t.result.actions.linkCopied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#6B7280]" />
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
