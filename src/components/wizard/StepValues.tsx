"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Plus, RefreshCw, X } from "lucide-react";
import { getTincture } from "@/data/tinctures";
import { normalizeSurname, VALUES } from "@/lib/heraldry";
import { useLocale } from "@/lib/i18n";
import { useDesignStore } from "@/store/designStore";
import type {
  SuggestedValueItem,
  SurveyAnswers,
  ValueId,
} from "@/types/heraldry";

interface StepValuesProps {
  answers: SurveyAnswers;
  onUpdate: (patch: Partial<SurveyAnswers>) => void;
}

interface ValuesApiResponse {
  values?: SuggestedValueItem[];
  source?: "openrouter" | "local";
}

interface ValuesBatchState {
  signature: string;
  items: SuggestedValueItem[];
  source: "openrouter" | "local";
  excludeLabels: string[];
  refreshing: boolean;
}

interface SelectedChip {
  key: string;
  label: string;
  kind: "custom" | "canonical";
  valueId?: ValueId;
}

const MAX_EXCLUDED_LABELS = 36;
const MAX_SELECTED_VALUES = 3;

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

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase();
}

function getCanonicalLabel(id: ValueId, locale: "nl" | "en"): string {
  if (locale === "en") {
    return VALUE_EN_MAP[id]?.label ?? id;
  }
  return VALUES.find((v) => v.id === id)?.label ?? id;
}

function isCanonicalLabelForValue(label: string, mappedValueId: ValueId): boolean {
  const norm = normalizeLabel(label);
  const nlLabel = normalizeLabel(
    VALUES.find((v) => v.id === mappedValueId)?.label ?? ""
  );
  const enLabel = normalizeLabel(VALUE_EN_MAP[mappedValueId]?.label ?? "");
  return norm === nlLabel || norm === enLabel;
}

function buildFallbackSuggestions(locale: "nl" | "en"): SuggestedValueItem[] {
  return VALUES.slice(0, 6).map((opt) => ({
    id: `fallback-${opt.id}`,
    label: locale === "en" ? VALUE_EN_MAP[opt.id].label : opt.label,
    description:
      locale === "en" ? VALUE_EN_MAP[opt.id].subtitle : opt.description,
    mappedValueId: opt.id,
    tincture: opt.tincture,
  }));
}

function mergeExcludedLabels(
  existing: string[],
  displayed: SuggestedValueItem[]
): string[] {
  const seen = new Set(existing.map(normalizeLabel));
  const next = [...existing];
  for (const item of displayed) {
    const clean = item.label.trim();
    const key = normalizeLabel(clean);
    if (clean && !seen.has(key)) {
      seen.add(key);
      next.push(clean.slice(0, 60));
    }
  }
  return next.length > MAX_EXCLUDED_LABELS
    ? next.slice(next.length - MAX_EXCLUDED_LABELS)
    : next;
}

