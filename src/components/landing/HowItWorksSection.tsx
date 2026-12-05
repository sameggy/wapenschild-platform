import { BookOpen, FileCheck2, Shield } from "lucide-react";

const STEPS = [
  {
    numeral: "I",
    title: "Deel uw familieverhaal",
    description:
      "Beantwoord zes korte vragen over uw familienaam, streek van herkomst, ambachten en kernwaarden. Ons atelier herkent direct meer dan 45 Vlaams-Nederlandse sprekende naamstammen.",
    detail: "Gemiddeld 2 minuten — zonder voorkennis van heraldiek.",
    Icon: BookOpen,
  },
  {
    numeral: "II",
    title: "Heraldische vertaling & kleurenregel",
    description:
      "Op basis van uw antwoorden stelt onze wapenengine drie klassieke voorstellen samen. De kleurenregel wordt strikt bewaakt en elk element wordt vertaald naar correcte Nederlandse blazoenering.",
    detail: "Nooit metaal op metaal, nooit kleur op kleur.",
    Icon: Shield,
  },
  {
    numeral: "III",
    title: "Verfijn & ontvang uw Wapenbrief",
    description:
      "Pas schildvorm, herautstuk, figuren, helmteken en wapenspreuk aan in de Studio. Download uw familiewapen direct als vector-SVG, hoge-resolutie PNG of afdrukbare A4-Wapenbrief.",
    detail: "Inclusief zegelring-weergave en deelbare archieflink.",
    Icon: FileCheck2,
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="hoe-het-werkt"
      className="scroll-mt-20 border-b border-hairline bg-ivory py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ornamental-divider mx-auto max-w-xs">
            <span className="font-engraved text-[10.5px] font-semibold tracking-[0.18em] text-gold">
              Werkwijze
            </span>
          </div>
          <h2 className="font-heraldic mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            In drie stappen naar een blijvend familiewapen
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Geen willekeurige sjablonen, maar een zorgvuldig opgebouwd ontwerp
            waarin elk heraldisch teken terug te voeren is op uw familiegeschiedenis.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ numeral, title, description, detail, Icon }) => (
            <article
              key={numeral}
              className="archival-card relative flex flex-col rounded-xl p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-gold/40 bg-parchment text-burgundy">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-engraved text-lg font-semibold text-gold/80">
                  {numeral}
                </span>
              </div>

              <h3 className="font-heraldic mt-5 text-2xl font-semibold text-ink">
                {title}
              </h3>

              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                {description}
              </p>

              <div className="mt-5 border-t border-hairline/80 pt-3.5 text-xs font-medium text-burgundy/90">
                {detail}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
