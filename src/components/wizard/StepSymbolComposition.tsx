"use client";

import { useId, useMemo, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { ChargeIcon } from "@/components/heraldry";
import {
  CHARGES,
  CHARGE_CATEGORIES,
  ORDINARIES,
  getChargesByCategory,
  getHeritage,
} from "@/lib/heraldry";
import type {
  CantingMatch,
  ChargeCategory,
  ChargeId,
  OrdinaryId,
  SurveyAnswers,
  TinctureId,
} from "@/types/heraldry";

interface StepSymbolCompositionProps {
  answers: SurveyAnswers;
  cantingMatch: CantingMatch | null;
  activeChargeTincture: TinctureId;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

function OrdinaryMiniDiagram({ ordinary }: { ordinary: OrdinaryId }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `ord-clip-${ordinary}-${uid}`;

  return (
    <svg
      viewBox="0 0 40 46"
      className="h-10 w-9 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M4 3 H36 V24 C36 35 20 43 20 43 C20 43 4 35 4 24 Z" />
        </clipPath>
      </defs>
      <path
        d="M4 3 H36 V24 C36 35 20 43 20 43 C20 43 4 35 4 24 Z"
        fill="#EFE9DC"
        stroke="#8C7B65"
        strokeWidth="1.2"
      />
      <g clipPath={`url(#${clipId})`}>
        {ordinary === "fess" && (
          <rect x="2" y="17" width="36" height="10" fill="#7C1D26" />
        )}
        {ordinary === "fess-wavy" && (
          <path
            d="M2 18 Q8 14 14 18 T26 18 T38 18 L38 26 Q32 22 26 26 T14 26 T2 26 Z"
            fill="#1C4E80"
          />
        )}
        {ordinary === "pale" && (
          <rect x="15" y="2" width="10" height="42" fill="#7C1D26" />
        )}
        {ordinary === "chevron" && (
          <path
            d="M2 31 L20 15 L38 31 L38 39 L20 23 L2 39 Z"
            fill="#7C1D26"
          />
        )}
        {ordinary === "bend" && (
          <polygon points="0,8 10,0 42,34 32,42" fill="#7C1D26" />
        )}
        {ordinary === "cross" && (
          <>
            <rect x="16" y="2" width="8" height="42" fill="#7C1D26" />
            <rect x="2" y="17" width="36" height="8" fill="#7C1D26" />
          </>
        )}
        {ordinary === "chief" && (
          <rect x="2" y="2" width="36" height="12" fill="#7C1D26" />
        )}
      </g>
      <path
        d="M4 3 H36 V24 C36 35 20 43 20 43 C20 43 4 35 4 24 Z"
        fill="none"
        stroke="#8C7B65"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function StepSymbolComposition({
  answers,
  cantingMatch,
  activeChargeTincture,
  onUpdate,
}: StepSymbolCompositionProps) {
  const [activeCategory, setActiveCategory] = useState<ChargeCategory | "all">(
    "all"
  );

  // Collect heritage-recommended charges to highlight with a subtle badge
  const recommendedChargeIds = useMemo(() => {
    const set = new Set<ChargeId>();
    if (cantingMatch) {
      set.add(cantingMatch.suggestedCharge);
    }
    for (const heritageId of answers.heritages) {
      const heritage = getHeritage(heritageId);
      for (const chargeId of heritage.suggestedCharges) {
        set.add(chargeId);
      }
    }
    return set;
  }, [answers.heritages, cantingMatch]);

  const visibleCharges = useMemo(() => {
    const list =
      activeCategory === "all"
        ? CHARGES
        : getChargesByCategory(activeCategory);

    // Put canting and recommended charges slightly higher when viewing "all"
    if (activeCategory !== "all") return list;
    return [...list].sort((a, b) => {
      const aCanting = cantingMatch?.suggestedCharge === a.id ? 2 : 0;
      const bCanting = cantingMatch?.suggestedCharge === b.id ? 2 : 0;
      const aRec = recommendedChargeIds.has(a.id) ? 1 : 0;
      const bRec = recommendedChargeIds.has(b.id) ? 1 : 0;
      return bCanting + bRec - (aCanting + aRec);
    });
  }, [activeCategory, cantingMatch, recommendedChargeIds]);

  const iconTincture: TinctureId =
    activeChargeTincture === "zilver" ? "goud" : activeChargeTincture;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="font-engraved text-[10.5px] font-semibold tracking-[0.16em] text-gold">
          Stap 4 van 6 • Figuren &amp; Opbouw
        </p>
        <h2 className="font-heraldic mt-1.5 text-3xl font-semibold text-ink">
          Hoofdsymbool &amp; Compositie
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Kies de centrale wapenfiguur uit onze 18 heraldische symbolen, of laat
          het atelier automatisch kiezen op basis van uw naam en ambachten.
        </p>
      </div>

      {/* Category Filter Tabs + Auto Reset */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Categorieën wapenfiguren"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === "all"
                  ? "border-burgundy bg-burgundy text-parchment"
                  : "border-hairline bg-ivory text-ink-muted hover:border-gold/60 hover:text-ink"
              }`}
            >
              Alle ({CHARGES.length})
            </button>
            {CHARGE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeCategory === cat.id
                    ? "border-burgundy bg-burgundy text-parchment"
                    : "border-hairline bg-ivory text-ink-muted hover:border-gold/60 hover:text-ink"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {answers.preferredCharge && (
            <button
              type="button"
              onClick={() => onUpdate({ preferredCharge: undefined })}
              className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-parchment px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-gold hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Automatisch</span>
            </button>
          )}
        </div>

        {/* 18 Charges Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {visibleCharges.map((charge) => {
            const isSelected = answers.preferredCharge === charge.id;
            const isCanting = cantingMatch?.suggestedCharge === charge.id;
            const isRecommended = recommendedChargeIds.has(charge.id);

            return (
              <button
                key={charge.id}
                type="button"
                onClick={() =>
                  onUpdate({
                    preferredCharge: isSelected ? undefined : charge.id,
                  })
                }
                aria-pressed={isSelected}
                className={`group relative flex flex-col items-center rounded-xl border px-3 pb-3.5 pt-4 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isSelected
                    ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                    : "border-hairline bg-ivory hover:border-gold/70 hover:bg-parchment/35"
                }`}
              >
                {/* Recommended / Canting Gold Badge */}
                {(isCanting || isRecommended) && (
                  <span
                    className={`absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                      isCanting
                        ? "bg-gold/20 text-burgundy border border-gold/50"
                        : "bg-parchment text-gold border border-gold/35"
                    }`}
                  >
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {isCanting ? "Sprekend" : "Tip"}
                  </span>
                )}

                {isSelected && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-burgundy text-parchment">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}

                <div className="mt-2 flex h-14 w-14 items-center justify-center rounded-full border border-hairline/80 bg-parchment/60 transition-transform group-hover:scale-105">
                  <ChargeIcon
                    charge={charge.id}
                    tincture={iconTincture}
                    size={38}
                  />
                </div>

                <span className="font-heraldic mt-2.5 text-base font-semibold text-ink">
                  {charge.name}
                </span>
                <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                  {charge.shortMeaning}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Ordinary Selector */}
      <div className="border-t border-hairline pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heraldic text-xl font-semibold text-ink">
              Herautstuk{" "}
              <span className="font-sans text-xs font-normal text-ink-muted">
                (optionele balk of keper)
              </span>
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Geometrische erefiguren die structuur en traditie geven aan het
              schild.
            </p>
          </div>

          {answers.preferredOrdinary !== undefined && (
            <button
              type="button"
              onClick={() => onUpdate({ preferredOrdinary: undefined })}
              className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-parchment px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-gold hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Automatisch</span>
            </button>
          )}
        </div>

        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
          {ORDINARIES.map((ord) => {
            const isSelected = answers.preferredOrdinary === ord.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() =>
                  onUpdate({
                    preferredOrdinary: isSelected ? undefined : ord.id,
                  })
                }
                aria-pressed={isSelected}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isSelected
                    ? "border-burgundy bg-parchment/90 ring-1 ring-burgundy/25 shadow-xs"
                    : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/35"
                }`}
              >
                <OrdinaryMiniDiagram ordinary={ord.id} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-semibold text-ink">
                      {ord.label}
                    </span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-burgundy"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                    {ord.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
