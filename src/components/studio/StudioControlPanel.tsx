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

const STUDIO_TABS: StudioTabMeta[] = [
  {
    id: 'shield',
    label: 'Schild & Verdeling',
    shortLabel: 'Schild',
    icon: Shield,
  },
  {
    id: 'ordinary',
    label: 'Herautstuk',
    shortLabel: 'Herautstuk',
    icon: Layers,
  },
  {
    id: 'charges',
    label: 'Figuren',
    shortLabel: 'Figuren',
    icon: Sparkles,
  },
  {
    id: 'ornaments',
    label: 'Versierselen',
    shortLabel: 'Versierselen',
    icon: Crown,
  },
  {
    id: 'coach',
    label: 'Heraldische Coach',
    shortLabel: 'Coach',
    icon: ShieldCheck,
  },
  {
    id: 'story',
    label: 'Verhaal & Blazoen',
    shortLabel: 'Verhaal',
    icon: BookOpen,
  },
];

export interface StudioControlPanelProps {
  activeTab: StudioTabId;
  onTabChange: (tab: StudioTabId) => void;
}

export function StudioControlPanel({
  activeTab,
  onTabChange,
}: StudioControlPanelProps) {
  const config = useDesignStore((s) => s.config);
  const validation = validateCoatOfArms(config);
  const activeMeta =
    STUDIO_TABS.find((t) => t.id === activeTab) ?? STUDIO_TABS[0];

  return (
    <div className="archival-card overflow-hidden rounded-xl">
      {/* 6-Tab Navigation Header */}
      <div
        role="tablist"
        aria-label="Studio ontwerponderdelen"
        className="grid grid-cols-3 gap-1 border-b border-hairline bg-parchment/80 p-1.5 sm:grid-cols-6 lg:grid-cols-3"
      >
        {STUDIO_TABS.map((tab) => {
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
                'relative flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all',
                isActive
                  ? 'bg-ivory text-burgundy shadow-xs ring-1 ring-hairline font-semibold'
                  : 'text-ink-muted hover:bg-ivory/60 hover:text-ink'
              )}
            >
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  isActive ? 'text-burgundy' : 'text-gold'
                )}
              />
              <span className="truncate">{tab.label}</span>
              {showViolationDot && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-burgundy"
                  aria-label="Kleurregel geschonden"
                />
              )}
              {showWarningDot && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-amber-600"
                  aria-label="Heraldische tip beschikbaar"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div
        role="tabpanel"
        id={`studio-panel-${activeTab}`}
        aria-labelledby={`studio-tab-${activeTab}`}
        className="p-4 sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between border-b border-hairline/70 pb-3">
          <h2 className="font-heraldic text-xl font-semibold text-ink">
            {activeMeta.label}
          </h2>
          <span className="text-[11px] text-ink-muted">
            Wijzigingen worden direct getoond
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
