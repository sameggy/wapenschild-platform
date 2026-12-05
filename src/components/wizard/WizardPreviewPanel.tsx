"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import {
  generateShortBlazon,
  getCharge,
  getRegion,
  getTincture,
  validateCoatOfArms,
} from "@/lib/heraldry";
import type {
  CantingMatch,
  CoatOfArmsConfig,
  SurveyAnswers,
} from "@/types/heraldry";

interface WizardPreviewProps {
  config: CoatOfArmsConfig;
  surveyAnswers: SurveyAnswers;
  cantingMatch: CantingMatch | null;
}

export function DesktopWizardPreview({
  config,
  surveyAnswers,
  cantingMatch,
}: WizardPreviewProps) {
  const shortBlazon = useMemo(() => generateShortBlazon(config), [config]);
  const validation = useMemo(() => validateCoatOfArms(config), [config]);
  const fieldTincture = getTincture(config.fieldColor);
  const chargeTincture = getTincture(config.chargeColor);
  const mainCharge = getCharge(config.mainCharge);
  const region = getRegion(surveyAnswers.region);

  const isCompliant = validation.status !== "violation";

  return (
    <aside
      aria-label="Live voorvertoning familiewapen"
      className="sticky top-24 hidden lg:block"
    >
      <div className="archival-frame rounded-xl p-5 xl:p-6">
        {/* Top Header + Rule-of-Tincture Status Pill */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-engraved text-[10px] font-semibold tracking-[0.16em] text-ink-muted">
            Live wapenontwerp
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              isCompliant
                ? "border-emerald-800/20 bg-emerald-950/6 text-emerald-900"
                : "border-burgundy/30 bg-burgundy/10 text-burgundy"
            }`}
          >
            {isCompliant ? (
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 text-burgundy" />
            )}
            <span>
              Kleurregel: {isCompliant ? "Geldig" : "Let op"} ({validation.score}
              /100)
            </span>
          </span>
        </div>

        {/* Live SVG Shield */}
        <div className="mt-4 flex flex-col items-center rounded-lg border border-hairline/80 bg-ivory/85 px-4 py-5">
          <CoatOfArmsSvg
            config={config}
            blazonText={shortBlazon}
            className="h-64 w-auto max-w-full transition-all duration-300 xl:h-72"
          />

          <div className="mt-2.5 text-center">
            <p className="font-heraldic text-2xl font-semibold text-ink">
              {config.familyName?.trim()
                ? `Familiewapen ${config.familyName.trim()}`
                : "Uw Familiewapen"}
            </p>
            <p className="font-engraved mt-0.5 text-[10px] tracking-[0.13em] text-ink-muted">
              {region.label}
              {config.foundedYear?.trim()
                ? ` • Est. ${config.foundedYear.trim()}`
                : ""}
            </p>
          </div>
        </div>

        {/* Canting Note when active */}
        {cantingMatch && (
          <div className="mt-3.5 flex items-start gap-2 rounded-md border border-gold/45 bg-gold/10 px-3 py-2 text-xs text-ink">
            <Sparkles
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
              aria-hidden="true"
            />
            <div>
              <span className="font-semibold text-burgundy">
                Sprekend wapen actief:
              </span>{" "}
              <span className="text-ink-muted">
                naamstam <em>“{cantingMatch.displayRoot}”</em> →{" "}
                {getCharge(cantingMatch.suggestedCharge).name}.
              </span>
            </div>
          </div>
        )}

        {/* Live Short Blazon */}
        <div className="mt-4">
          <p className="font-engraved text-[9.5px] font-semibold tracking-[0.14em] text-ink-muted">
            Voorlopige blazoenering
          </p>
          <p className="blazon-quote mt-1.5 text-sm leading-snug text-ink-muted">
            “{shortBlazon}”
          </p>
        </div>

        {/* Quick Tincture & Charge Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-hairline/80 pt-3.5 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-2.5 py-0.5">
            <span
              className="h-2.5 w-2.5 rounded-full border"
              style={{
                backgroundColor: fieldTincture.hex,
                borderColor: fieldTincture.strokeHex,
              }}
            />
            Veld: {fieldTincture.name}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-2.5 py-0.5">
            <span
              className="h-2.5 w-2.5 rounded-full border"
              style={{
                backgroundColor: chargeTincture.hex,
                borderColor: chargeTincture.strokeHex,
              }}
            />
            {mainCharge.name} ({chargeTincture.name})
          </span>
        </div>
      </div>
    </aside>
  );
}

export function MobileWizardPreviewBar({
  config,
  cantingMatch,
}: WizardPreviewProps) {
  const [expanded, setExpanded] = useState(false);
  const shortBlazon = useMemo(() => generateShortBlazon(config), [config]);
  const validation = useMemo(() => validateCoatOfArms(config), [config]);
  const isCompliant = validation.status !== "violation";

  return (
    <div className="sticky top-[61px] z-30 border-b border-hairline bg-parchment/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto max-w-3xl px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-11 shrink-0 items-center justify-center rounded-md border border-hairline bg-ivory p-1 shadow-2xs">
              <CoatOfArmsSvg config={config} className="h-10 w-auto" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-heraldic text-base font-semibold leading-tight text-ink">
                {config.familyName?.trim()
                  ? `Familiewapen ${config.familyName.trim()}`
                  : "Uw Familiewapen"}
              </p>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1 text-emerald-900">
                  <ShieldCheck className="h-3 w-3 text-emerald-700" />
                  {isCompliant ? "Kleurregel OK" : "Contrast controleren"}
                </span>
                {cantingMatch && (
                  <span className="inline-flex items-center gap-1 font-medium text-burgundy">
                    <Sparkles className="h-3 w-3 text-gold" />
                    Sprekend
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-hairline bg-ivory px-3 py-1.5 text-xs font-medium text-ink shadow-2xs transition-colors hover:border-gold/60 hover:bg-linen"
          >
            <span>{expanded ? "Verberg" : "Bekijk schild"}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {expanded && (
          <div className="mt-3 rounded-lg border border-hairline bg-ivory p-4 shadow-sm">
            <div className="flex flex-col items-center">
              <CoatOfArmsSvg
                config={config}
                blazonText={shortBlazon}
                className="h-52 w-auto"
              />
            </div>
            {cantingMatch && (
              <div className="mt-3 flex items-center gap-2 rounded-md border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs text-ink">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" />
                <span>
                  <strong className="text-burgundy">Sprekend wapen:</strong>{" "}
                  “{cantingMatch.displayRoot}” →{" "}
                  {getCharge(cantingMatch.suggestedCharge).name}
                </span>
              </div>
            )}
            <p className="blazon-quote mt-3 text-xs leading-relaxed text-ink-muted">
              “{shortBlazon}”
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
