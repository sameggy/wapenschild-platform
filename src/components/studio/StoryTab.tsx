'use client';

import React, { useState } from 'react';
import { BookOpen, Check, Copy, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  generateBlazon,
  generateSymbolismStory,
  getTincture,
} from '@/lib/heraldry';
import { useLocale } from '@/lib/i18n';
import { useDesignStore } from '@/store/designStore';
import { localizeTinctureName } from './studioI18n';

export function StoryTab() {
  const { locale, t } = useLocale();
  const config = useDesignStore((s) => s.config);
  const surveyAnswers = useDesignStore((s) => s.surveyAnswers);

  const [copied, setCopied] = useState(false);

  const blazon = generateBlazon(config, locale);
  const story = generateSymbolismStory(config, surveyAnswers, { locale });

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
      {/* Formal Heraldic Blazon Box */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            <ScrollText className="h-3.5 w-3.5 text-[#B5362B]" />
            {locale === 'en'
              ? 'Official Heraldic Blazon'
              : 'Nederlandse Blazoenering'}
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyBlazon}
            className="h-7 rounded-none border-[#D6D3CB] bg-[#FFFFFF] px-2.5 text-[11px] font-normal text-[#161613] hover:border-[#161613] hover:bg-[#EEEDE8]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#1F6341]" />
                {t.result.actions.linkCopied}
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-[#76746E]" />
                {locale === 'en' ? 'Copy' : 'Kopieer'}
              </>
            )}
          </Button>
        </div>

        <div className="rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-4">
          <blockquote className="border-l border-[#161613] pl-4 font-serif text-[16px] italic leading-[24px] text-[#161613]">
            &ldquo;{blazon}&rdquo;
          </blockquote>
          <p className="mt-2.5 text-[11px] text-[#76746E]">
            {locale === 'en'
              ? 'Composed in classical Low Countries heraldic blazon terminology — updated automatically with every edit.'
              : 'Opgesteld in klassieke Vlaams-Nederlandse wapenkundige terminologie — wordt automatisch bijgewerkt bij iedere aanpassing.'}
          </p>
        </div>
      </div>

      {/* Structured Symbolism Provenance List */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-sans text-[12px] tracking-[0.04em] text-[#161613] uppercase">
            <BookOpen className="h-3.5 w-3.5 text-[#B5362B]" />
            {locale === 'en'
              ? 'Symbolism by Element'
              : 'Symboliek per onderdeel'}
          </h3>
          <span className="font-mono text-[10px] text-[#76746E]">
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
                className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-3"
              >
                <div className="flex items-center gap-2">
                  {tinctureInfo && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-none border border-black/15"
                      style={{ backgroundColor: tinctureInfo.hex }}
                      title={localizeTinctureName(tinctureInfo, locale).name}
                    />
                  )}
                  <span className="text-[12px] text-[#161613]">
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[18px] text-[#76746E]">
                  {item.meaning}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Narrative Preview */}
      <div className="space-y-2.5 border-t border-[#D6D3CB] pt-4">
        <h4 className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#76746E]">
          {locale === 'en'
            ? 'Summary for Your Armorial Certificate'
            : 'Samenvatting voor uw Wapenbrief'}
        </h4>
        <div className="space-y-2.5 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-3.5 text-[12px] leading-[19px] text-[#76746E]">
          {story.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
