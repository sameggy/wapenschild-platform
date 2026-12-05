"use client";

import { useMemo, type RefObject } from "react";
import { analyzeSurnameEtymology } from "@/lib/heraldry";
import type { SurveyAnswers } from "@/types/heraldry";

interface StepFamilyOriginProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
  nameError?: string | null;
  nameInputRef?: RefObject<HTMLInputElement | null>;
}

export function StepFamilyOrigin({
  answers,
  onUpdate,
  nameError,
  nameInputRef,
}: StepFamilyOriginProps) {
  const trimmedName = answers.familyName.trim();

  const etymology = useMemo(() => {
    if (trimmedName.length < 2) return null;
    return analyzeSurnameEtymology(trimmedName);
  }, [trimmedName]);

  return (
    <div className="mx-auto max-w-2xl">
      <span className="editorial-eyebrow">Stap 1 &middot; Familie</span>

      <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
        Uw familie &amp; oorsprong
      </h1>

      <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
        Uw familienaam, herkomst en familietraditie vormen het fundament voor de
        heraldische symboliek van het ontwerp.
      </p>

      <div className="mt-10 space-y-7">
        {/* Familienaam */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-family-name"
            className="block text-sm font-medium text-[#111827]"
          >
            Familienaam
          </label>
          <input
            ref={nameInputRef}
            id="wizard-family-name"
            type="text"
            value={answers.familyName}
            onChange={(e) => onUpdate({ familyName: e.target.value })}
            placeholder="Bijv. Eggermont, Vermeulen, Van Dijk"
            autoComplete="family-name"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "wizard-family-name-error" : undefined}
            className={`mt-2 h-11 w-full rounded-md border bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:outline-none focus:ring-2 ${
              nameError
                ? "border-[#A6262C] focus:border-[#A6262C] focus:ring-[#A6262C]/15"
                : "border-[#D1D5DB] focus:border-[#264B96] focus:ring-[#264B96]/15"
            }`}
          />
          {nameError && (
            <p
              id="wizard-family-name-error"
              className="mt-2 text-xs font-medium text-[#A6262C]"
            >
              {nameError}
            </p>
          )}

          {/* Smooth Etymology Analysis Card */}
          {etymology && (
            <div
              aria-live="polite"
              className="mt-4 rounded-md border border-[#E5E7EB] bg-[#F8F9FB] p-5 transition-opacity duration-200"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#264B96]">
                Etymologie
              </span>

              <p className="mt-2 font-serif text-xl font-normal text-[#111827]">
                {etymology.surname} &mdash; &ldquo;{etymology.literalMeaning}
                &rdquo;
              </p>

              {etymology.parts.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[#E5E7EB] pt-3">
                  {etymology.parts.map((part, index) => (
                    <li
                      key={`${part.morpheme}-${index}`}
                      className="flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#264B96]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <strong className="font-medium text-[#111827]">
                          {part.morpheme}
                        </strong>
                        <span className="text-[#4B5563]">
                          {" "}
                          &mdash; {part.meaning}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                {etymology.originNote}
              </p>
            </div>
          )}
        </div>

        {/* Plek, streek of stad */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-origin-place"
            className="block text-sm font-medium text-[#111827]"
          >
            Plek, streek of stad{" "}
            <span className="font-normal text-[#6B7280]">(optioneel)</span>
          </label>
          <p className="mt-1 text-xs text-[#6B7280]">
            Welke plek hoort bij jullie familie? Bv. Leuven, Gasthuisberg, de
            Westhoek
          </p>
          <input
            id="wizard-origin-place"
            type="text"
            value={answers.originPlace}
            onChange={(e) => onUpdate({ originPlace: e.target.value })}
            placeholder="Bv. Leuven, Gasthuisberg, de Westhoek"
            className="mt-2 h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>

        {/* Beroep, vak of traditie */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-craft"
            className="block text-sm font-medium text-[#111827]"
          >
            Beroep, vak of traditie{" "}
            <span className="font-normal text-[#6B7280]">(optioneel)</span>
          </label>
          <p className="mt-1 text-xs text-[#6B7280]">
            Loopt er een vak, roeping of traditie door de generaties? Bv.
            geneeskunde, houtbewerking, onderwijs
          </p>
          <input
            id="wizard-craft"
            type="text"
            value={answers.craftOrTradition}
            onChange={(e) => onUpdate({ craftOrTradition: e.target.value })}
            placeholder="Bv. geneeskunde, houtbewerking, onderwijs"
            className="mt-2 h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>

        {/* Oudste bekende generatie of jaartal */}
        <div className="min-w-0">
          <label
            htmlFor="wizard-founded-year"
            className="block text-sm font-medium text-[#111827]"
          >
            Oudste bekende generatie of jaartal{" "}
            <span className="font-normal text-[#6B7280]">(optioneel)</span>
          </label>
          <input
            id="wizard-founded-year"
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={answers.foundedYear}
            onChange={(e) => onUpdate({ foundedYear: e.target.value })}
            placeholder="Bv. 1785 of 2026"
            className="mt-2 h-11 w-full max-w-[220px] rounded-md border border-[#D1D5DB] bg-white px-3.5 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
          />
        </div>
      </div>
    </div>
  );
}
