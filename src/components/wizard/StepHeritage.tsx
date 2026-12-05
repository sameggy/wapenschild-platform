"use client";

import { Check, Info } from "lucide-react";
import { ChargeIcon } from "@/components/heraldry";
import { HERITAGES, getCharge, getOrdinary } from "@/lib/heraldry";
import type { HeritageId, SurveyAnswers } from "@/types/heraldry";

interface StepHeritageProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

const MAX_HERITAGES = 2;

export function StepHeritage({ answers, onUpdate }: StepHeritageProps) {
  const selectedList = answers.heritages;
  const isAtLimit = selectedList.length >= MAX_HERITAGES;

  const toggleHeritage = (id: HeritageId) => {
    const exists = selectedList.includes(id);
    if (exists) {
      onUpdate({
        heritages: selectedList.filter((item) => item !== id),
      });
      return;
    }

    if (selectedList.length >= MAX_HERITAGES) {
      // Replace the oldest selection so changing mind stays zero-friction
      onUpdate({
        heritages: [selectedList[1], id],
      });
      return;
    }

    onUpdate({
      heritages: [...selectedList, id],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-engraved text-[10.5px] font-semibold tracking-[0.16em] text-gold">
            Stap 2 van 6 • Traditie &amp; Vakmanschap
          </p>
          <h2 className="font-heraldic mt-1.5 text-3xl font-semibold text-ink">
            Familiegeschiedenis &amp; Ambachten
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            Kies tot <strong>twee</strong> domeinen die bij uw familie of
            voorouders passen. Zij sturen het herautstuk en de aanbevolen
            wapenfiguren.
          </p>
        </div>

        <span className="inline-flex items-center rounded-full border border-gold/45 bg-parchment px-3 py-1 text-xs font-medium text-ink">
          {selectedList.length} / {MAX_HERITAGES} gekozen
        </span>
      </div>

      {isAtLimit && (
        <div className="flex items-center gap-2 rounded-lg border border-hairline bg-parchment/75 px-3.5 py-2 text-xs text-ink-muted">
          <Info className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <span>
            U heeft 2 tradities gekozen. Klik op een andere kaart om uw oudste
            keuze te vervangen, of deselecteer een gekozen kaart.
          </span>
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2">
        {HERITAGES.map((heritage) => {
          const isSelected = selectedList.includes(heritage.id);
          const ordinary = getOrdinary(heritage.suggestedOrdinary);
          const previewCharges = heritage.suggestedCharges.slice(0, 3);

          return (
            <button
              key={heritage.id}
              type="button"
              onClick={() => toggleHeritage(heritage.id)}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isSelected
                  ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                  : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/35"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-heraldic text-lg font-semibold text-ink">
                      {heritage.label}
                    </span>
                    <p className="mt-0.5 text-[11px] font-medium text-burgundy/85">
                      {heritage.subtitle}
                    </p>
                  </div>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? "border-burgundy bg-burgundy text-parchment"
                        : "border-hairline bg-parchment/60 text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {heritage.description}
                </p>
              </div>

              {/* Inspired Heraldic Ordinary & Charges Footer */}
              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-hairline/80 pt-3">
                <span className="text-[11px] text-ink-muted">
                  Herautstuk:{" "}
                  <strong className="font-medium text-ink">
                    {ordinary.id === "none" ? "Vrij veld" : ordinary.label}
                  </strong>
                </span>

                <div className="flex items-center gap-1">
                  {previewCharges.map((chargeId) => {
                    const chargeInfo = getCharge(chargeId);
                    return (
                      <span
                        key={chargeId}
                        title={chargeInfo.name}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline/90 bg-ivory"
                      >
                        <ChargeIcon
                          charge={chargeId}
                          tincture="goud"
                          size={20}
                        />
                      </span>
                    );
                  })}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
