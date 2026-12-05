"use client";

import { Check, MapPin, Sparkles } from "lucide-react";
import { ChargeIcon } from "@/components/heraldry";
import { REGIONS, getCharge, getTincture } from "@/lib/heraldry";
import type { CantingMatch, RegionId, SurveyAnswers } from "@/types/heraldry";

interface StepFamilyOriginProps {
  answers: SurveyAnswers;
  cantingMatch: CantingMatch | null;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

export function StepFamilyOrigin({
  answers,
  cantingMatch,
  onUpdate,
}: StepFamilyOriginProps) {
  const cantingCharge = cantingMatch
    ? getCharge(cantingMatch.suggestedCharge)
    : null;

  const handleRegionSelect = (regionId: RegionId) => {
    onUpdate({ region: regionId });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <p className="font-engraved text-[10.5px] font-semibold tracking-[0.16em] text-gold">
          Stap 1 van 6 • Naam &amp; Herkomst
        </p>
        <h2 className="font-heraldic mt-1.5 text-3xl font-semibold text-ink">
          Familienaam &amp; Oorsprong
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Begin met uw familienaam en de streek waar uw wortels liggen. Wij
          controleren direct of uw naam een klassiek <em>sprekend wapen</em>{" "}
          bevat.
        </p>
      </div>

      {/* Family Name & Founded Year Inputs */}
      <div className="grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <label
            htmlFor="wizard-family-name"
            className="block text-sm font-medium text-ink"
          >
            Familienaam
          </label>
          <input
            id="wizard-family-name"
            type="text"
            value={answers.familyName}
            onChange={(e) => onUpdate({ familyName: e.target.value })}
            placeholder="Bijv. Van den Berg, De Vries, Vermeulen, Peeters…"
            autoComplete="family-name"
            className="mt-1.5 w-full rounded-lg border border-hairline bg-parchment/50 px-4 py-3 text-base text-ink placeholder:text-ink-muted/60 shadow-2xs transition-colors focus:border-gold focus:bg-ivory focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Tip: probeer ook namen met een natuur-, plaats- of beroepsstam zoals{" "}
            <em>Berg, Bos, Dijk, Molen, Roos, Vos</em> of <em>Visser</em>.
          </p>
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="wizard-founded-year"
            className="block text-sm font-medium text-ink"
          >
            Oudste jaartal{" "}
            <span className="font-normal text-ink-muted">(optioneel)</span>
          </label>
          <input
            id="wizard-founded-year"
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={answers.foundedYear}
            onChange={(e) => onUpdate({ foundedYear: e.target.value })}
            placeholder="Bijv. 1685"
            className="mt-1.5 w-full rounded-lg border border-hairline bg-parchment/50 px-4 py-3 text-base text-ink placeholder:text-ink-muted/60 shadow-2xs transition-colors focus:border-gold focus:bg-ivory focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Verschijnt stijlvol op uw Wapenbrief.
          </p>
        </div>
      </div>

      {/* Instant Canting Arms Callout Card */}
      {cantingMatch && cantingCharge && (
        <div className="rounded-xl border border-gold/55 bg-gradient-to-br from-gold/12 via-parchment to-ivory p-4 shadow-2xs sm:p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-gold/45 bg-ivory shadow-2xs">
              <ChargeIcon
                charge={cantingMatch.suggestedCharge}
                tincture={cantingMatch.suggestedTincture ?? "goud"}
                size={40}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-burgundy px-2.5 py-0.5 text-[11px] font-medium text-parchment">
                  <Sparkles className="h-3 w-3 text-gold-light" />
                  Sprekend wapen herkend!
                </span>
                <span className="font-engraved text-[10px] font-semibold tracking-[0.12em] text-gold">
                  {cantingMatch.displayRoot} → {cantingCharge.name}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {cantingMatch.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Regions Grid */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
          <h3 className="font-heraldic text-xl font-semibold text-ink">
            Streek van herkomst
          </h3>
        </div>
        <p className="mb-4 text-xs text-ink-muted sm:text-sm">
          De historische streek geeft richting aan het kleurpalet en subtiele
          heraldische motieven, zoals golvende waterbanden of de drieberg.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {REGIONS.map((region) => {
            const selected = answers.region === region.id;
            const primaryTincture = getTincture(region.defaultTincture);
            const secondaryTincture = getTincture(region.secondaryTincture);

            return (
              <button
                key={region.id}
                type="button"
                onClick={() => handleRegionSelect(region.id)}
                aria-pressed={selected}
                className={`group relative flex flex-col rounded-xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  selected
                    ? "border-burgundy bg-parchment/85 ring-1 ring-burgundy/25 shadow-xs"
                    : "border-hairline bg-ivory hover:border-gold/65 hover:bg-parchment/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-heraldic text-lg font-semibold text-ink">
                      {region.label}
                    </span>
                    <p className="mt-0.5 text-[11px] font-medium text-burgundy/85">
                      {region.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      title={primaryTincture.name}
                      className="h-3.5 w-3.5 rounded-full border"
                      style={{
                        backgroundColor: primaryTincture.hex,
                        borderColor: primaryTincture.strokeHex,
                      }}
                    />
                    <span
                      title={secondaryTincture.name}
                      className="h-3.5 w-3.5 rounded-full border"
                      style={{
                        backgroundColor: secondaryTincture.hex,
                        borderColor: secondaryTincture.strokeHex,
                      }}
                    />
                    {selected && (
                      <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-burgundy text-parchment">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {region.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
