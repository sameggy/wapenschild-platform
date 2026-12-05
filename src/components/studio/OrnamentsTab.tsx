'use client';

import React, { useState } from 'react';
import { ChargeIcon } from '@/components/heraldry';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CHARGES,
  CURATED_MOTTOS,
  ORNAMENT_STYLES,
  getCharge,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';

export function OrnamentsTab() {
  const config = useDesignStore((s) => s.config);
  const updateConfig = useDesignStore((s) => s.updateConfig);

  const [mottoLang, setMottoLang] = useState<'alle' | 'nl' | 'la'>('alle');

  const filteredMottos =
    mottoLang === 'alle'
      ? CURATED_MOTTOS
      : CURATED_MOTTOS.filter((m) => m.language === mottoLang);

  const activeCrestCharge = config.crestCharge ?? config.mainCharge;

  return (
    <div className="space-y-6">
      {/* Ornament Styles */}
      <div className="space-y-2.5">
        <h3 className="font-sans text-sm font-semibold text-ink">
          Helm, dekkleden &amp; helmteken
        </h3>
        <div className="space-y-2">
          {ORNAMENT_STYLES.map((style) => {
            const active = config.ornaments === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => updateConfig({ ornaments: style.id })}
                aria-pressed={active}
                className={cn(
                  'block w-full rounded-lg border p-3 text-left transition-all',
                  active
                    ? 'border-burgundy bg-burgundy/[0.06] ring-1 ring-burgundy/35'
                    : 'border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/60'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    {style.label}
                  </span>
                  <span className="rounded-full border border-hairline bg-parchment px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                    {style.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                  {style.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crest Charge Selector (when full) */}
      {config.ornaments === 'full' && (
        <div className="space-y-3 rounded-xl border border-hairline bg-parchment/55 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink">
                Helmteken boven de steekhelm
              </h4>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Huidig: <strong className="text-ink">{getCharge(activeCrestCharge).name}</strong>
                {!config.crestCharge && ' (volgt hoofdfiguur)'}
              </p>
            </div>
            {config.crestCharge && (
              <button
                type="button"
                onClick={() => updateConfig({ crestCharge: undefined })}
                className="text-[11px] font-medium text-burgundy underline-offset-2 hover:underline"
              >
                Volg hoofdfiguur
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {CHARGES.map((charge) => {
              const active = activeCrestCharge === charge.id;
              return (
                <button
                  key={charge.id}
                  type="button"
                  onClick={() => updateConfig({ crestCharge: charge.id })}
                  aria-pressed={active}
                  title={charge.name}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-md border p-1.5 transition-all',
                    active
                      ? 'border-burgundy bg-burgundy/[0.08] ring-1 ring-burgundy/35'
                      : 'border-hairline bg-ivory hover:border-gold/70'
                  )}
                >
                  <ChargeIcon
                    charge={charge.id}
                    tincture={config.chargeColor}
                    size={26}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium text-ink">
                    {charge.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Motto Controls */}
      <div className="space-y-4 border-t border-hairline pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-sans text-sm font-semibold text-ink">
              Wapenspreuk (devieslint)
            </h3>
            <p className="text-xs text-ink-muted">
              Toon een familie-devies op het lint onder het wapenschild.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.showMotto}
            onClick={() => updateConfig({ showMotto: !config.showMotto })}
            className={cn(
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors',
              config.showMotto
                ? 'border-burgundy bg-burgundy'
                : 'border-hairline bg-linen'
            )}
          >
            <span className="sr-only">Toon wapenspreuk</span>
            <span
              className={cn(
                'inline-block h-4 w-4 rounded-full bg-ivory shadow-xs transition-transform',
                config.showMotto ? 'translate-x-5' : 'translate-x-1'
              )}
            />
          </button>
        </div>

        <div className={cn('space-y-3', !config.showMotto && 'opacity-55')}>
          <div className="space-y-1.5">
            <Label htmlFor="studio-motto" className="text-xs font-semibold text-ink">
              Spreuk op het lint
            </Label>
            <Input
              id="studio-motto"
              value={config.motto}
              onChange={(e) =>
                updateConfig(
                  { motto: e.target.value, showMotto: true },
                  { recordHistory: false }
                )
              }
              placeholder="Bijv. Standvastig in Trouw"
              maxLength={100}
              className="border-hairline bg-ivory text-ink focus-visible:ring-gold"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="studio-motto-translation"
              className="text-xs font-semibold text-ink"
            >
              Betekenis / Nederlandse vertaling (voor op de Wapenbrief)
            </Label>
            <Input
              id="studio-motto-translation"
              value={config.mottoTranslation ?? ''}
              onChange={(e) =>
                updateConfig(
                  { mottoTranslation: e.target.value || undefined },
                  { recordHistory: false }
                )
              }
              placeholder="Optioneel bij Latijnse spreuk"
              maxLength={120}
              className="border-hairline bg-ivory text-ink focus-visible:ring-gold"
            />
          </div>
        </div>

        {/* Curated Motto Chips */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              Klassieke wapenspreuken
            </span>
            <div className="inline-flex rounded-md border border-hairline bg-parchment p-0.5 text-[11px]">
              {(
                [
                  { id: 'alle', label: 'Alle' },
                  { id: 'nl', label: 'Nederlands' },
                  { id: 'la', label: 'Latijn' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMottoLang(tab.id)}
                  className={cn(
                    'rounded px-2 py-0.5 font-medium transition-colors',
                    mottoLang === tab.id
                      ? 'bg-ivory text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {filteredMottos.map((item) => {
              const selected =
                config.showMotto &&
                config.motto.trim().toLowerCase() === item.text.toLowerCase();
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    updateConfig({
                      motto: item.text,
                      mottoTranslation: item.translation,
                      showMotto: true,
                    })
                  }
                  title={`${item.translation} — ${item.meaning}`}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-left text-xs transition-all',
                    selected
                      ? 'border-burgundy bg-burgundy text-parchment'
                      : 'border-hairline bg-ivory text-ink hover:border-gold hover:bg-parchment/70'
                  )}
                >
                  <span className="font-medium">{item.text}</span>
                  {item.language === 'la' && (
                    <span
                      className={cn(
                        'ml-1 text-[10px]',
                        selected ? 'text-parchment/80' : 'text-ink-muted'
                      )}
                    >
                      (LA)
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
