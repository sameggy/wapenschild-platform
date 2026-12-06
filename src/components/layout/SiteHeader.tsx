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

/**
 * Architectural heraldic cross fleury emblem in surgical heritage crimson (#B5362B).
 */
export function HeraldicEmblem({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 4C18.5 7 18.5 11 19 19C11 18.5 7 18.5 4 20C7 21.5 11 21.5 19 21C18.5 29 18.5 33 20 36C21.5 33 21.5 29 21 21C29 21.5 33 21.5 36 20C33 18.5 29 18.5 21 19C21.5 11 21.5 7 20 4Z"
        fill="#B5362B"
      />
      <path
        d="M16.5 6.5C18 5.2 22 5.2 23.5 6.5M16.5 33.5C18 34.8 22 34.8 23.5 33.5M6.5 16.5C5.2 18 5.2 22 6.5 23.5M33.5 16.5C34.8 18 34.8 22 33.5 23.5"
        stroke="#B5362B"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Minimal dot-active language switch (`• EN   NL`) shared between header and footer.
 */
export function MinimalLocaleSwitch({
  locale,
  onSelect,
  label,
  size = "default",
}: {
  locale: Locale;
  onSelect: (next: Locale) => void;
  label: string;
  size?: "default" | "compact";
}) {
  const textSize = size === "compact" ? "text-[11px]" : "text-[13px]";

  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center gap-3 font-sans leading-none ${textSize}`}
    >
      {(["en", "nl"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onSelect(code)}
            aria-pressed={active}
            className={`inline-flex cursor-pointer items-center gap-1.5 py-1 uppercase tracking-[0.04em] transition-colors focus:outline-none focus-visible:underline ${
              active
                ? "text-[#161613]"
                : "text-[#76746E] hover:text-[#161613]"
            }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-[#161613]"
              />
            )}
            <span>{code.toUpperCase()}</span>
          </button>
        );
      })}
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
    { href: "/wizard", label: locale === "en" ? "Create" : "Ontwerp" },
    { href: "/configurator", label: "Studio" },
    { href: "/result", label: "Dossier" },
    { href: "/shop", label: locale === "en" ? "Collection" : "Collectie" },
  ] as const;

  const isActive = (href: string) => {
    const target = normalizePath(href);
    return currentPath === target || currentPath.startsWith(`${target}/`);
  };

  return (
    <header className="no-print sticky top-0 z-40 h-[72px] border-b border-[#D6D3CB] bg-[#F6F5F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-7">
        {/* Left: Crimson Heraldic Cross Emblem + Tracked Uppercase Wordmark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:underline"
        >
          <HeraldicEmblem className="h-[28px] w-[28px] shrink-0" />
          <span className="font-sans text-[16px] font-normal uppercase leading-none tracking-[1.4px] text-[#161613]">
            {BRAND_NAME}
          </span>
        </Link>

        {/* Center: 4 Quiet Architectural Links with Sliding Hairline Underline */}
        <nav
          aria-label={t.nav.mainNavLabel}
          className="hidden items-center gap-8 md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`link-underline gap-1.5 text-[13px] leading-5 tracking-[0.01em] transition-colors ${
                  active
                    ? "text-[#161613]"
                    : "text-[#161613]/80 hover:text-[#161613]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-[5px] w-[5px] shrink-0 rotate-45 bg-[#B5362B]"
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Minimal Dot Language Switch, Cart Icon & Sharp Ink CTA */}
        <div className="hidden items-center gap-5 md:flex">
          <MinimalLocaleSwitch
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
            className="relative inline-flex h-9 items-center gap-1.5 px-1.5 text-[#161613] transition-colors hover:text-[#76746E] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#161613]"
          >
            <ShoppingBag
              className="h-[17px] w-[17px]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="inline-flex h-4 min-w-4 items-center justify-center bg-[#161613] px-1 text-[10px] leading-none text-white"
              >
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          <Link
            href="/wizard"
            className="btn-ink h-9 px-4 py-0 text-[12px] tracking-[0.04em]"
          >
            {locale === "en" ? "Start" : "Ontwerp"}
          </Link>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-3 md:hidden">
          <MinimalLocaleSwitch
            locale={locale}
            onSelect={setLocale}
            label={t.nav.languageLabel}
            size="compact"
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
            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center text-[#161613] transition-colors hover:bg-[#EEEDE8]"
          >
            <ShoppingBag
              className="h-[18px] w-[18px]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-[#161613] px-1 text-[10px] leading-none text-white"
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
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D6D3CB] bg-[#F6F5F1] text-[#161613] transition-colors hover:bg-[#EEEDE8]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-site-nav"
          className="border-b border-[#D6D3CB] bg-[#F6F5F1] px-5 pb-5 pt-3 md:hidden"
        >
          <nav
            aria-label={t.nav.mobileNavLabel}
            className="flex flex-col divide-y divide-[#D6D3CB]"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between py-3 text-[14px] transition-colors ${
                    active
                      ? "text-[#161613]"
                      : "text-[#76746E] hover:text-[#161613]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
                    />
                  )}
                </Link>
              );
            })}
            <div className="pt-4">
              <Link
                href="/wizard"
                onClick={() => setMobileOpen(false)}
                className="btn-ink flex h-10 w-full items-center justify-center text-[12px] tracking-[0.04em]"
              >
                {locale === "en" ? "Start your interview" : "Start uw ontwerp"}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
