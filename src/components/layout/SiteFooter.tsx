import Link from "next/link";
import { HeraldicEmblem } from "./SiteHeader";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-gold/30 bg-navy text-parchment/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Mission */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <HeraldicEmblem className="h-9 w-8 shrink-0" />
              <div className="flex flex-col">
                <span className="font-heraldic text-xl font-semibold leading-none text-parchment">
                  Wapenatelier
                </span>
                <span className="font-engraved mt-1 text-[9.5px] tracking-[0.15em] text-gold-light/85">
                  Vlaams-Nederlands Wapenboek
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-parchment/70">
              Een eigentijds digitaal wapenatelier voor authentieke burgerlijke
              familiewapens — gebouwd volgens de klassieke heraldische
              kleurenregel en de Vlaams-Nederlandse blazoeneringstraditie.
            </p>
          </div>

          {/* Atelier Links */}
          <div className="md:col-span-2">
            <h3 className="font-engraved text-[11px] font-semibold tracking-[0.14em] text-gold-light">
              Atelier
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/wizard"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Vragenlijst starten
                </Link>
              </li>
              <li>
                <Link
                  href="/configurator"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Heraldische Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/result"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Wapenbrief
                </Link>
              </li>
            </ul>
          </div>

          {/* Wapenboek Reference Links */}
          <div className="md:col-span-2">
            <h3 className="font-engraved text-[11px] font-semibold tracking-[0.14em] text-gold-light">
              Wapenboek
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#gids"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Heraldische Gids
                </Link>
              </li>
              <li>
                <Link
                  href="/#voorbeelden"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Voorbeelden
                </Link>
              </li>
              <li>
                <Link
                  href="/#hoe-het-werkt"
                  className="text-parchment/75 transition-colors hover:text-parchment"
                >
                  Hoe het werkt
                </Link>
              </li>
            </ul>
          </div>

          {/* Authoritative Heraldic Colophon */}
          <div className="md:col-span-4">
            <div className="rounded-lg border border-gold/25 bg-parchment/[0.04] p-4">
              <h3 className="font-engraved text-[11px] font-semibold tracking-[0.14em] text-gold-light">
                Heraldisch Colofon &amp; Registratie
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-parchment/75">
                In België en Nederland staat het iedere familie vrij om een
                persoonlijk burgerlijk familiewapen aan te nemen en te voeren,
                mits het geen inbreuk maakt op bestaande wapens. Dit atelier
                biedt een heraldisch verantwoord ontwerpdossier en vervangt geen
                formele registratie.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-parchment/65">
                Voor officiële inschrijving of wapenverlening kunt u terecht bij
                de{" "}
                <span className="text-parchment/90">
                  Vlaamse Heraldische Raad (VHR)
                </span>{" "}
                in Vlaanderen en het{" "}
                <span className="text-parchment/90">
                  Centraal Bureau voor Genealogie (CBG)
                </span>{" "}
                of het{" "}
                <span className="text-parchment/90">
                  Nederlands Genootschap voor Heraldiek (NGH)
                </span>{" "}
                in Nederland.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-parchment/10 pt-6 text-xs text-parchment/55 sm:flex-row">
          <p>
            &copy; {currentYear} Wapenatelier — Vlaams-Nederlands Wapenboek.
          </p>
          <p className="font-heraldic italic text-parchment/65">
            Met eerbied voor de heraldische traditie der Lage Landen.
          </p>
        </div>
      </div>
    </footer>
  );
}
