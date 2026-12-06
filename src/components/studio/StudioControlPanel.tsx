'use client';

import React from 'react';
import {
  BookOpen,
  Crown,
  Layers,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { validateCoatOfArms } from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';
import { ShieldTab } from './ShieldTab';
import { OrdinaryTab } from './OrdinaryTab';
import { ChargesTab } from './ChargesTab';
import { OrnamentsTab } from './OrnamentsTab';
import { CoachTab } from './CoachTab';
import { StoryTab } from './StoryTab';

export type StudioTabId =
  | 'shield'
  | 'ordinary'
  | 'charges'
  | 'ornaments'
  | 'coach'
  | 'story';

interface StudioTabMeta {
  id: StudioTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface StudioControlPanelProps {
  activeTab: StudioTabId;
  onTabChange: (tab: StudioTabId) => void;
}

export function StudioControlPanel({
  activeTab,
  onTabChange,
}: StudioControlPanelProps) {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const validation = validateCoatOfArms(config, locale);

  const studioTabs: StudioTabMeta[] = [
    {
      id: 'shield',
      label: t.studio.tabs.shield.label,
      shortLabel: t.studio.tabs.shield.shortLabel,
      icon: Shield,
    },
    {
      id: 'ordinary',
      label: t.studio.tabs.ordinary.label,
      shortLabel: t.studio.tabs.ordinary.shortLabel,
      icon: Layers,
    },
    {
      id: 'charges',
      label: t.studio.tabs.charges.label,
      shortLabel: t.studio.tabs.charges.shortLabel,
      icon: Sparkles,
    },
    {
      id: 'ornaments',
      label: t.studio.tabs.ornaments.label,
      shortLabel: t.studio.tabs.ornaments.shortLabel,
      icon: Crown,
    },
    {
      id: 'coach',
      label: t.studio.tabs.coach.label,
      shortLabel: t.studio.tabs.coach.shortLabel,
      icon: ShieldCheck,
    },
    {
      id: 'story',
      label: t.studio.tabs.story.label,
      shortLabel: t.studio.tabs.story.shortLabel,
      icon: BookOpen,
    },
  ];

  const activeMeta =
    studioTabs.find((tab) => tab.id === activeTab) ?? studioTabs[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* 6-Tab Segmented Inspector Navigation */}
      <div className="border-b border-zinc-200/75 bg-white p-2">
        <div
          role="tablist"
          aria-label={
            locale === 'en'
              ? 'Studio design sections'
              : 'Studio ontwerponderdelen'
          }
          className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100/80 p-1 sm:grid-cols-6 lg:grid-cols-3"
        >
          {studioTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const showViolationDot =
              tab.id === 'coach' && !validation.isValid;
            const showWarningDot =
              tab.id === 'coach' &&
              validation.isValid &&
              validation.status === 'warning';

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`studio-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`studio-panel-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'relative flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-all sm:px-2.5',
                  isActive
                    ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-zinc-500 hover:text-zinc-950'
                )}
              >
                <Icon
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    isActive ? 'text-zinc-950' : 'text-zinc-400'
                  )}
                />
                <span className="truncate">{tab.shortLabel}</span>
                {showViolationDot && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#A6262C]"
                    aria-label={t.studio.coach.errorTitle}
                  />
                )}
                {showWarningDot && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-amber-600"
                    aria-label={t.studio.coach.warningTitle}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div
        role="tabpanel"
        id={`studio-panel-${activeTab}`}
        aria-labelledby={`studio-tab-${activeTab}`}
        className="min-w-0 p-4 sm:p-5"
      >
        <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-zinc-100 pb-3">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-zinc-950">
            {activeMeta.label}
          </h2>
          <span className="text-[11px] text-zinc-400">
            {locale === 'en' ? 'Live preview' : 'Directe weergave'}
          </span>
        </div>

        {activeTab === 'shield' && <ShieldTab />}
        {activeTab === 'ordinary' && <OrdinaryTab />}
        {activeTab === 'charges' && <ChargesTab />}
        {activeTab === 'ornaments' && <OrnamentsTab />}
        {activeTab === 'coach' && <CoachTab />}
        {activeTab === 'story' && <StoryTab />}
      </div>
    </div>
  );
}
