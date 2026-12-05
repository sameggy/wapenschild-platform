"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Compass,
  FileText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CoatOfArmsSvg } from "@/components/heraldry";
import { generateShortBlazon, validateCoatOfArms } from "@/lib/heraldry";
import type { CrestProposal } from "@/types/heraldry";

interface StepProposalsProps {
  familyName: string;
  proposals: CrestProposal[];
  selectedProposalId: string | null;
  onSelectProposal: (proposalId: string) => void;
}

const STYLE_LABELS: Record<CrestProposal["style"], string> = {
  klassiek: "Klassiek",
  sprekend: "Sprekend",
  statig: "Statig",
};

export function StepProposals({
  familyName,
  proposals,
  selectedProposalId,
  onSelectProposal,
}: StepProposalsProps) {
  const router = useRouter();

  const effectiveSelectedId =
    selectedProposalId ?? proposals[0]?.id ?? "klassiek";

  const selectedProposal =
    proposals.find((p) => p.id === effectiveSelectedId) ?? proposals[0];

  const handleOpenStudio = () => {
    if (selectedProposal) {
      onSelectProposal(selectedProposal.id);
    }
    router.push("/configurator");
  };

  const handleOpenWapenbrief = () => {
    if (selectedProposal) {
      onSelectProposal(selectedProposal.id);
    }
    router.push("/result");
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="text-center">
        <div className="ornamental-divider mx-auto max-w-xs">
          <span className="font-engraved text-[10.5px] font-semibold tracking-[0.18em] text-gold">
            Stap 6 van 6 • Uw Voorstellen
          </span>
        </div>
        <h2 className="font-heraldic mt-2.5 text-3xl font-semibold text-ink sm:text-4xl">
          Uw 3 Heraldische Voorstellen
          {familyName.trim() ? ` voor ${familyName.trim()}` : ""}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Alle drie de ontwerpen zijn opgebouwd uit uw antwoorden en voldoen
          volledig aan de heraldische kleurenregel. Kies uw favoriete richting
          om verder te verfijnen of direct uw Wapenbrief te bekijken.
        </p>
      </div>

      {/* 3 Proposals Side-by-Side */}
      <div className="grid gap-5 lg:grid-cols-3">
        {proposals.map((proposal) => {
          const isSelected = proposal.id === effectiveSelectedId;
          const shortBlazon = generateShortBlazon(proposal.config);
          const validation = validateCoatOfArms(proposal.config);

          return (
            <div
              key={proposal.id}
              onClick={() => onSelectProposal(proposal.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectProposal(proposal.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isSelected
                  ? "border-burgundy bg-ivory ring-2 ring-burgundy/25 shadow-md"
                  : "border-hairline bg-ivory hover:border-gold/75 hover:shadow-sm"
              }`}
            >
              {/* Top Visual Shield Area */}
              <div
                className={`relative flex flex-col items-center border-b px-5 pb-5 pt-5 transition-colors ${
                  isSelected
                    ? "border-burgundy/20 bg-parchment"
                    : "border-hairline bg-parchment/60"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-ivory px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-burgundy">
                    {proposal.style === "sprekend" && (
                      <Sparkles className="h-3 w-3 text-gold" />
                    )}
                    {STYLE_LABELS[proposal.style]}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-800/20 bg-emerald-950/6 px-2 py-0.5 text-[10.5px] font-medium text-emerald-900">
                    <ShieldCheck className="h-3 w-3 text-emerald-700" />
                    <span>{validation.score}/100</span>
                  </span>
                </div>

                <CoatOfArmsSvg
                  config={proposal.config}
                  blazonText={proposal.blazon}
                  className="mt-3 h-56 w-auto max-w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              {/* Proposal Metadata */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heraldic text-2xl font-semibold leading-tight text-ink">
                      {proposal.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-burgundy">
                      {proposal.subtitle}
                    </p>
                  </div>

                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? "border-burgundy bg-burgundy text-parchment"
                        : "border-hairline bg-parchment text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <p className="mt-3 flex-1 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
                  {proposal.reasoning}
                </p>

                <p className="blazon-quote mt-3.5 text-sm leading-snug text-ink-muted">
                  “{shortBlazon}”
                </p>

                <div className="mt-4 pt-2">
                  <span
                    className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-burgundy bg-burgundy/8 text-burgundy"
                        : "border-hairline bg-parchment/70 text-ink-muted group-hover:border-gold/70 group-hover:text-ink"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Geselecteerd ontwerp</span>
                      </>
                    ) : (
                      <span>Kies dit voorstel</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Bar for Selected Proposal */}
      {selectedProposal && (
        <div className="archival-frame rounded-xl p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="font-engraved text-[10px] font-semibold tracking-[0.15em] text-gold">
                Gekozen richting
              </p>
              <p className="font-heraldic mt-0.5 text-2xl font-semibold text-ink">
                {selectedProposal.title}
                {selectedProposal.config.familyName?.trim()
                  ? ` — ${selectedProposal.config.familyName.trim()}`
                  : ""}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                U kunt elk detail nog aanpassen in de Studio of direct uw
                afdrukbare Wapenbrief en vectorbestanden openen.
              </p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-3 md:w-auto md:justify-end">
              <button
                type="button"
                onClick={handleOpenStudio}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-hairline bg-ivory px-5 py-3 text-sm font-medium text-ink shadow-2xs transition-colors hover:border-gold hover:bg-linen md:flex-none"
              >
                <Compass className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Verfijn in de Studio</span>
              </button>

              <button
                type="button"
                onClick={handleOpenWapenbrief}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-burgundy bg-burgundy px-5 py-3 text-sm font-medium text-parchment shadow-sm transition-colors hover:bg-burgundy-hover md:flex-none"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Direct naar uw Wapenbrief</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
