"use client";

import Link from "next/link";
import { BRAND_NAME, useLocale } from "@/lib/i18n";
import { MinimalLocaleSwitch } from "./SiteHeader";

export function SiteFooter() {
  const { locale, setLocale, t } = useLocale();
  const isEn = locale === "en";

  const footerLinks = [
    { href: "/wizard", label: isEn ? "Create" : "Ontwerp" },
    { href: "/configurator", label: "Studio" },
    { href: "/result", label: "Dossier" },
    { href: "/shop", label: isEn ? "Collection" : "Collectie" },
    { href: "/#voorbeelden", label: isEn ? "Archive" : "Archief" },
  ] as const;

  const colophon = isEn
    ? "Armorial is an international studio dedicated to contemporary European heraldry. Every achievement follows classical blazon grammar and Rule of Tincture standards for private family archives or national armorial registration."
    : "Armorial is een hedendaags atelier voor Europese familiewapens. Elk ontwerp volgt de klassieke wapenleer en kleurregel, gereed voor familiearchief of officiële registratie bij de Vlaamse Heraldische Raad (VHR) of het CBG Centrum voor familiegeschiedenis.";

  return (
    <footer className="no-print border-t border-[#D6D3CB] bg-[#F6F5F1] text-[#161613]">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-20 sm:px-7 sm:pb-12 sm:pt-28">
        {/* Large Monumental Tinos Wordmark */}
        <div className="border-b border-[#D6D3CB] pb-8">
          <Link
            href="/"
            className="inline-block font-serif text-4xl font-normal leading-none tracking-[-0.04em] text-[#161613] transition-opacity hover:opacity-80 focus:outline-none focus-visible:underline sm:text-[42px]"
          >
            {BRAND_NAME}
          </Link>
        </div>

        {/* Navigation & Registration Colophon */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6">
            <p className="max-w-lg text-[13px] leading-[1.6] text-[#76746E]">
              {colophon}
            </p>
          </div>

          <nav
            aria-label={t.footer.navLabel}
            className="flex flex-wrap items-center gap-x-7 gap-y-3 md:col-span-6 md:justify-end"
          >
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="link-underline text-[13px] leading-5 text-[#161613]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Legal Row + Synced Language Switch */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[#D6D3CB] pt-6 text-[11px] leading-[15px] text-[#76746E] sm:flex-row sm:items-center sm:justify-between">
          <p className="shrink-0 text-[#161613]">&copy; Armorial 2026</p>

          <p className="max-w-2xl text-[11px] leading-[1.5] text-[#76746E]">
            {t.footer.legalNote}
          </p>

          <div className="shrink-0">
            <MinimalLocaleSwitch
              locale={locale}
              onSelect={setLocale}
              label={t.nav.languageLabel}
              size="compact"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
