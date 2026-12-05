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
  className = "h-6 w-5",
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
      className="inline-flex items-center gap-1.5 text-xs tracking-[0.06em]"
    >
      <button
        type="button"
        onClick={() => onSelect("en")}
        aria-pressed={locale === "en"}
        className={`rounded-sm px-0.5 py-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2 ${
          locale === "en"
            ? "font-semibold text-[#111827]"
            : "font-normal text-[#6B7280] hover:text-[#111827]"
        }`}
      >
        EN
      </button>
      <span className="select-none text-[#D1D5DB]" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => onSelect("nl")}
        aria-pressed={locale === "nl"}
        className={`rounded-sm px-0.5 py-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2 ${
          locale === "nl"
            ? "font-semibold text-[#111827]"
            : "font-normal text-[#6B7280] hover:text-[#111827]"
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
    <header className="no-print sticky top-0 z-40 h-16 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
        >
          <HeraldicEmblem className="h-6 w-5 shrink-0" />
          <span className="font-serif text-[1.25rem] font-medium tracking-[-0.015em] text-[#111827]">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Desktop Navigation + Locale Toggle + Minimal Cart Trigger */}
        <div className="hidden items-center gap-8 md:flex">
          <nav
            aria-label={t.nav.mainNavLabel}
            className="flex items-center gap-7"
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
                      ? "font-medium text-[#264B96]"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-5 border-l border-[#E5E7EB] pl-6">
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
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#4B5563] transition-colors hover:text-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.65} aria-hidden="true" />
              {itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#264B96] px-1 text-[10px] font-medium leading-none text-white"
                >
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-3 md:hidden">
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
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#F8F9FB] hover:text-[#111827]"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.65} aria-hidden="true" />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#264B96] px-1 text-[10px] font-medium leading-none text-white"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F8F9FB]"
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
          className="border-b border-[#E5E7EB] bg-white px-4 pb-4 pt-2.5 md:hidden"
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
                  className={`rounded-md px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-[#EEF2FA] font-medium text-[#264B96]"
                      : "text-[#4B5563] hover:bg-[#F8F9FB] hover:text-[#111827]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
