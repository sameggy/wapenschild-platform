import Link from "next/link";
import { HeraldicEmblem } from "./SiteHeader";

const FOOTER_LINKS = [
  { href: "/wizard", label: "Vragenlijst" },
  { href: "/configurator", label: "Studio" },
  { href: "/result", label: "Wapenbrief" },
  { href: "/#voorbeelden", label: "Voorbeelden" },
] as const;

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-[#E5E7EB] bg-[#F8F9FB]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
          >
            <HeraldicEmblem className="h-5 w-4 shrink-0" />
            <span className="font-serif text-lg font-medium tracking-[-0.015em]">
              Wapenatelier
            </span>
          </Link>

          <nav
            aria-label="Footernavigatie"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4B5563]"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[#111827]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#E5E7EB] pt-6 text-xs leading-relaxed text-[#6B7280] sm:flex-row sm:items-center">
          <p className="max-w-2xl">
            Persoonlijke burgerlijke familiewapens zijn vrij te voeren; dit
            atelier biedt een heraldisch ontwerp en vervangt geen formele
            registratie bij de Vlaamse Heraldische Raad (VHR) of het Centraal
            Bureau voor Genealogie (CBG).
          </p>
          <p className="shrink-0">&copy; {currentYear} Wapenatelier</p>
        </div>
      </div>
    </footer>
  );
}
