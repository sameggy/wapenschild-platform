"use client";

import { Check, ShieldCheck } from "lucide-react";
import {
  VALUES,
  getPreferredContrastTincture,
  getRegion,
  getTincture,
  getValue,
  isColour,
  isMetal,
} from "@/lib/heraldry";
import type { SurveyAnswers, ValueId } from "@/types/heraldry";

interface StepValuesProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

const MAX_VALUES = 2;

export function StepValues({ answers, onUpdate }: StepValuesProps) {
  const selectedList = answers.values;

  const toggleValue = (id: ValueId) => {
    if (selectedList.includes(id)) {
      onUpdate({
        values: selectedList.filter((item) => item !== id),
      });
      return;
    }

    if (selectedList.length >= MAX_VALUES) {
      onUpdate({
        values: [selectedList[1], id],
      });
      return;
    }

    onUpdate({
      values: [...selectedList, id],
    });
  };

  // Live Rule-of-Tincture explanation tailored to current selection
  const tinctureNote = (() => {
    const tinctures = selectedList.map((v) => getTincture(getValue(v).tincture));
    const metals = tinctures.filter((t) => isMetal(t.id));
    const colours = tinctures.filter((t) => isColour(t.id));
    const regionTincture = getTincture(getRegion(answers.region).defaultTincture);

    if (tinctures.length === 0) {
      return `Zonder specifieke waardekeuze gebruikt het atelier de streektinctuur ${regionTincture.name} gecombineerd met contrasterend metaal volgens de kleurregel.`;
    }

    if (colours.length === 1 && metals.length === 1) {
      return `Ideaal heraldisch contrast: de kleur ${colours[0].name} vormt het veld en het metaal ${metals[0].name} draagt uw wapenfiguur — volledig volgens de klassieke kleurregel.`;
    }

    if (colours.length === 2) {
      const pairingMetal = getTincture(
        getPreferredContrastTincture(colours[0].id)
      );
      return `U koos twee kleuren (${colours[0].name} en ${colours[1].name}). Om de kleurregel strikt te bewaren voegt onze engine automatisch het contrasterende metaal ${pairingMetal.name} toe voor figuren en accenten, en biedt een gedeeld veld in de voorstellen.`;
    }

    if (metals.length === 2) {
      return `U koos beide metalen (Goud en Zilver). Omdat metaal niet op metaal mag liggen, verankert onze engine het schild met uw streekkleur ${regionTincture.name} zodat elk symbool haarscherp afsteekt.`;
    }

    if (colours.length === 1) {
      const pairingMetal = getTincture(
        getPreferredContrastTincture(colours[0].id)
      );
      return `De kleur ${colours[0].name} wordt automatisch in balans gebracht met het metaal ${pairingMetal.name}. Kies gerust nog een tweede kernwaarde.`;
    }

    return `Het metaal ${metals[0].name} wordt gecombineerd met de streekkleur ${regionTincture.name} voor maximaal contrast volgens de kleurregel.`;
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-engraved text-[10.5px] font-semibold tracking-[0.16em] text-gold">
            Stap 3 van 6 • Tincturen &amp; Kleurregel
          </p>
          <h2 className="font-heraldic mt-1.5 text-3xl font-semibold text-ink">
            Kernwaarden &amp; Karakter
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            In de heraldiek draagt elke kleur en elk metaal een eigen betekenis.
            Kies tot <strong>twee</strong> waarden die uw familie kenmerken.
          </p>
        </div>

        <span className="inline-flex items-center rounded-full border border-gold/45 bg-parchment px-3 py-1 text-xs font-medium text-ink">
          {selectedList.length} / {MAX_VALUES} gekozen
        </span>
      </div>

      {/* Live Kleurregel Balance Callout */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-900/20 bg-emerald-950/[0.04] p-4 text-xs leading-relaxed text-ink sm:text-sm">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-emerald-950">
            Automatische Kleurregel-balans
          </p>
          <p className="mt-0.5 text-ink-muted">{tinctureNote}</p>
        </div>
      </div>

      {/* Values Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {VALUES.map((val) => {
          const isSelected = selectedList.includes(val.id);
          const tincture = getTincture(val.tincture);
          const kindLabel = tincture.kind === "metal" ? "Metaal" : "Kleur";

          return (
            <button
              key={val.id}
              type="button"
              onClick={() => toggleValue(val.id)}
              aria-pressed={isSelected}
              className={`group flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isSelected
                  ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                  : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/35"
              }`}
            >
              {/* Authentic Heraldic Tincture Swatch */}
              <div className="relative mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-ivory p-1 shadow-2xs">
                <span
                  className="h-full w-full rounded-full border"
                  style={{
                    backgroundColor: tincture.hex,
                    borderColor: tincture.strokeHex,
                  }}
                />
                {isSelected && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-burgundy text-parchment ring-2 ring-ivory">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-heraldic text-lg font-semibold leading-tight text-ink">
                    {val.label}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-burgundy">
                    {tincture.name} ({tincture.commonName})
                  </span>
                  <span className="rounded-full border border-hairline bg-parchment px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                    {kindLabel}
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {val.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
