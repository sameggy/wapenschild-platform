"use client";

import { useMemo, useState } from "react";
import { Check, ScrollText, X } from "lucide-react";
import {
  ORNAMENT_STYLES,
  SHIELD_SHAPES,
  getMottosForValues,
} from "@/lib/heraldry";
import type {
  OrnamentStyle,
  ShieldShape,
  SurveyAnswers,
} from "@/types/heraldry";

interface StepStyleMottoProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

function ShieldShapeOutline({ shape }: { shape: ShieldShape }) {
  return (
    <svg viewBox="0 0 40 46" className="h-11 w-10 shrink-0" aria-hidden="true">
      {shape === "spanish" && (
        <path
          d="M5 4 H35 V25 C35 35.5 28.5 42 20 42 C11.5 42 5 35.5 5 25 Z"
          fill="#EFE9DC"
          stroke="#7C1D26"
          strokeWidth="1.6"
        />
      )}
      {shape === "french" && (
        <path
          d="M5 4 H35 V27 C35 34.5 27 36.5 20 42.5 C13 36.5 5 34.5 5 27 Z"
          fill="#EFE9DC"
          stroke="#7C1D26"
          strokeWidth="1.6"
        />
      )}
      {shape === "english" && (
        <path
          d="M5 4 H35 V17 C35 28 28 36 20 42.5 C12 36 5 28 5 17 Z"
          fill="#EFE9DC"
          stroke="#7C1D26"
          strokeWidth="1.6"
        />
      )}
      {shape === "lozenge" && (
        <polygon
          points="20,3 36,23 20,43 4,23"
          fill="#EFE9DC"
          stroke="#7C1D26"
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
}

export function StepStyleMotto({ answers, onUpdate }: StepStyleMottoProps) {
  const [mottoLang, setMottoLang] = useState<"all" | "nl" | "la">("all");

  const activeShape: ShieldShape = answers.preferredShieldShape ?? "spanish";
  const activeOrnaments: OrnamentStyle = answers.preferredOrnaments ?? "full";

  const prioritizedMottos = useMemo(() => {
    const sorted = getMottosForValues(answers.values);
    if (mottoLang === "all") return sorted;
    return sorted.filter((m) => m.language === mottoLang);
  }, [answers.values, mottoLang]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="font-engraved text-[10.5px] font-semibold tracking-[0.16em] text-gold">
          Stap 5 van 6 • Vormgeving &amp; Devies
        </p>
        <h2 className="font-heraldic mt-1.5 text-3xl font-semibold text-ink">
          Stijl, Versierselen &amp; Wapenspreuk
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Bepaal de historische schildvorm, kies of uw wapen met steekhelm en
          helmteken wordt getoond, en kies een persoonlijke wapenspreuk.
        </p>
      </div>

      {/* Shield Shape Picker */}
      <div>
        <h3 className="font-heraldic text-xl font-semibold text-ink">
          Schildvorm
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {SHIELD_SHAPES.map((shape) => {
            const isSelected = activeShape === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => onUpdate({ preferredShieldShape: shape.id })}
                aria-pressed={isSelected}
                className={`flex items-start gap-3.5 rounded-xl border p-3.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isSelected
                    ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                    : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/35"
                }`}
              >
                <ShieldShapeOutline shape={shape.id} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heraldic text-lg font-semibold text-ink">
                      {shape.label}
                    </span>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-burgundy text-parchment">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-burgundy/85">
                    {shape.subtitle}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-ink-muted">
                    {shape.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* External Ornaments Picker */}
      <div className="border-t border-hairline pt-6">
        <h3 className="font-heraldic text-xl font-semibold text-ink">
          Uiterlijke versierselen
        </h3>
        <p className="mt-0.5 text-xs text-ink-muted">
          Volgens Vlaams-Nederlandse burgerlijke heraldiek met gesloten stalen
          steekhelm, wrong en dekkleden in uw wapenkleuren.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {ORNAMENT_STYLES.map((style) => {
            const isSelected = activeOrnaments === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdate({ preferredOrnaments: style.id })}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isSelected
                    ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                    : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/35"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-heraldic text-lg font-semibold leading-tight text-ink">
                      {style.label}
                    </span>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-burgundy text-parchment">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-burgundy/85">
                    {style.subtitle}
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {style.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Motto Picker & Custom Inputs */}
      <div className="border-t border-hairline pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-gold" aria-hidden="true" />
            <h3 className="font-heraldic text-xl font-semibold text-ink">
              Wapenspreuk (Devies)
            </h3>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-hairline bg-parchment p-0.5 text-xs">
            {(
              [
                { id: "all", label: "Alle" },
                { id: "nl", label: "Nederlands" },
                { id: "la", label: "Latijn" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMottoLang(tab.id)}
                className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                  mottoLang === tab.id
                    ? "bg-burgundy text-parchment"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Curated Motto Chips */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          {prioritizedMottos.slice(0, 10).map((motto) => {
            const isSelected =
              answers.motto.trim().toLowerCase() ===
              motto.text.trim().toLowerCase();

            return (
              <button
                key={motto.id}
                type="button"
                onClick={() =>
                  onUpdate({
                    motto: motto.text,
                    mottoTranslation: motto.translation,
                  })
                }
                aria-pressed={isSelected}
                className={`rounded-lg border px-3 py-1.5 text-left transition-all ${
                  isSelected
                    ? "border-burgundy bg-burgundy text-parchment shadow-2xs"
                    : "border-hairline bg-ivory text-ink hover:border-gold/70 hover:bg-parchment"
                }`}
              >
                <span className="block text-xs font-medium">{motto.text}</span>
                {motto.language === "la" && (
                  <span
                    className={`block text-[10px] italic ${
                      isSelected ? "text-parchment/80" : "text-ink-muted"
                    }`}
                  >
                    “{motto.translation}”
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Custom Motto & Translation Inputs */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="wizard-motto"
                className="block text-sm font-medium text-ink"
              >
                Eigen wapenspreuk
              </label>
              {answers.motto.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({ motto: "", mottoTranslation: "" })
                  }
                  className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-burgundy"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Geen spreuk</span>
                </button>
              )}
            </div>
            <input
              id="wizard-motto"
              type="text"
              maxLength={60}
              value={answers.motto}
              onChange={(e) =>
                onUpdate({
                  motto: e.target.value,
                  mottoTranslation:
                    answers.mottoTranslation === answers.motto ||
                    !answers.mottoTranslation
                      ? e.target.value
                      : answers.mottoTranslation,
                })
              }
              placeholder="Bijv. Standvastig in Trouw"
              className="mt-1.5 w-full rounded-lg border border-hairline bg-parchment/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-gold focus:bg-ivory focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>

          <div>
            <label
              htmlFor="wizard-motto-translation"
              className="block text-sm font-medium text-ink"
            >
              Vertaling / betekenis{" "}
              <span className="font-normal text-ink-muted">(optioneel)</span>
            </label>
            <input
              id="wizard-motto-translation"
              type="text"
              maxLength={80}
              value={answers.mottoTranslation}
              onChange={(e) => onUpdate({ mottoTranslation: e.target.value })}
              placeholder="Bijv. Moedig en Trouw (voor Latijnse spreuken)"
              className="mt-1.5 w-full rounded-lg border border-hairline bg-parchment/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-gold focus:bg-ivory focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
