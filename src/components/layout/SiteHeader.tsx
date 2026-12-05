"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { BRAND_NAME, useLocale, type Locale } from "@/lib/i18n";
import { selectCartCount, useCartStore } from "@/store/cartStore";

function normalizePath(path: string | null): string {
  if (!path) return "/";
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function HeraldicEmblem({
  className = "h-5 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 2.5H21.5V13.2C21.5 19.8 16.9 23.8 12 25.7C7.1 23.8 2.5 19.8 2.5 13.2V2.5Z"
        stroke="#264B96"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M12 2.5V25.5" stroke="#264B96" strokeWidth="1.25" />
      <path
        d="M12 2.5H21.5V13.2C21.5 19.8 16.9 23.8 12 25.5V2.5Z"
        fill="#264B96"
      />
    </svg>
  );
}

function LocaleToggle({
  locale,
  onSelect,
  label,
}: {
  locale: Locale;
  onSelect: (next: Locale) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-0.5 text-[11px] font-medium"
    >
      <button
        type="button"
        onClick={() => onSelect("en")}
        aria-pressed={locale === "en"}
        className={`cursor-pointer rounded-md px-2 py-1 leading-none transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] ${
          locale === "en"
            ? "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onSelect("nl")}
        aria-pressed={locale === "nl"}
        className={`cursor-pointer rounded-md px-2 py-1 leading-none transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] ${
          locale === "nl"
            ? "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        NL
      </button>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale, setLocale, t, hydrated } = useLocale();
  const rawCartCount = useCartStore(selectCartCount);
  const openCart = useCartStore((s) => s.openCart);

  const itemCount = hydrated ? rawCartCount : 0;
  const currentPath = normalizePath(pathname);

  const navItems = [
    { href: "/wizard", label: t.nav.create },
    { href: "/configurator", label: t.nav.studio },
    { href: "/result", label: t.nav.dossier },
    { href: "/shop", label: t.nav.shop },
  ] as const;

  const isActive = (href: string) => {
    const target = normalizePath(href);
    return currentPath === target || currentPath.startsWith(`${target}/`);
  };

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-zinc-200/75 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Minimal Brand Mark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
        >
          <HeraldicEmblem className="h-[22px] w-[18px] shrink-0" />
          <span className="text-[15px] font-semibold tracking-[-0.025em] text-zinc-950">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Center Navigation */}
        <nav
          aria-label={t.nav.mainNavLabel}
          className="hidden items-center gap-7 md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm transition-colors ${
                  active
                    ? "font-medium text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <LocaleToggle
            locale={locale}
            onSelect={setLocale}
            label={t.nav.languageLabel}
          />

          <button
            type="button"
            onClick={openCart}
            aria-label={
              itemCount > 0
                ? `${t.nav.openCart} (${itemCount})`
                : t.nav.openCart
            }
            className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96]"
          >
            <ShoppingBag
              className="h-[17px] w-[17px]"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#09090B] px-1 text-[10px] font-medium leading-none text-white"
              >
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          <Link
            href="/wizard"
            className="inline-flex h-8 items-center justify-center rounded-lg bg-[#09090B] px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
          >
            {locale === "en" ? "Start design" : "Ontwerp"}
          </Link>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LocaleToggle
            locale={locale}
            onSelect={setLocale}
            label={t.nav.languageLabel}
          />

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openCart();
            }}
            aria-label={
              itemCount > 0
                ? `${t.nav.openCart} (${itemCount})`
                : t.nav.openCart
            }
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            <ShoppingBag
              className="h-[18px] w-[18px]"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#09090B] px-1 text-[10px] font-medium leading-none text-white"
              >
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200/80 bg-white text-zinc-950 transition-colors hover:bg-zinc-50"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-site-nav"
          className="border-b border-zinc-200/80 bg-white/95 px-4 pb-4 pt-2.5 backdrop-blur-md md:hidden"
        >
          <nav
            aria-label={t.nav.mobileNavLabel}
            className="flex flex-col space-y-1"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-zinc-100 font-medium text-zinc-950"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/wizard"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              {locale === "en" ? "Start design" : "Start ontwerp"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
