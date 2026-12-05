"use client";

import { Check } from "lucide-react";
import { VALUES } from "@/lib/heraldry";
import type { SurveyAnswers, ValueId } from "@/types/heraldry";

interface StepValuesProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

export function StepValues({ answers, onUpdate }: StepValuesProps) {
  const selected = answers.values;
  const maxReached = selected.length >= 3;

  function toggleValue(id: ValueId) {
    const exists = selected.includes(id);
    if (exists) {
      if (selected.length <= 1) return;
      onUpdate({ values: selected.filter((v) => v !== id) });
      return;
    }
    if (selected.length >= 3) return;
    onUpdate({ values: [...selected, id] });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <span className="editorial-eyebrow">Stap 2 &middot; Waarden</span>

      <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
        Waar staat jullie familie voor?
      </h1>

      <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
        Kies twee tot drie kernwaarden die het beste verwoorden wat jullie
        belangrijk vinden en willen doorgeven.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
        <span>
          Gekozen:{" "}
          <strong className="font-medium text-[#111827]">
            {selected.length} van 3
          </strong>{" "}
          kernwaarden
        </span>
        {selected.length < 2 ? (
          <span className="text-[#264B96]">
            Kies bij voorkeur nog minstens {2 - selected.length} waarde
          </span>
        ) : maxReached ? (
          <span>Klik op een gekozen waarde om te wijzigen</span>
        ) : (
          <span>U kunt desgewenst nog 1 waarde toevoegen</span>
        )}
      </div>

      <div
        role="group"
        aria-label="Kernwaarden van uw familie"
        className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {VALUES.map((option) => {
          const isSelected = selected.includes(option.id);
          const isDisabled = !isSelected && maxReached;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggleValue(option.id)}
              aria-pressed={isSelected}
              disabled={isDisabled}
              className={`min-w-0 rounded-md border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-1 ${
                isSelected
                  ? "cursor-pointer border-[#264B96] bg-[#EEF2FA]"
                  : isDisabled
                    ? "cursor-not-allowed border-[#E5E7EB] bg-white opacity-55"
                    : "cursor-pointer border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium text-[#111827]">
                  {option.label}
                </span>
                {isSelected && (
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#264B96]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                {option.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Familieverhaal of anekdote */}
      <div className="mt-10 border-t border-[#E5E7EB] pt-8">
        <label
          htmlFor="wizard-family-story"
          className="block text-sm font-medium text-[#111827]"
        >
          Familieverhaal of anekdote{" "}
          <span className="font-normal text-[#6B7280]">(optioneel)</span>
        </label>
        <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
          Wat typeert jullie familie? Een gedeelde overtuiging, kantelpunt of
          gewoonte die u wilt meegeven.
        </p>
        <textarea
          id="wizard-family-story"
          rows={4}
          value={answers.familyStory}
          onChange={(e) => onUpdate({ familyStory: e.target.value })}
          placeholder="Bv. We komen uit een familie van zorgverleners en onderwijzers waar de deur altijd openstond en we elkaar vooruit hielpen..."
          className="mt-2.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
        />
      </div>
    </div>
  );
}
