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
      ? 'border-[#161613] bg-[#161613] text-white'
      : canvasTheme === 'transparent'
        ? 'border-[#D6D3CB] bg-[#EEEDE8] bg-[radial-gradient(#B5B2A8_1px,transparent_1px)] [background-size:16px_16px]'
        : 'border-[#D6D3CB] bg-[#EEEDE8]';

  const fallbackFamily = locale === 'en' ? 'Your Family' : 'Uw Familie';

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Sharp 0px Gallery Tool Bar */}
      <div className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-3">
        {/* Row 1: History, Variation, Save, Quick Export, Primary Ink CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center rounded-none border border-[#D6D3CB] bg-[#F6F5F1]">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title={`${t.studio.toolbar.undo} (⌘Z)`}
                aria-label={t.studio.toolbar.undo}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none text-[#161613] transition-colors hover:bg-[#EEEDE8] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <span className="h-4 w-px bg-[#D6D3CB]" aria-hidden="true" />
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title={`${t.studio.toolbar.redo} (⇧⌘Z)`}
                aria-label={t.studio.toolbar.redo}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none text-[#161613] transition-colors hover:bg-[#EEEDE8] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyHarmoniousVariation()}
              className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B5362B]" />
              {locale === 'en' ? 'Variation' : 'Variatie'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSave}
              className={cn(
                'h-8 rounded-none border text-[12px] font-normal transition-colors',
                savedToast
                  ? 'border-[#161613] bg-[#EEEDE8] text-[#161613]'
                  : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]'
              )}
            >
              {savedToast ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#161613]" />
                  {t.studio.toolbar.saved}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#76746E]" />
                  {t.studio.toolbar.save}
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={handleQuickSvgDownload}
              title={t.studio.export.svg}
              aria-label={t.studio.export.svg}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF] text-[#76746E] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] hover:text-[#161613]"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            asChild
            size="sm"
            className="h-8 rounded-none bg-[#161613] px-4 text-[12px] font-normal text-white hover:bg-[#333333]"
          >
            <Link href="/result">
              {t.studio.toolbar.viewDossier}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Row 2: Render Mode & Canvas Background */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D6D3CB] pt-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[11px] tracking-[0.06em] text-[#76746E] uppercase">
              {t.studio.toolbar.renderModeLabel}
            </span>
            <div
              role="group"
              aria-label={t.studio.toolbar.renderModeLabel}
              className="inline-flex max-w-full flex-wrap border border-[#D6D3CB] bg-[#F6F5F1]"
            >
              {renderModes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setRenderMode(mode.id)}
                  className={cn(
                    'cursor-pointer rounded-none px-2.5 py-1 text-[11px] font-normal transition-colors',
                    renderMode === mode.id
                      ? 'bg-[#161613] text-white'
                      : 'text-[#76746E] hover:text-[#161613]'
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[11px] tracking-[0.06em] text-[#76746E] uppercase">
              {locale === 'en' ? 'Surface' : 'Achtergrond'}
            </span>
            <div
              role="group"
              aria-label={locale === 'en' ? 'Canvas surface' : 'Achtergrondthema'}
              className="inline-flex max-w-full flex-wrap border border-[#D6D3CB] bg-[#F6F5F1]"
            >
              {canvasThemes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCanvasTheme(theme.id)}
                  className={cn(
                    'cursor-pointer rounded-none px-2.5 py-1 text-[11px] font-normal transition-colors',
                    canvasTheme === theme.id
                      ? 'bg-[#161613] text-white'
                      : 'text-[#76746E] hover:text-[#161613]'
                  )}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Archival Artboard Frame */}
      <div
        className={cn(
          'relative overflow-hidden rounded-none border transition-colors duration-200',
          canvasSurfaceClass
        )}
      >
        {/* Top Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 px-5 py-4">
          <div className="min-w-0">
            <p
              className={cn(
                'font-mono text-[10px] tracking-[0.08em] uppercase',
                canvasTheme === 'dark' ? 'text-[#D6D3CB]' : 'text-[#76746E]'
              )}
            >
              {referenceId}
            </p>
            <h2
              className={cn(
                'truncate font-serif text-[22px] font-normal leading-tight tracking-[-0.02em] sm:text-[26px]',
                canvasTheme === 'dark' ? 'text-white' : 'text-[#161613]'
              )}
            >
              {t.result.dossier.coatOfArmsOf}{' '}
              {config.familyName.trim() || fallbackFamily}
              {config.foundedYear?.trim() ? (
                <span
                  className={cn(
                    'ml-2 text-[15px] font-normal italic',
                    canvasTheme === 'dark' ? 'text-[#D6D3CB]' : 'text-[#76746E]'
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
                'inline-flex cursor-pointer items-center gap-1.5 rounded-none border px-2.5 py-1 text-[11px] font-normal transition-colors',
                validation.status === 'valid' &&
                  'border-[#D6D3CB] bg-[#FFFFFF] text-[#161613] hover:border-[#161613]',
                validation.status === 'warning' &&
                  'border-amber-700/40 bg-[#FFFFFF] text-amber-900 hover:bg-amber-50',
                validation.status === 'violation' &&
                  'border-[#B5362B] bg-[#FFFFFF] text-[#B5362B] hover:bg-red-50/40'
              )}
            >
              {validation.status === 'valid' && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-800" />
              )}
              {validation.status === 'warning' && (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              )}
              {validation.status === 'violation' && (
                <ShieldAlert className="h-3.5 w-3.5 text-[#B5362B]" />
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-none bg-[#161613] px-2.5 py-1 text-[11px] font-normal text-white transition-colors hover:bg-[#333333]"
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
      <div className="overflow-hidden rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => setBlazonExpanded((prev) => !prev)}
          aria-expanded={blazonExpanded}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F6F5F1]"
        >
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {locale === 'en' ? 'Live Blazon' : 'Live Blazoenering'}
            </span>
            <p className="mt-1 truncate font-serif text-[15px] italic text-[#161613]">
              &ldquo;{shortBlazon}&rdquo;
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#76746E]">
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
          <div className="border-t border-[#D6D3CB] bg-[#F6F5F1] px-4 py-4">
            <blockquote className="border-l border-[#161613] pl-4 font-serif text-[16px] italic leading-[24px] text-[#161613]">
              &ldquo;{fullBlazon}&rdquo;
            </blockquote>
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyBlazon}
                className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
              >
                {blazonCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-800" />
                    {t.result.actions.linkCopied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#76746E]" />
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
