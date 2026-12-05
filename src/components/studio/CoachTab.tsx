'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { Button } from '@/components/ui/button';
import { validateCoatOfArms } from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';

interface RuleCheckItem {
  id: string;
  label: string;
  passed: boolean;
  status: 'passed' | 'warning' | 'error';
  detail: string;
}

function formatSavedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('nl-NL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function CoachTab() {
  const config = useDesignStore((s) => s.config);
  const proposals = useDesignStore((s) => s.proposals);
  const selectedProposalId = useDesignStore((s) => s.selectedProposalId);
  const savedCrests = useDesignStore((s) => s.savedCrests);
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);
  const applyProposal = useDesignStore((s) => s.applyProposal);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);
  const loadSavedCrest = useDesignStore((s) => s.loadSavedCrest);
  const deleteSavedCrest = useDesignStore((s) => s.deleteSavedCrest);

  const [savedDrawerOpen, setSavedDrawerOpen] = useState(savedCrests.length > 0);

  const validation = validateCoatOfArms(config);
  const issueIds = new Set(validation.issues.map((i) => i.id));

  const ruleChecklist: RuleCheckItem[] = [
    {
      id: 'division',
      label: 'Schildveld & verdeling',
      passed:
        !issueIds.has('division-missing-secondary') &&
        !issueIds.has('division-identical-tinctures'),
      status:
        issueIds.has('division-missing-secondary') ||
        issueIds.has('division-identical-tinctures')
          ? 'error'
          : 'passed',
      detail:
        config.division === 'plain'
          ? 'Effen schildveld — heldere basis.'
          : 'Twee onderscheidende veldtincturen in de schildverdeling.',
    },
    ...(config.ordinary !== 'none'
      ? [
          {
            id: 'ordinary',
            label: 'Kleurregel: herautstuk op veld',
            passed:
              !issueIds.has('ordinary-missing-color') &&
              !issueIds.has('ordinary-blends-into-division') &&
              !issueIds.has('ordinary-tincture-violation'),
            status: (issueIds.has('ordinary-missing-color') ||
            issueIds.has('ordinary-blends-into-division') ||
            issueIds.has('ordinary-tincture-violation')
              ? 'error'
              : 'passed') as 'passed' | 'error',
            detail: 'Contrasterend herautstuk ten opzichte van het schildveld.',
          },
        ]
      : []),
    {
      id: 'main-charge',
      label: 'Kleurregel: hoofdfiguur',
      passed:
        !issueIds.has('charge-on-ordinary-violation') &&
        !issueIds.has('charge-blends-into-division') &&
        !issueIds.has('charge-tincture-violation'),
      status:
        issueIds.has('charge-on-ordinary-violation') ||
        issueIds.has('charge-blends-into-division') ||
        issueIds.has('charge-tincture-violation')
          ? 'error'
          : 'passed',
      detail:
        'Hoofdfiguur steekt volgens de kleurenregel (metaal op kleur of kleur op metaal) scherp af.',
    },
    ...(config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
      ? [
          {
            id: 'chief',
            label: 'Kleurregel: schildhoofdfiguren',
            passed:
              !issueIds.has('chief-charge-blends-into-division') &&
              !issueIds.has('chief-charge-violation'),
            status: (issueIds.has('chief-charge-blends-into-division') ||
            issueIds.has('chief-charge-violation')
              ? 'error'
              : 'passed') as 'passed' | 'error',
            detail: 'Begeleidende figuren bovenin contrasteren helder met hun drager.',
          },
        ]
      : []),
    {
      id: 'simplicity',
      label: 'Leesbaarheid & heraldische eenvoud',
      passed:
        !issueIds.has('simplicity-too-many-tinctures') &&
        !issueIds.has('simplicity-busy-composition'),
      status:
        issueIds.has('simplicity-too-many-tinctures') ||
        issueIds.has('simplicity-busy-composition')
          ? 'warning'
          : 'passed',
      detail:
        'Gebalanceerd kleurenpalet (2–3 tincturen) en krachtige leesbaarheid op afstand of zegelring.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Heraldic Score Card */}
      <div
        className={cn(
          'rounded-xl border p-4',
          validation.status === 'valid' &&
            'border-emerald-700/25 bg-emerald-50/55',
          validation.status === 'warning' &&
            'border-amber-700/30 bg-amber-50/55',
          validation.status === 'violation' &&
            'border-burgundy/35 bg-red-50/65'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {validation.status === 'valid' && (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            )}
            {validation.status === 'warning' && (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            )}
            {validation.status === 'violation' && (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
            )}
            <div>
              <h3 className="font-sans text-sm font-semibold text-ink">
                {validation.status === 'valid'
                  ? 'Heraldisch uitmuntend'
                  : validation.status === 'warning'
                    ? 'Heraldisch geldig met verfijningstip'
                    : 'Aandachtspunt: kleurenregel geschonden'}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                {validation.summary}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span className="font-heraldic text-2xl font-bold leading-none tabular-nums text-ink">
              {validation.score}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              / 100
            </span>
          </div>
        </div>

        {/* Score Bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/10">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              validation.status === 'valid' && 'bg-emerald-700',
              validation.status === 'warning' && 'bg-amber-600',
              validation.status === 'violation' && 'bg-burgundy'
            )}
            style={{ width: `${validation.score}%` }}
          />
        </div>

        {/* Prominent 1-click Auto-Fix CTA whenever a violation exists */}
        {!validation.isValid && (
          <Button
            type="button"
            onClick={applyAutoFixContrast}
            className="mt-3.5 w-full bg-burgundy text-xs font-semibold text-parchment hover:bg-burgundy-hover"
          >
            <Wand2 className="h-4 w-4" />
            Herstel contrast automatisch
          </Button>
        )}
      </div>

      {/* Detailed Violations & Warnings */}
      {validation.issues.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Bevindingen ({validation.issues.length})
          </h4>
          <div className="space-y-2">
            {validation.issues.map((issue) => {
              const isError = issue.severity === 'error';
              return (
                <div
                  key={issue.id}
                  className={cn(
                    'rounded-lg border p-3 text-xs',
                    isError
                      ? 'border-burgundy/30 bg-red-50/45'
                      : 'border-amber-700/25 bg-amber-50/45'
                  )}
                >
                  <div className="flex items-start gap-2">
                    {isError ? (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    )}
                    <div className="space-y-1">
                      <p className="font-semibold text-ink">{issue.title}</p>
                      <p className="leading-relaxed text-ink-muted">
                        {issue.message}
                      </p>
                      <p className="font-medium text-ink">
                        Advies: <span className="font-normal text-ink-muted">{issue.suggestion}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Passed / Full Rules Breakdown */}
      <div className="space-y-2">
        <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Heraldische controlelijst
        </h4>
        <ul className="divide-y divide-hairline rounded-lg border border-hairline bg-ivory">
          {ruleChecklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2.5 px-3 py-2.5 text-xs"
            >
              {item.status === 'passed' && (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              )}
              {item.status === 'warning' && (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              )}
              {item.status === 'error' && (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
              )}
              <div className="min-w-0">
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Access to the 3 Survey Proposals */}
      {proposals.length > 0 && (
        <div className="space-y-2.5 border-t border-hairline pt-5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              Uw 3 vragenlijst-voorstellen
            </h4>
            <span className="text-[11px] text-ink-muted">1-klik laden</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {proposals.map((proposal) => {
              const isSelected = selectedProposalId === proposal.id;
              return (
                <button
                  key={proposal.id}
                  type="button"
                  onClick={() => applyProposal(proposal.id)}
                  className={cn(
                    'flex flex-col items-center rounded-lg border p-2.5 text-center transition-all',
                    isSelected
                      ? 'border-burgundy bg-burgundy/[0.05] ring-1 ring-burgundy/30'
                      : 'border-hairline bg-ivory hover:border-gold hover:bg-parchment/60'
                  )}
                >
                  <CoatOfArmsSvg
                    config={proposal.config}
                    className="h-20 w-auto"
                  />
                  <span className="mt-1.5 text-xs font-semibold leading-tight text-ink">
                    {proposal.title}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-ink-muted">
                    {proposal.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Expandable "Mijn bewaarde wapens" Drawer */}
      <div className="overflow-hidden rounded-xl border border-hairline bg-ivory">
        <button
          type="button"
          onClick={() => setSavedDrawerOpen((prev) => !prev)}
          aria-expanded={savedDrawerOpen}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-parchment/60"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-ink">
            <Archive className="h-4 w-4 text-gold" />
            Mijn bewaarde wapens
            <span className="rounded-full border border-hairline bg-parchment px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink-muted">
              {savedCrests.length}
            </span>
          </span>
          {savedDrawerOpen ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          )}
        </button>

        {savedDrawerOpen && (
          <div className="border-t border-hairline bg-parchment/40 p-3">
            {savedCrests.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <p className="text-xs text-ink-muted">
                  U heeft nog geen familiewapens lokaal opgeslagen in deze browser.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => saveCurrentCrest()}
                  className="h-8 border-hairline bg-ivory text-xs text-ink hover:border-gold"
                >
                  <Bookmark className="h-3.5 w-3.5 text-gold" />
                  Bewaar huidig wapen
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {savedCrests.map((saved) => (
                  <div
                    key={saved.id}
                    className="flex items-center gap-3 rounded-lg border border-hairline bg-ivory p-2"
                  >
                    <CoatOfArmsSvg
                      config={saved.config}
                      className="h-14 w-12 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">
                        {saved.config.familyName.trim() || 'Naamloos wapen'}
                      </p>
                      <p className="font-mono text-[10px] text-ink-muted">
                        {saved.referenceId} · {formatSavedDate(saved.savedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => loadSavedCrest(saved.id)}
                        className="h-7 border-hairline bg-parchment/60 px-2 text-[11px] font-medium text-ink hover:border-gold hover:bg-parchment"
                      >
                        <FolderOpen className="h-3 w-3" />
                        Laad
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteSavedCrest(saved.id)}
                        title="Verwijder uit bewaarde wapens"
                        aria-label={`Verwijder ${saved.config.familyName}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-ink-muted transition-colors hover:border-burgundy/30 hover:bg-red-50 hover:text-burgundy"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
