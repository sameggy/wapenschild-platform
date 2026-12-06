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
import { useLocale, type Locale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';
import { localizeProposalMeta } from './studioI18n';

interface RuleCheckItem {
  id: string;
  label: string;
  passed: boolean;
  status: 'passed' | 'warning' | 'error';
  detail: string;
}

function formatSavedDate(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'nl-NL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function CoachTab() {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const proposals = useDesignStore((s) => s.proposals);
  const proposalsLocale = useDesignStore((s) => s.proposalsLocale);
  const selectedProposalId = useDesignStore((s) => s.selectedProposalId);
  const savedCrests = useDesignStore((s) => s.savedCrests);
  const applyAutoFixContrast = useDesignStore((s) => s.applyAutoFixContrast);
  const applyProposal = useDesignStore((s) => s.applyProposal);
  const saveCurrentCrest = useDesignStore((s) => s.saveCurrentCrest);
  const loadSavedCrest = useDesignStore((s) => s.loadSavedCrest);
  const deleteSavedCrest = useDesignStore((s) => s.deleteSavedCrest);

  const [savedDrawerOpen, setSavedDrawerOpen] = useState(
    savedCrests.length > 0
  );

  const validation = validateCoatOfArms(config, locale);
  const issueIds = new Set(validation.issues.map((i) => i.id));

  const showsChief =
    config.chargeLayout === 'chief-triad' ||
    (Boolean(config.chiefCharge) &&
      (config.chargeLayout === 'in-chief-two' ||
        (config.chargeLayout === 'with-ordinary' &&
          config.ordinary === 'chief')));

  const chiefHasError =
    issueIds.has('chief-charge-blends-into-division') ||
    issueIds.has('chief-charge-violation') ||
    issueIds.has('chief-center-charge-blends-into-division') ||
    issueIds.has('chief-center-charge-violation');

  const ruleChecklist: RuleCheckItem[] = [
    {
      id: 'division',
      label:
        locale === 'en' ? 'Shield field & partition' : 'Schildveld & verdeling',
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
          ? locale === 'en'
            ? 'Undivided shield field — crisp foundation.'
            : 'Effen schildveld — heldere basis.'
          : locale === 'en'
            ? 'Two distinct field tinctures across the shield partition.'
            : 'Twee onderscheidende veldtincturen in de schildverdeling.',
    },
    ...(config.ordinary !== 'none'
      ? [
          {
            id: 'ordinary',
            label:
              locale === 'en'
                ? 'Rule of tincture: ordinary on field'
                : 'Kleurregel: herautstuk op veld',
            passed:
              !issueIds.has('ordinary-missing-color') &&
              !issueIds.has('ordinary-blends-into-division') &&
              !issueIds.has('ordinary-tincture-violation'),
            status: (issueIds.has('ordinary-missing-color') ||
            issueIds.has('ordinary-blends-into-division') ||
            issueIds.has('ordinary-tincture-violation')
              ? 'error'
              : 'passed') as 'passed' | 'error',
            detail:
              locale === 'en'
                ? 'Contrasting ordinary tincture relative to the shield field.'
                : 'Contrasterend herautstuk ten opzichte van het schildveld.',
          },
        ]
      : []),
    {
      id: 'main-charge',
      label:
        locale === 'en'
          ? 'Rule of tincture: primary charge'
          : 'Kleurregel: hoofdfiguur',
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
        locale === 'en'
          ? 'Primary charge contrasts cleanly (metal on colour or colour on metal).'
          : 'Hoofdfiguur steekt volgens de kleurenregel (metaal op kleur of kleur op metaal) scherp af.',
    },
    ...(showsChief
      ? [
          {
            id: 'chief',
            label:
              config.chargeLayout === 'chief-triad'
                ? locale === 'en'
                  ? 'Rule of tincture: chief triad'
                  : 'Kleurregel: schildhoofd-triade'
                : locale === 'en'
                  ? 'Rule of tincture: chief charges'
                  : 'Kleurregel: schildhoofdfiguren',
            passed: !chiefHasError,
            status: (chiefHasError ? 'error' : 'passed') as 'passed' | 'error',
            detail:
              config.chargeLayout === 'chief-triad'
                ? locale === 'en'
                  ? 'Both flanking emblems and the central beacon contrast sharply with the field.'
                  : 'Zowel de flankerende symbolen als het centrale schildhoofdsymbool contrasteren scherp met het veld.'
                : locale === 'en'
                  ? 'Accompanying charges in chief stand out clearly against their surface.'
                  : 'Begeleidende figuren bovenin contrasteren helder met hun drager.',
          },
        ]
      : []),
    {
      id: 'simplicity',
      label:
        locale === 'en'
          ? 'Legibility & heraldic restraint'
          : 'Leesbaarheid & heraldische eenvoud',
      passed:
        !issueIds.has('simplicity-too-many-tinctures') &&
        !issueIds.has('simplicity-busy-composition'),
      status:
        issueIds.has('simplicity-too-many-tinctures') ||
        issueIds.has('simplicity-busy-composition')
          ? 'warning'
          : 'passed',
      detail:
        locale === 'en'
          ? 'Balanced palette (2–3 tinctures) with strong clarity at both print and signet scale.'
          : 'Gebalanceerd kleurenpalet (2–3 tincturen) en krachtige leesbaarheid op afstand of zegelring.',
    },
  ];

  const statusHeadline =
    validation.status === 'valid'
      ? t.studio.coach.passedTitle
      : validation.status === 'warning'
        ? t.studio.coach.warningTitle
        : t.studio.coach.errorTitle;

  const statusSummary = validation.summary;

  return (
    <div className="space-y-6">
      {/* Heraldic Score Plate */}
      <div
        className={cn(
          'rounded-none border p-4',
          validation.status === 'valid' && 'border-[#D6D3CB] bg-[#EEEDE8]',
          validation.status === 'warning' &&
            'border-amber-700/40 bg-amber-50/40',
          validation.status === 'violation' &&
            'border-[#B5362B] bg-red-50/35'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {validation.status === 'valid' && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6341]" />
            )}
            {validation.status === 'warning' && (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            )}
            {validation.status === 'violation' && (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B5362B]" />
            )}
            <div>
              <h3 className="font-serif text-[18px] font-normal text-[#161613]">
                {statusHeadline}
              </h3>
              <p className="mt-1 text-[12px] leading-[18px] text-[#76746E]">
                {statusSummary}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span className="font-serif text-[28px] font-normal leading-none tabular-nums text-[#161613]">
              {validation.score}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.08em] text-[#76746E]">
              / 100
            </span>
          </div>
        </div>

        {/* Score Bar */}
        <div className="mt-3.5 h-px w-full overflow-hidden rounded-none bg-[#D6D3CB]">
          <div
            className={cn(
              'h-full rounded-none transition-all duration-300',
              validation.status === 'valid' && 'bg-[#161613]',
              validation.status === 'warning' && 'bg-amber-700',
              validation.status === 'violation' && 'bg-[#B5362B]'
            )}
            style={{ width: `${validation.score}%` }}
          />
        </div>

        {/* Prominent 1-click Auto-Fix CTA whenever a violation exists */}
        {!validation.isValid && (
          <Button
            type="button"
            onClick={applyAutoFixContrast}
            className="mt-3.5 w-full rounded-none bg-[#161613] text-[12px] font-normal text-white hover:bg-[#333333]"
          >
            <Wand2 className="h-3.5 w-3.5" />
            {t.studio.coach.autoFixButton}
          </Button>
        )}
      </div>

      {/* Detailed Violations & Warnings */}
      {validation.issues.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
            {locale === 'en' ? 'Findings' : 'Bevindingen'} (
            {validation.issues.length})
          </h4>
          <div className="space-y-2">
            {validation.issues.map((issue) => {
              const isError = issue.severity === 'error';
              return (
                <div
                  key={issue.id}
                  className={cn(
                    'rounded-none border p-3 text-[12px]',
                    isError
                      ? 'border-[#B5362B]/60 bg-[#FFFFFF]'
                      : 'border-amber-700/35 bg-[#FFFFFF]'
                  )}
                >
                  <div className="flex items-start gap-2">
                    {isError ? (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B5362B]" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    )}
                    <div className="space-y-1">
                      <p className="text-[#161613]">{issue.title}</p>
                      <p className="leading-[18px] text-[#76746E]">
                        {issue.message}
                      </p>
                      <p className="text-[#161613]">
                        {locale === 'en' ? 'Recommendation:' : 'Advies:'}{' '}
                        <span className="text-[#76746E]">
                          {issue.suggestion}
                        </span>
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
        <h4 className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
          {locale === 'en' ? 'Heraldic Checklist' : 'Heraldische controlelijst'}
        </h4>
        <ul className="divide-y divide-[#D6D3CB] rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
          {ruleChecklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2.5 px-3 py-2.5 text-[12px]"
            >
              {item.status === 'passed' && (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F6341]" />
              )}
              {item.status === 'warning' && (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              )}
              {item.status === 'error' && (
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B5362B]" />
              )}
              <div className="min-w-0">
                <p className="text-[#161613]">{item.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#76746E]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Access to the 3 Survey Proposals */}
      {proposals.length > 0 && (
        <div className="space-y-2.5 border-t border-[#D6D3CB] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
              <Sparkles className="h-3.5 w-3.5 text-[#B5362B]" />
              {locale === 'en'
                ? 'Your 3 Interview Proposals'
                : 'Uw 3 vragenlijst-voorstellen'}
            </h4>
            <span className="text-[11px] text-[#76746E]">
              {locale === 'en' ? '1-click apply' : '1-klik laden'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {proposals.map((proposal) => {
              const isSelected = selectedProposalId === proposal.id;
              const localizedMeta = localizeProposalMeta(
                proposal,
                proposalsLocale,
                locale
              );
              return (
                <button
                  key={proposal.id}
                  type="button"
                  onClick={() => applyProposal(proposal.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-center rounded-none border p-2.5 text-center transition-colors',
                    isSelected
                      ? 'border-[#161613] bg-[#EEEDE8]'
                      : 'border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]'
                  )}
                >
                  <CoatOfArmsSvg
                    config={proposal.config}
                    className="h-20 w-auto"
                  />
                  <span className="mt-1.5 font-serif text-[14px] leading-tight text-[#161613]">
                    {localizedMeta.title}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#76746E]">
                    {localizedMeta.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Expandable Saved Compositions Drawer */}
      <div className="overflow-hidden rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => setSavedDrawerOpen((prev) => !prev)}
          aria-expanded={savedDrawerOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-[#F6F5F1]"
        >
          <span className="flex items-center gap-2 text-[12px] text-[#161613]">
            <Archive className="h-3.5 w-3.5 text-[#76746E]" />
            {t.studio.export.savedDesigns}
            <span className="rounded-none border border-[#D6D3CB] bg-[#F6F5F1] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#76746E]">
              {savedCrests.length}
            </span>
          </span>
          {savedDrawerOpen ? (
            <ChevronUp className="h-4 w-4 text-[#76746E]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#76746E]" />
          )}
        </button>

        {savedDrawerOpen && (
          <div className="border-t border-[#D6D3CB] bg-[#F6F5F1] p-3">
            {savedCrests.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <p className="text-[12px] text-[#76746E]">
                  {locale === 'en'
                    ? 'You have not saved any family crests in this browser yet.'
                    : 'U heeft nog geen familiewapens lokaal opgeslagen in deze browser.'}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => saveCurrentCrest()}
                  className="h-8 rounded-none border-[#D6D3CB] bg-[#FFFFFF] text-[12px] font-normal text-[#161613] hover:border-[#161613]"
                >
                  <Bookmark className="h-3.5 w-3.5 text-[#76746E]" />
                  {locale === 'en'
                    ? 'Save current crest'
                    : 'Bewaar huidig wapen'}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {savedCrests.map((saved) => (
                  <div
                    key={saved.id}
                    className="flex items-center gap-3 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-2"
                  >
                    <CoatOfArmsSvg
                      config={saved.config}
                      className="h-14 w-12 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-[14px] text-[#161613]">
                        {saved.config.familyName.trim() ||
                          (locale === 'en' ? 'Untitled crest' : 'Naamloos wapen')}
                      </p>
                      <p className="font-mono text-[10px] text-[#76746E]">
                        {saved.referenceId} ·{' '}
                        {formatSavedDate(saved.savedAt, locale)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => loadSavedCrest(saved.id)}
                        className="h-7 rounded-none border-[#D6D3CB] bg-[#F6F5F1] px-2 text-[11px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#FFFFFF]"
                      >
                        <FolderOpen className="h-3 w-3" />
                        {locale === 'en' ? 'Load' : 'Laad'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteSavedCrest(saved.id)}
                        title={
                          locale === 'en'
                            ? 'Remove saved crest'
                            : 'Verwijder uit bewaarde wapens'
                        }
                        aria-label={`${
                          locale === 'en' ? 'Delete' : 'Verwijder'
                        } ${saved.config.familyName}`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-none border border-transparent text-[#76746E] transition-colors hover:border-[#B5362B] hover:text-[#B5362B]"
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
