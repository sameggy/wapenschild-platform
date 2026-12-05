"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { synthesizePersonalMottos } from "@/lib/heraldry";
import type { MottoSuggestion, SurveyAnswers } from "@/types/heraldry";

interface StepMottoProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

export function StepMotto({ answers, onUpdate }: StepMottoProps) {
  const suggestions = useMemo(
    () => synthesizePersonalMottos(answers),
    [answers]
  );

  const normalizedCurrent = answers.motto.trim().toLowerCase();

  function handleSelectSuggestion(suggestion: MottoSuggestion) {
    onUpdate({
      motto: suggestion.dutch,
      mottoLatin: suggestion.latin,
    });
  }

  function handleToggleLatin(checked: boolean) {
    if (checked && !answers.mottoLatin.trim()) {
      const matched = suggestions.find(
        (s) => s.dutch.trim().toLowerCase() === normalizedCurrent
      );
      onUpdate({
        useLatinOnRibbon: true,
        mottoLatin: matched?.latin ?? suggestions[0]?.latin ?? "",
      });
      return;
    }
    onUpdate({ useLatinOnRibbon: checked });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <span className="editorial-eyebrow">Stap 3 &middot; Spreuk</span>

      <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
        Uw persoonlijke wapenspreuk
      </h1>

      <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
        Vat in &eacute;&eacute;n korte zin samen waar jullie familie voor staat.
      </p>

      {/* Personal Dutch Motto Input */}
      <div className="mt-9">
        <label
          htmlFor="wizard-motto-dutch"
          className="block text-sm font-medium text-[#111827]"
        >
          Wapenspreuk
        </label>
        <input
          id="wizard-motto-dutch"
          type="text"
          value={answers.motto}
          onChange={(e) => onUpdate({ motto: e.target.value })}
          placeholder="Bv. Door anderen op te tillen, stijgen wij"
          className="mt-2 h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
        />
      </div>

      {/* 3 Personalized Dutch Suggestions */}
      <div className="mt-8">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
          Persoonlijk samengestelde voorstellen
        </p>

        <div className="mt-3 space-y-3">
          {suggestions.map((suggestion) => {
            const isSelected =
              normalizedCurrent.length > 0 &&
              normalizedCurrent === suggestion.dutch.trim().toLowerCase();

            return (
              <button
                key={suggestion.id}
                type="button"
                onClick={() => handleSelectSuggestion(suggestion)}
                aria-pressed={isSelected}
                className={`block w-full cursor-pointer rounded-md border p-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-1 ${
                  isSelected
                    ? "border-[#264B96] bg-[#EEF2FA]"
                    : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-serif text-lg font-normal leading-snug text-[#111827]">
                    &ldquo;{suggestion.dutch}&rdquo;
                  </p>
                  {isSelected && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#264B96]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Gekozen
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  {suggestion.rationale}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Classic Latin Translation Toggle */}
      <div className="mt-9 border-t border-[#E5E7EB] pt-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={answers.useLatinOnRibbon}
            onChange={(e) => handleToggleLatin(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 rounded border-[#D1D5DB] accent-[#264B96]"
          />
          <span className="text-sm leading-relaxed text-[#4B5563]">
            Toon ook een klassieke Latijnse vertaling op het wapenspreuklint
            (optioneel)
          </span>
        </label>

        {answers.useLatinOnRibbon && (
          <div className="mt-4 pl-7">
            <label
              htmlFor="wizard-motto-latin"
              className="block text-xs font-medium uppercase tracking-[0.06em] text-[#6B7280]"
            >
              Latijnse weergave op het lint
            </label>
            <input
              id="wizard-motto-latin"
              type="text"
              value={answers.mottoLatin}
              onChange={(e) => onUpdate({ mottoLatin: e.target.value })}
              placeholder="Bv. Levando Alios Ascendimus"
              className="mt-1.5 h-10 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
            />
            <p className="mt-1.5 text-xs text-[#6B7280]">
              Uw Nederlandse wapenspreuk blijft volledig opgenomen in het
              wapendossier.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