export function StepValues({ answers, onUpdate }: StepValuesProps) {
  const { locale, t } = useLocale();
  const aiEtymology = useDesignStore((s) => s.aiEtymology);

  const [batchState, setBatchState] = useState<ValuesBatchState | null>(null);
  const [customInput, setCustomInput] = useState("");
  const [hiddenCanonicalIds, setHiddenCanonicalIds] = useState<ValueId[]>([]);
  const [labelToValueId, setLabelToValueId] = useState<Record<string, ValueId>>(
    {}
  );

  const refreshControllerRef = useRef<AbortController | null>(null);

  const trimmedName = (answers?.familyName ?? "").trim();
  const trimmedPlace = (answers?.originPlace ?? "").trim();
  const trimmedCraft = (answers?.craftOrTradition ?? "").trim();
  const normalizedName = normalizeSurname(trimmedName);

  const matchingEtymology = useMemo(() => {
    if (!aiEtymology || !normalizedName) return null;
    const etyNorm =
      aiEtymology.normalized?.trim().toLowerCase() ||
      normalizeSurname(aiEtymology.surname || "");
    const matchesFamily = Boolean(etyNorm && etyNorm === normalizedName);
    const matchesLocale = aiEtymology.locale === locale;
    return matchesFamily && matchesLocale ? aiEtymology : null;
  }, [aiEtymology, normalizedName, locale]);

  const etymologyKey = matchingEtymology
    ? `${matchingEtymology.literalMeaning}|${matchingEtymology.suggestedCharge}`
    : "";

  const contextSignature = `${trimmedName}|${trimmedPlace}|${trimmedCraft}|${etymologyKey}|${locale}`;

  // Fetch 6 context-aware value suggestions whenever Step 1 context or locale changes
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchTailoredValues() {
      try {
        const response = await fetch("/api/ai/values", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            familyName: trimmedName || undefined,
            originPlace: trimmedPlace || undefined,
            craftOrTradition: trimmedCraft || undefined,
            etymology: matchingEtymology ?? undefined,
            locale,
            excludeLabels: [],
          }),
          signal: controller.signal,
        });

        if (!response.ok || !active || controller.signal.aborted) {
          throw new Error("Values request failed");
        }

        const data = (await response.json()) as ValuesApiResponse;
        if (!active || controller.signal.aborted) return;

        const items =
          Array.isArray(data.values) && data.values.length > 0
            ? data.values.slice(0, 6)
            : buildFallbackSuggestions(locale);

        setLabelToValueId((prev) => {
          const next = { ...prev };
          for (const item of items) {
            next[normalizeLabel(item.label)] = item.mappedValueId;
          }
          return next;
        });

        setBatchState((prev) => {
          if (
            prev &&
            prev.signature === contextSignature &&
            prev.excludeLabels.length > 0
          ) {
            return prev;
          }
          return {
            signature: contextSignature,
            items,
            source: data.source === "openrouter" ? "openrouter" : "local",
            excludeLabels: [],
            refreshing: false,
          };
        });
      } catch {
        if (!active || controller.signal.aborted) return;
        const fallback = buildFallbackSuggestions(locale);
        setBatchState({
          signature: contextSignature,
          items: fallback,
          source: "local",
          excludeLabels: [],
          refreshing: false,
        });
      }
    }

    void fetchTailoredValues();

    return () => {
      active = false;
      controller.abort();
      refreshControllerRef.current?.abort();
    };
  }, [
    contextSignature,
    trimmedName,
    trimmedPlace,
    trimmedCraft,
    matchingEtymology,
    locale,
  ]);

  const activeBatch =
    batchState && batchState.signature === contextSignature ? batchState : null;
  const isInitialLoading = activeBatch === null;
  const isRefreshing = Boolean(activeBatch?.refreshing);
  const suggestions = activeBatch?.items ?? [];
  const isFromOpenRouter = activeBatch?.source === "openrouter";

  const safeValues = useMemo(
    () => (Array.isArray(answers?.values) ? answers.values : []),
    [answers?.values]
  );
  const customValues = useMemo(
    () => (Array.isArray(answers?.customValues) ? answers.customValues : []),
    [answers?.customValues]
  );

  // Unified list of 1–3 chosen values (combining nuanced/custom values + unmapped canonical values)
  const selectedChips = useMemo<SelectedChip[]>(() => {
    const chips: SelectedChip[] = [];
    const coveredValueIds = new Set<ValueId>();

    for (const rawLabel of customValues) {
      const clean = rawLabel.trim();
      if (!clean) continue;
      const norm = normalizeLabel(clean);
      const mapped = labelToValueId[norm];
      if (mapped) {
        coveredValueIds.add(mapped);
      }
      chips.push({
        key: `custom:${norm}`,
        label: clean,
        kind: "custom",
        valueId: mapped,
      });
    }

    const hiddenSet = new Set(hiddenCanonicalIds);
    for (const valueId of safeValues) {
      if (chips.length >= MAX_SELECTED_VALUES) break;
      if (coveredValueIds.has(valueId)) continue;
      if (hiddenSet.has(valueId) && customValues.length > 0) continue;
      chips.push({
        key: `canonical:${valueId}`,
        label: getCanonicalLabel(valueId, locale),
        kind: "canonical",
        valueId,
      });
    }

    return chips;
  }, [safeValues, customValues, hiddenCanonicalIds, labelToValueId, locale]);

  const selectedCount = selectedChips.length;
  const maxReached = selectedCount >= MAX_SELECTED_VALUES;

  const customLabelSet = useMemo(
    () => new Set(customValues.map(normalizeLabel)),
    [customValues]
  );
  const activeCanonicalSet = useMemo(
    () =>
      new Set(
        selectedChips
          .filter((c) => c.kind === "canonical" && c.valueId)
          .map((c) => c.valueId!)
      ),
    [selectedChips]
  );

  function isCardSelected(item: SuggestedValueItem): boolean {
    const norm = normalizeLabel(item.label);
    if (customLabelSet.has(norm)) return true;
    if (
      isCanonicalLabelForValue(item.label, item.mappedValueId) &&
      activeCanonicalSet.has(item.mappedValueId)
    ) {
      return true;
    }
    return false;
  }

  function handleToggleCard(item: SuggestedValueItem) {
    const norm = normalizeLabel(item.label);
    const isCanonical = isCanonicalLabelForValue(
      item.label,
      item.mappedValueId
    );
    const currentlySelected = isCardSelected(item);

    setLabelToValueId((prev) => ({
      ...prev,
      [norm]: item.mappedValueId,
    }));

    if (currentlySelected) {
      const nextCustomValues = customValues.filter(
        (v) => normalizeLabel(v) !== norm
      );
      const stillReferencedByCustom = nextCustomValues.some(
        (v) => labelToValueId[normalizeLabel(v)] === item.mappedValueId
      );

      const nextValues = stillReferencedByCustom
        ? [...safeValues]
        : safeValues.filter((v) => v !== item.mappedValueId);

      setHiddenCanonicalIds((prev) =>
        prev.filter((id) => id !== item.mappedValueId)
      );

      onUpdate({
        values: nextValues,
        customValues: nextCustomValues,
      });
      return;
    }

    if (maxReached) return;

    const nextCustomValues =
      !isCanonical && !customLabelSet.has(norm)
        ? [...customValues, item.label.trim()]
        : [...customValues];

    let nextValues = [...safeValues];
    if (!nextValues.includes(item.mappedValueId)) {
      if (nextValues.length >= MAX_SELECTED_VALUES) {
        // Drop a hidden default or an unmapped canonical value to stay within 3 canonical values
        const mappedInUse = new Set(
          nextCustomValues
            .map((v) => labelToValueId[normalizeLabel(v)])
            .filter((v): v is ValueId => Boolean(v))
        );
        const dropIndex = nextValues.findIndex(
          (v) => hiddenCanonicalIds.includes(v) || !mappedInUse.has(v)
        );
        if (dropIndex >= 0) {
          nextValues.splice(dropIndex, 1);
        } else {
          nextValues = nextValues.slice(1);
        }
      }
      nextValues.push(item.mappedValueId);
    }

    setHiddenCanonicalIds((prev) =>
      prev.filter((id) => id !== item.mappedValueId)
    );

    onUpdate({
      values: nextValues,
      customValues: nextCustomValues,
    });
  }

  function handleRemoveChip(chip: SelectedChip) {
    if (chip.kind === "custom") {
      const norm = normalizeLabel(chip.label);
      const nextCustomValues = customValues.filter(
        (v) => normalizeLabel(v) !== norm
      );
      let nextValues = [...safeValues];

      if (chip.valueId) {
        const stillReferenced = nextCustomValues.some(
          (v) => labelToValueId[normalizeLabel(v)] === chip.valueId
        );
        if (!stillReferenced) {
          nextValues = nextValues.filter((v) => v !== chip.valueId);
        }
      }

      onUpdate({
        values: nextValues,
        customValues: nextCustomValues,
      });
      return;
    }

    if (chip.valueId) {
      const vid = chip.valueId;
      setHiddenCanonicalIds((prev) => prev.filter((id) => id !== vid));
      onUpdate({
        values: safeValues.filter((v) => v !== vid),
      });
    }
  }

  function handleAddCustomValue() {
    const trimmed = customInput.trim().slice(0, 48);
    if (!trimmed || maxReached) return;

    const norm = normalizeLabel(trimmed);
    const alreadySelected = selectedChips.some(
      (chip) => normalizeLabel(chip.label) === norm
    );
    if (alreadySelected) {
      setCustomInput("");
      return;
    }

    onUpdate({
      customValues: [...customValues, trimmed],
    });
    setCustomInput("");
  }

  async function handleRefreshSuggestions() {
    if (!activeBatch || isRefreshing) return;

    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;

    const nextExcluded = mergeExcludedLabels(
      activeBatch.excludeLabels,
      activeBatch.items
    );

    setBatchState({
      ...activeBatch,
      excludeLabels: nextExcluded,
      refreshing: true,
    });

    try {
      const response = await fetch("/api/ai/values", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyName: trimmedName || undefined,
          originPlace: trimmedPlace || undefined,
          craftOrTradition: trimmedCraft || undefined,
          etymology: matchingEtymology ?? undefined,
          locale,
          excludeLabels: nextExcluded,
        }),
        signal: controller.signal,
      });

      if (!response.ok || controller.signal.aborted) {
        throw new Error("Refresh values failed");
      }

      const data = (await response.json()) as ValuesApiResponse;
      if (controller.signal.aborted) return;

      const freshItems =
        Array.isArray(data.values) && data.values.length > 0
          ? data.values.slice(0, 6)
          : buildFallbackSuggestions(locale);

      setLabelToValueId((prev) => {
        const next = { ...prev };
        for (const item of freshItems) {
          next[normalizeLabel(item.label)] = item.mappedValueId;
        }
        return next;
      });

      setBatchState({
        signature: contextSignature,
        items: freshItems,
        source: data.source === "openrouter" ? "openrouter" : "local",
        excludeLabels: nextExcluded,
        refreshing: false,
      });
    } catch {
      if (controller.signal.aborted) return;
      setBatchState((prev) =>
        prev && prev.signature === contextSignature
          ? { ...prev, refreshing: false }
          : prev
      );
    }
  }

  const contextSummaryParts = [
    trimmedName
      ? `${locale === "en" ? "Family" : "Familie"} ${trimmedName}`
      : null,
    trimmedPlace || null,
    trimmedCraft || null,
  ].filter(Boolean);

  return (
    <div className="min-w-0">
      <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[42px]">
        {t.wizard.steps.values.title}
      </h1>

      <p className="mt-2.5 text-[14px] leading-[21px] text-[#76746E] sm:text-[15px]">
        {t.wizard.steps.values.subtitle}
      </p>

      {/* Calm Context Header + Refresh Control */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#D6D3CB] pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {locale === "en"
                ? "Suggested from your family context"
                : "Voorgesteld op basis van uw achtergrond"}
            </p>
            {isFromOpenRouter && (
              <span className="text-[11px] text-[#76746E]">&middot; AI</span>
            )}
          </div>
          {contextSummaryParts.length > 0 && (
            <p className="mt-1 truncate text-[12px] text-[#76746E]">
              {contextSummaryParts.join(" · ")}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleRefreshSuggestions}
          disabled={isInitialLoading || isRefreshing}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3 py-1.5 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613] hover:bg-[#EEEDE8] disabled:cursor-wait disabled:opacity-60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613]"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              isInitialLoading || isRefreshing ? "animate-spin" : ""
            }`}
            aria-hidden="true"
          />
          <span>
            {locale === "en" ? "Refresh suggestions" : "Andere suggesties"}
          </span>
        </button>
      </div>

      {/* Selected Count + Active Value Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#76746E]">
        <span>
          <strong className="font-normal text-[#161613] tabular-nums">
            {selectedCount} {t.wizard.ofSeparator} {MAX_SELECTED_VALUES}
          </strong>{" "}
          {t.wizard.values.selectedLabel}
        </span>
        {selectedCount < 1 ? (
          <span className="text-[#B5362B]">{t.wizard.values.minHint}</span>
        ) : maxReached ? (
          <span>{t.wizard.values.maxHint}</span>
        ) : (
          <span>{t.wizard.values.instruction}</span>
        )}
      </div>

      {selectedChips.length > 0 && (
        <div
          className="mt-3 flex flex-wrap items-center gap-2"
          aria-label={
            locale === "en" ? "Selected core values" : "Gekozen kernwaarden"
          }
        >
          {selectedChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1.5 rounded-none bg-[#161613] px-3 py-1 text-[12px] font-normal text-white"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => handleRemoveChip(chip)}
                aria-label={
                  locale === "en"
                    ? `Remove ${chip.label}`
                    : `Verwijder ${chip.label}`
                }
                className="cursor-pointer rounded-none p-0.5 text-[#D6D3CB] transition-colors hover:bg-[#333333] hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* 6 Context-Aware Suggested Value Cards */}
      <div
        role="group"
        aria-label={t.wizard.steps.values.label}
        aria-live="polite"
        className={`mt-4 grid grid-cols-1 gap-3 transition-opacity duration-200 sm:grid-cols-2 ${
          isRefreshing ? "opacity-65" : "opacity-100"
        }`}
      >
        {isInitialLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[112px] animate-pulse rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-4"
              >
                <div className="h-4 w-1/2 bg-[#D6D3CB]/70" />
                <div className="mt-3 h-3 w-full bg-[#D6D3CB]/50" />
                <div className="mt-1.5 h-3 w-4/5 bg-[#D6D3CB]/50" />
              </div>
            ))
          : suggestions.map((item) => {
              const isSelected = isCardSelected(item);
              const isDisabled = !isSelected && maxReached;
              const tincture = getTincture(item.tincture);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleCard(item)}
                  aria-pressed={isSelected}
                  disabled={isDisabled}
                  className={`flex min-w-0 flex-col justify-between rounded-none border p-4 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613] ${
                    isSelected
                      ? "cursor-pointer border-[#161613] bg-[#EEEDE8]"
                      : isDisabled
                        ? "cursor-not-allowed border-[#D6D3CB] bg-[#FFFFFF] opacity-50"
                        : "cursor-pointer border-[#D6D3CB] bg-[#FFFFFF] hover:border-[#777777] hover:bg-[#F6F5F1]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: tincture.hex }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 font-serif text-[18px] font-normal leading-[1.2] text-[#161613]">
                          {item.label}
                        </span>
                      </div>
                      {isSelected && (
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#161613]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-[12px] leading-[18px] text-[#76746E]">
                      {item.description}
                    </p>
                  </div>

                  {item.reason && (
                    <p className="mt-3 border-t border-[#D6D3CB] pt-2 text-[11px] leading-[16px] text-[#76746E]">
                      {item.reason}
                    </p>
                  )}
                </button>
              );
            })}
      </div>

      {/* Inline Custom Core Value Input */}
      <div className="mt-6 rounded-none border border-[#D6D3CB] bg-[#F6F5F1] p-4">
        <label
          htmlFor="wizard-custom-value"
          className="block text-[11px] tracking-[0.06em] text-[#161613] uppercase"
        >
          {locale === "en"
            ? "Add your own value"
            : "Eigen kernwaarde toevoegen"}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="wizard-custom-value"
            type="text"
            maxLength={48}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                handleAddCustomValue();
              }
            }}
            disabled={maxReached}
            placeholder={
              locale === "en"
                ? "e.g. Hospitality, Craftsmanship, Stewardship…"
                : "Bijv. Gastvrijheid, Vakmanschap, Rentmeesterschap…"
            }
            className="h-10 min-w-0 flex-1 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3 text-[13px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#EEEDE8] disabled:text-[#76746E]"
          />
          <button
            type="button"
            onClick={handleAddCustomValue}
            disabled={maxReached || customInput.trim().length === 0}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-none bg-[#161613] px-4 text-[12px] font-normal text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === "en" ? "Add" : "Toevoegen"}</span>
          </button>
        </div>
        {maxReached && (
          <p className="mt-1.5 text-[11px] text-[#76746E]">
            {locale === "en"
              ? "Remove one selected value above to add a personal value."
              : "Verwijder eerst een gekozen kernwaarde hierboven om een eigen waarde toe te voegen."}
          </p>
        )}
      </div>

      {/* Brief family story or note */}
      <div className="mt-8 border-t border-[#D6D3CB] pt-7">
        <label
          htmlFor="wizard-family-story"
          className="block text-[12px] tracking-[0.04em] text-[#161613] uppercase"
        >
          {t.wizard.origin.storyLabel}
        </label>
        <p className="mt-1 text-[12px] leading-[18px] text-[#76746E]">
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
          className="mt-2.5 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3.5 py-3 text-[14px] leading-[21px] text-[#161613] placeholder:text-[#76746E] transition-colors focus:border-[#161613] focus:outline-none"
        />
      </div>
    </div>
  );
}
