"use client";

import { Check } from "lucide-react";
import { VALUES } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import type { SurveyAnswers, ValueId } from "@/types/heraldry";

interface StepValuesProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

const VALUE_EN_MAP: Record<ValueId, { label: string; subtitle: string }> = {
  dienstbaarheid: {
    label: "Service",
    subtitle: "Care, devotion & quiet presence",
  },
  standvastigheid: {
    label: "Steadfastness",
    subtitle: "Fidelity, endurance & firm ground",
  },
  wijsheid: {
    label: "Wisdom",
    subtitle: "Insight, inquiry & measured judgment",
  },
  bescheidenheid: {
    label: "Humility",
    subtitle: "Simplicity, sincerity & quiet dignity",
  },
  verbondenheid: {
    label: "Kinship",
    subtitle: "Family bond, warmth & bridging worlds",
  },
  moed: {
    label: "Courage",
    subtitle: "Resolve, protection & initiative",
  },
  creativiteit: {
    label: "Creativity",
    subtitle: "Imagination, craft & renewal",
  },
  vrijheid: {
    label: "Freedom",
    subtitle: "Wide horizon, independence & open mind",
  },
  integriteit: {
    label: "Integrity",
    subtitle: "Honesty, justice & keeping one’s word",
  },
};

export function StepValues({ answers, onUpdate }: StepValuesProps) {
  const { locale, t } = useLocale();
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
      <span className="editorial-eyebrow">
        {t.wizard.stepPrefix} 2 &middot; {t.wizard.steps.values.shortLabel}
      </span>

      <h1 className="mt-4 font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
        {t.wizard.steps.values.title}
      </h1>

      <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
        {t.wizard.steps.values.subtitle}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
        <span>
          <strong className="font-medium text-[#111827]">
            {selected.length} {t.wizard.ofSeparator} 3
          </strong>{" "}
          {t.wizard.values.selectedLabel}
        </span>
        {selected.length < 1 ? (
          <span className="text-[#264B96]">{t.wizard.values.minHint}</span>
        ) : maxReached ? (
          <span>{t.wizard.values.maxHint}</span>
        ) : (
          <span>{t.wizard.values.instruction}</span>
        )}
      </div>

      <div
        role="group"
        aria-label={t.wizard.steps.values.label}
        className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {VALUES.map((option) => {
          const isSelected = selected.includes(option.id);
          const isDisabled = !isSelected && maxReached;
          const localized =
            locale === "en" ? VALUE_EN_MAP[option.id] : null;
          const label = localized?.label ?? option.label;
          const subtitle = localized?.subtitle ?? option.subtitle;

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
                <span className="min-w-0 text-sm font-medium text-[#111827]">
                  {label}
                </span>
                {isSelected && (
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#264B96]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                {subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Brief family story or note */}
      <div className="mt-10 border-t border-[#E5E7EB] pt-8">
        <label
          htmlFor="wizard-family-story"
          className="block text-sm font-medium text-[#111827]"
        >
          {t.wizard.origin.storyLabel}
        </label>
        <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
          {locale === "en"
            ? "What defines your family? A shared conviction, turning point, or quiet tradition you wish to pass down."
            : "Wat typeert jullie familie? Een gedeelde overtuiging, kantelpunt of gewoonte die u wilt meegeven."}
        </p>
        <textarea
          id="wizard-family-story"
          rows={4}
          value={answers.familyStory}
          onChange={(e) => onUpdate({ familyStory: e.target.value })}
          placeholder={t.wizard.origin.storyPlaceholder}
          className="mt-2.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#264B96] focus:outline-none focus:ring-2 focus:ring-[#264B96]/15"
        />
      </div>
    </div>
  );
}
