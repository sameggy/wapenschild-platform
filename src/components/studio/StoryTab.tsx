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
          <h3 className="flex items-center gap-1.5 font-sans text-sm font-medium text-[#111827]">
            <ScrollText className="h-4 w-4 text-[#264B96]" />
            Nederlandse Blazoenering
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyBlazon}
            className="h-7 border-[#E5E7EB] bg-white px-2.5 text-[11px] font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#1F6341]" />
                Gekopieerd
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-[#6B7280]" />
                Kopieer
              </>
            )}
          </Button>
        </div>

        <div className="rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-4">
          <blockquote className="editorial-quote font-serif text-base italic leading-relaxed text-[#111827]">
            &ldquo;{blazon}&rdquo;
          </blockquote>
          <p className="mt-2.5 text-[11px] text-[#6B7280]">
            Opgesteld in klassieke Vlaams-Nederlandse wapenkundige terminologie — wordt automatisch bijgewerkt bij iedere aanpassing.
          </p>
        </div>
      </div>

      {/* Structured Symbolism Provenance List */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-sans text-sm font-medium text-[#111827]">
            <BookOpen className="h-4 w-4 text-[#264B96]" />
            Symboliek per onderdeel
          </h3>
          <span className="font-mono text-[10px] text-[#6B7280]">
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
                className="rounded-md border border-[#E5E7EB] bg-white p-3"
              >
                <div className="flex items-center gap-2">
                  {tinctureInfo && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-xs border border-black/15"
                      style={{ backgroundColor: tinctureInfo.hex }}
                      title={tinctureInfo.name}
                    />
                  )}
                  <span className="text-xs font-medium text-[#111827]">
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                  {item.meaning}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Narrative Preview */}
      <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4">
        <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B7280]">
          Samenvatting voor uw Wapenbrief
        </h4>
        <div className="space-y-2.5 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-3.5 text-xs leading-relaxed text-[#4B5563]">
          {story.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
