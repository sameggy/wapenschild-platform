"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import {
  DEFAULT_SURVEY_ANSWERS,
  HERO_PRESETS,
  detectCantingArms,
  generateShortBlazon,
  getCharge,
  synthesizeFromSurvey,
} from "@/lib/heraldry";
import { useDesignStore } from "@/store/designStore";

export function HeroSection() {
  const router = useRouter();
  const updateSurvey = useDesignStore((s) => s.updateSurvey);
  const setSurveyStep = useDesignStore((s) => s.setSurveyStep);

  const [typedSurname, setTypedSurname] = useState("");
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    HERO_PRESETS[0]?.id ?? "van-den-berg"
  );

  const trimmedSurname = typedSurname.trim();
  const isCustomMode = trimmedSurname.length > 0;

  const activePreset = useMemo(
    () =>
      HERO_PRESETS.find((preset) => preset.id === selectedPresetId) ??
      HERO_PRESETS[0],
    [selectedPresetId]
  );

  const customPreview = useMemo(() => {
    if (!isCustomMode) return null;
    const canting = detectCantingArms(trimmedSurname);
    const synthesis = synthesizeFromSurvey({
      ...DEFAULT_SURVEY_ANSWERS,
      familyName: trimmedSurname,
    });
    return {
      canting,
      config: synthesis.primary,
    };
  }, [isCustomMode, trimmedSurname]);

  const activeConfig = customPreview ? customPreview.config : activePreset.config;
  const shortBlazon = useMemo(
    () => generateShortBlazon(activeConfig),
    [activeConfig]
  );

  const activeCantingBadge = useMemo(() => {
    if (customPreview) {
      if (!customPreview.canting) return null;
      const charge = getCharge(customPreview.canting.suggestedCharge);
      return {
        title: "Sprekend wapen herkend!",
        detail: `"${customPreview.canting.displayRoot}" → ${charge.name}`,
      };
    }
    if (activePreset.cantingNote) {
      return {
        title: "Sprekend wapen",
        detail: activePreset.tagline,
      };
    }
    return null;
  }, [customPreview, activePreset]);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    setTypedSurname("");
  };

  const handleRefineInWizard = () => {
    const surnameToCarry = isCustomMode
      ? trimmedSurname
      : activePreset.familyName;

    updateSurvey({ familyName: surnameToCarry });
    setSurveyStep(1);
    router.push("/wizard");
  };

  return (
    <section className="relative overflow-hidden border-b border-hairline bg-paper-grain">
      {/* Subtle archival warmth accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-linen/70 via-parchment/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-12 h-96 w-96 rounded-full bg-gold/6 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ivory/85 px-3.5 py-1.5 text-xs font-medium text-ink shadow-2xs">
              <span
                className="h-1.5 w-1.5 rounded-full bg-gold"
                aria-hidden="true"
              />
              <span className="font-engraved text-[10.5px] tracking-[0.14em] text-burgundy">
                Vlaams-Nederlands Wapenatelier
              </span>
            </div>

            <h1 className="font-heraldic mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.45rem]">
              Ontwerp een authentiek familiewapen, geworteld in uw geschiedenis.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Vertaal uw familienaam, streek van herkomst, ambachten en
              kernwaarden naar een heraldisch zuiver wapen. Ons atelier bewaakt
              de eeuwenoude kleurenregel, schrijft uw officiële Nederlandse
              blazoenering en stelt een afdrukbare Wapenbrief samen.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/wizard"
                className="inline-flex items-center justify-center gap-2.5 rounded-md border border-burgundy bg-burgundy px-6 py-3.5 text-sm font-medium text-parchment shadow-sm transition-all hover:border-burgundy-hover hover:bg-burgundy-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-parchment sm:text-base"
              >
                <span>Start de vragenlijst (2 min)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/configurator"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-hairline bg-ivory px-6 py-3.5 text-sm font-medium text-ink shadow-2xs transition-colors hover:border-gold/60 hover:bg-linen/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-parchment sm:text-base"
              >
                <Compass className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Open de Studio</span>
              </Link>
            </div>

            {/* Trust Strip */}
            <div className="mt-8 border-t border-hairline/90 pt-6">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-ink-muted sm:text-sm">
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>Heraldische kleurenregel</span>
                </li>
                <li
                  aria-hidden="true"
                  className="hidden text-gold/60 sm:inline"
                >
                  •
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>Nederlandse blazoenering</span>
                </li>
                <li
                  aria-hidden="true"
                  className="hidden text-gold/60 sm:inline"
                >
                  •
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Sparkles
                    className="h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>Direct SVG, PNG &amp; Wapenbrief</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Live Interactive Crest Preview in Archival Frame */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-5">
            <div className="archival-frame min-w-0 rounded-xl p-5 sm:p-6">
              {/* Surname Instant Input */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="hero-surname-input"
                    className="font-engraved text-[10.5px] font-semibold tracking-[0.14em] text-ink-muted"
                  >
                    Live voorvertoning — typ uw familienaam
                  </label>
                  {isCustomMode && (
                    <button
                      type="button"
                      onClick={() => setTypedSurname("")}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-burgundy"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      <span>Wis</span>
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    id="hero-surname-input"
                    type="text"
                    value={typedSurname}
                    onChange={(e) => setTypedSurname(e.target.value)}
                    placeholder="Bijv. Van den Berg, Vermeulen, De Groot, Visser…"
                    autoComplete="family-name"
                    className="w-full rounded-md border border-hairline bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 shadow-2xs transition-colors focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                  />
                </div>

                {/* Preset Switcher Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="mr-1 text-[11px] font-medium text-ink-muted">
                    Voorbeelden:
                  </span>
                  {HERO_PRESETS.map((preset) => {
                    const isActive =
                      !isCustomMode && preset.id === activePreset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        aria-pressed={isActive}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                          isActive
                            ? "border-burgundy bg-burgundy text-parchment shadow-2xs"
                            : "border-hairline bg-ivory/90 text-ink-muted hover:border-gold/60 hover:text-ink"
                        }`}
                      >
                        {preset.familyName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Canting Arms Recognition Pill */}
              <div className="mt-4 min-h-[2.25rem] min-w-0">
                {activeCantingBadge ? (
                  <div className="flex min-w-0 items-center gap-2 overflow-hidden rounded-md border border-gold/45 bg-gold/10 px-3 py-1.5 text-xs text-ink">
                    <Sparkles
                      className="h-3.5 w-3.5 shrink-0 text-gold"
                      aria-hidden="true"
                    />
                    <span className="shrink-0 font-semibold text-burgundy">
                      {activeCantingBadge.title}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-ink-muted">
                      {activeCantingBadge.detail}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-md border border-hairline/80 bg-linen/60 px-3 py-1.5 text-xs text-ink-muted">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-gold"
                      aria-hidden="true"
                    />
                    <span>
                      Heraldisch voorstel voor{" "}
                      <strong className="font-medium text-ink">
                        {activeConfig.familyName}
                      </strong>{" "}
                      — volledig volgens de kleurenregel.
                    </span>
                  </div>
                )}
              </div>

              {/* Live SVG Showcase */}
              <div className="mt-3 flex flex-col items-center rounded-lg border border-hairline/70 bg-ivory/80 px-4 py-4">
                <CoatOfArmsSvg
                  config={activeConfig}
                  blazonText={shortBlazon}
                  className="h-64 w-auto max-w-full drop-shadow-xs transition-all duration-300 sm:h-72"
                />

                <div className="mt-2 text-center">
                  <p className="font-heraldic text-xl font-semibold text-ink">
                    Familiewapen {activeConfig.familyName || "Uw Familie"}
                  </p>
                  {!isCustomMode && activePreset.regionLabel && (
                    <p className="font-engraved mt-0.5 text-[10px] tracking-[0.13em] text-ink-muted">
                      {activePreset.regionLabel}
                    </p>
                  )}
                </div>

                {/* Live 1-line Dutch Blazon */}
                <p className="blazon-quote mt-3 w-full text-left text-sm leading-snug text-ink-muted">
                  “{shortBlazon}”
                </p>
              </div>

              {/* Refine in Survey Quick Action */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleRefineInWizard}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-burgundy/90 bg-ivory px-4 py-2.5 text-sm font-medium text-burgundy transition-colors hover:bg-burgundy hover:text-parchment focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span>Verfijn dit ontwerp in de vragenlijst</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
