"use client";

import Link from "next/link";
import { BRAND_NAME, useLocale } from "@/lib/i18n";
import { HeraldicEmblem } from "./SiteHeader";

export function SiteFooter() {
  const { t } = useLocale();
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { href: "/wizard", label: t.footer.links.create },
    { href: "/configurator", label: t.footer.links.studio },
    { href: "/result", label: t.footer.links.dossier },
    { href: "/shop", label: t.footer.links.shop },
    { href: "/#voorbeelden", label: t.footer.links.examples },
  ] as const;

  return (
    <footer className="no-print border-t border-zinc-200/75 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
            >
              <HeraldicEmblem className="h-[18px] w-[15px] shrink-0" />
              <span className="text-sm font-semibold tracking-[-0.02em]">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="mt-2.5 text-xs leading-relaxed text-zinc-500">
              {t.footer.description}
            </p>
          </div>

          <nav
            aria-label={t.footer.navLabel}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-0.5 text-sm text-zinc-500"
          >
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-zinc-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <nav
          aria-label={t.footer.legalNavLabel}
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-200/75 pt-6 text-xs text-zinc-500"
        >
          <Link href="/juridisch/algemene-voorwaarden" className="hover:text-zinc-950">
            {t.footer.legalLinks.terms}
          </Link>
          <Link href="/juridisch/privacybeleid" className="hover:text-zinc-950">
            {t.footer.legalLinks.privacy}
          </Link>
          <Link href="/juridisch/herroeping" className="hover:text-zinc-950">
            {t.footer.legalLinks.withdrawal}
          </Link>
          <Link href="/juridisch/impressum" className="hover:text-zinc-950">
            {t.footer.legalLinks.imprint}
          </Link>
        </nav>
        {process.env.NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE !== "true" && (
          <p className="mt-3 text-xs text-amber-800/80">{t.footer.legalTemplateNote}</p>
        )}

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-zinc-200/75 pt-6 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-center">
          <p className="max-w-3xl">{t.footer.legalNote}</p>
          <p className="shrink-0">
            &copy; {currentYear} {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
