import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-navy py-16 text-parchment sm:py-20">
      {/* Subtle ornamental frame accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-xl border border-gold/20 sm:inset-6"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="font-engraved text-[11px] font-semibold tracking-[0.2em] text-gold-light">
          Begin uw familiewapen
        </p>

        <h2 className="font-heraldic mt-3 text-3xl font-semibold text-parchment sm:text-4xl lg:text-5xl">
          Geef het verhaal van uw familie een blijvend heraldisch gezicht
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-parchment/80 sm:text-base">
          Ontdek in zes heldere stappen welke tincturen, herautstukken en
          wapenfiguren bij uw familienaam en herkomst passen — volledig gratis,
          direct in uw browser en zonder verplichte account.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/wizard"
            className="inline-flex items-center justify-center gap-2.5 rounded-md border border-gold bg-gold px-6 py-3.5 text-sm font-semibold text-navy shadow-sm transition-colors hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:text-base"
          >
            <span>Start de vragenlijst (2 min)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/configurator"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/30 bg-parchment/5 px-6 py-3.5 text-sm font-medium text-parchment transition-colors hover:border-gold/70 hover:bg-parchment/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light sm:text-base"
          >
            <Compass className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>Direct naar de Studio</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
