import { Check, FileText, ScrollText, X } from "lucide-react";
import { ChargeIcon } from "@/components/heraldry";
import { COLOURS, METALS } from "@/lib/heraldry";
import type { ChargeId, TinctureId } from "@/types/heraldry";

const CANTING_EXAMPLES: {
  surname: string;
  charge: ChargeId;
  tincture: TinctureId;
  chargeLabel: string;
}[] = [
  {
    surname: "Van den Berg",
    charge: "triple-mount",
    tincture: "goud",
    chargeLabel: "Drieberg",
  },
  {
    surname: "Vermeulen",
    charge: "windmill",
    tincture: "keel",
    chargeLabel: "Windmolen",
  },
  {
    surname: "Van Dijk",
    charge: "bridge",
    tincture: "azuur",
    chargeLabel: "Stenen brug",
  },
];

export function HeraldryGuideSection() {
  return (
    <section
      id="gids"
      className="scroll-mt-20 border-b border-hairline bg-parchment py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ornamental-divider mx-auto max-w-xs">
            <span className="font-engraved text-[10.5px] font-semibold tracking-[0.18em] text-gold">
              Heraldische Gids
            </span>
          </div>
          <h2 className="font-heraldic mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            Ambachtelijke regels uit acht eeuwen wapenkunde
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            De Vlaamse en Nederlandse burgerlijke heraldiek kent heldere
            uitgangspunten voor contrast, symboliek en beschrijving. Ons atelier
            past ze automatisch voor u toe.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Card 1: De Kleurenregel */}
          <article className="archival-card flex flex-col justify-between rounded-xl p-6 sm:p-7">
            <div>
              <p className="font-engraved text-[10.5px] font-semibold tracking-[0.15em] text-gold">
                01 • Hoofdwet van het contrast
              </p>
              <h3 className="font-heraldic mt-2 text-2xl font-semibold text-ink">
                De Kleurenregel
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Om een schild op afstand leesbaar te houden, plaatst de heraldiek{" "}
                <strong className="font-medium text-ink">
                  nooit metaal op metaal
                </strong>{" "}
                en{" "}
                <strong className="font-medium text-ink">
                  nooit kleur op kleur
                </strong>
                . Onze Heraldische Coach toetst elke combinatie direct.
              </p>
            </div>

            {/* Mini visual swatch illustration */}
            <div className="mt-5 rounded-lg border border-hairline bg-parchment/70 p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-engraved text-[9.5px] font-semibold tracking-[0.14em] text-ink-muted">
                    Metalen (2)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {METALS.map((m) => (
                      <div
                        key={m.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-2.5 py-1 text-xs font-medium text-ink"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border"
                          style={{
                            backgroundColor: m.hex,
                            borderColor: m.strokeHex,
                          }}
                          aria-hidden="true"
                        />
                        <span>{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-engraved text-[9.5px] font-semibold tracking-[0.14em] text-ink-muted">
                    Kleuren (5)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {COLOURS.map((c) => (
                      <span
                        key={c.id}
                        title={`${c.name} (${c.commonName})`}
                        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-ivory px-2 py-0.5 text-[11px] font-medium text-ink"
                      >
                        <span
                          className="h-3 w-3 rounded-full border"
                          style={{
                            backgroundColor: c.hex,
                            borderColor: c.strokeHex,
                          }}
                          aria-hidden="true"
                        />
                        <span>{c.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-hairline/80 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-950/8 px-2.5 py-1 font-medium text-emerald-900">
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  Goud op Azuur — juist
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-burgundy/10 px-2.5 py-1 font-medium text-burgundy">
                  <X className="h-3.5 w-3.5 text-burgundy" />
                  Keel op Sabel — vermijden
                </span>
              </div>
            </div>
          </article>

          {/* Card 2: Sprekende Wapens */}
          <article className="archival-card flex flex-col justify-between rounded-xl p-6 sm:p-7">
            <div>
              <p className="font-engraved text-[10.5px] font-semibold tracking-[0.15em] text-gold">
                02 • Beeldende naamsymboliek
              </p>
              <h3 className="font-heraldic mt-2 text-2xl font-semibold text-ink">
                Sprekende Wapens
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                In de Lage Landen behoort een <em>sprekend wapen</em> tot de
                hoogst gewaardeerde tradities: een wapenfiguur die rechtstreeks
                verwijst naar de betekenis of oorsprong van de familienaam.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {CANTING_EXAMPLES.map((item) => (
                <div
                  key={item.surname}
                  className="flex flex-col items-center rounded-lg border border-hairline bg-parchment/70 px-2.5 py-3 text-center"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-ivory shadow-2xs">
                    <ChargeIcon
                      charge={item.charge}
                      tincture={item.tincture}
                      size={32}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-ink">
                    {item.surname}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    → {item.chargeLabel}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* Card 3: De Blazoenering */}
          <article className="archival-card flex flex-col justify-between rounded-xl p-6 sm:p-7">
            <div>
              <p className="font-engraved text-[10.5px] font-semibold tracking-[0.15em] text-gold">
                03 • Officiële wapentaal
              </p>
              <h3 className="font-heraldic mt-2 text-2xl font-semibold text-ink">
                De Blazoenering
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Niet één enkele tekening, maar de geschreven{" "}
                <strong className="font-medium text-ink">blazoenering</strong>{" "}
                legt een familiewapen vast. Dankzij deze nauwkeurige Nederlandse
                vaktaal kan elke heraldische tekenaar uw wapen generaties lang
                hertekenen.
              </p>
            </div>

            <div className="mt-5 rounded-lg border border-hairline bg-parchment/70 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-gold">
                <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-engraved tracking-[0.12em]">
                  Voorbeeld uit het wapenboek
                </span>
              </div>
              <blockquote className="blazon-quote text-base leading-relaxed">
                “In azuur een golvende dwarsbalk van zilver, vergezeld van een
                driemaster zeilschip van goud. Helmteken: een achtpuntige ster
                van goud tussen een vlucht.”
              </blockquote>
            </div>
          </article>

          {/* Card 4: Van Ontwerp naar Wapenbrief */}
          <article className="archival-card flex flex-col justify-between rounded-xl p-6 sm:p-7">
            <div>
              <p className="font-engraved text-[10.5px] font-semibold tracking-[0.15em] text-gold">
                04 • Burgerlijke heraldiek &amp; archief
              </p>
              <h3 className="font-heraldic mt-2 text-2xl font-semibold text-ink">
                Van Ontwerp naar Wapenbrief
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Iedere familie in België en Nederland mag een eigen burgerlijk
                familiewapen voeren. Uw voltooide ontwerp wordt gebundeld in een
                stijlvolle Wapenbrief, klaar om te bewaren, in te lijsten of als
                vertrekpunt te gebruiken voor een formele registratie.
              </p>
            </div>

            <div className="mt-5 rounded-lg border border-hairline bg-parchment/70 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gold/45 bg-ivory text-burgundy">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <ul className="grid flex-1 grid-cols-1 gap-1.5 text-xs text-ink sm:grid-cols-2">
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span>Volledig wapen + blazoenering</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span>Persoonlijk symboliekverhaal</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span>Vector SVG &amp; 2048px PNG</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span>VHR &amp; CBG / NGH richtlijnen</span>
                  </li>
                </ul>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
