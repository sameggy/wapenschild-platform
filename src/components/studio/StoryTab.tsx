'use client';

import React, { useState } from 'react';
import { BookOpen, Check, Copy, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  generateBlazon,
  generateSymbolismStory,
  getTincture,
} from '@/lib/heraldry';
import { useDesignStore } from '@/store/designStore';

export function StoryTab() {
  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);

  const [copied, setCopied] = useState(false);

  const blazon = generateBlazon(config);
  const story = generateSymbolismStory(config, surveyAnswers);

  const handleCopyBlazon = async () => {
    try {
      await navigator.clipboard.writeText(blazon);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="space-y-6">
      {/* Formal Dutch Blazon Box */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-sans text-sm font-semibold text-ink">
            <ScrollText className="h-4 w-4 text-gold" />
            Officiële Nederlandse Blazoenering
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyBlazon}
            className="h-7 border-hairline bg-ivory px-2.5 text-[11px] font-medium text-ink hover:border-gold"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-700" />
                Gekopieerd
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-ink-muted" />
                Kopieer
              </>
            )}
          </Button>
        </div>

        <div className="rounded-xl border border-gold/35 bg-parchment/70 p-4">
          <blockquote className="blazon-quote text-base leading-relaxed sm:text-lg">
            &ldquo;{blazon}&rdquo;
          </blockquote>
          <p className="mt-2.5 text-[11px] text-ink-muted">
            Opgesteld in klassieke Vlaams-Nederlandse wapenkundige terminologie — wordt automatisch bijgewerkt bij iedere aanpassing.
          </p>
        </div>
      </div>

      {/* Structured Symbolism Provenance List */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-sans text-sm font-semibold text-ink">
            <BookOpen className="h-4 w-4 text-gold" />
            Symboliek per onderdeel
          </h3>
          <span className="font-mono text-[10px] text-ink-muted">
            {story.referenceId}
          </span>
        </div>

        <div className="space-y-2">
          {story.items.map((item, idx) => {
            const tinctureInfo = item.tincture
              ? getTincture(item.tincture)
              : null;
            return (
              <div
                key={`${item.element}-${idx}`}
                className="rounded-lg border border-hairline bg-ivory p-3"
              >
                <div className="flex items-center gap-2">
                  {tinctureInfo && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/20"
                      style={{ backgroundColor: tinctureInfo.hex }}
                      title={tinctureInfo.name}
                    />
                  )}
                  <span className="text-xs font-semibold text-ink">
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {item.meaning}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Narrative Preview */}
      <div className="space-y-2.5 border-t border-hairline pt-4">
        <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Familieverhaal op uw Wapenbrief
        </h4>
        <div className="space-y-2.5 rounded-xl border border-hairline bg-parchment/55 p-3.5 text-xs leading-relaxed text-ink">
          {story.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
