"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Overzicht" },
  { href: "/wizard", label: "Vragenlijst" },
  { href: "/configurator", label: "Studio" },
  { href: "/result", label: "Wapenbrief" },
] as const;

function normalizePath(path: string | null): string {
  if (!path) return "/";
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function HeraldicEmblem({ className = "w-9 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer engraved gold frame */}
      <path
        d="M3 4.5C3 3.67 3.67 3 4.5 3H31.5C32.33 3 33 3.67 33 4.5V19.5C33 29.4 25.9 35.8 18 39C10.1 35.8 3 29.4 3 19.5V4.5Z"
        fill="#7C1D26"
        stroke="#B88A3B"
        strokeWidth="1.6"
      />
      {/* Subtle inner hairline */}
      <path
        d="M5.5 6H30.5V19.3C30.5 27.6 24.6 33.1 18 36C11.4 33.1 5.5 27.6 5.5 19.3V6Z"
        stroke="#DFC793"
        strokeOpacity="0.45"
        strokeWidth="0.75"
      />
      {/* Heraldic chevron in antique gold */}
      <path
        d="M5.6 24.4L18 14.5L30.4 24.4V20.2L18 10.3L5.6 20.2V24.4Z"
        fill="#D4A024"
      />
      {/* Three small architectural stars/bezants in chief & base */}
      <circle cx="11.5" cy="10.2" r="1.55" fill="#F4F2EC" />
      <circle cx="24.5" cy="10.2" r="1.55" fill="#F4F2EC" />
      <path
        d="M18 22.8L19.1 25.4L21.9 25.6L19.7 27.4L20.4 30.1L18 28.6L15.6 30.1L16.3 27.4L14.1 25.6L16.9 25.4L18 22.8Z"
        fill="#F4F2EC"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentPath = normalizePath(pathname);

  const isActive = (href: string) => {
    const target = normalizePath(href);
    if (target === "/") {
      return currentPath === "/";
    }
    return currentPath === target || currentPath.startsWith(`${target}/`);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-hairline bg-parchment/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-md"
        >
          <HeraldicEmblem className="h-10 w-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
          <div className="flex flex-col">
            <span className="font-heraldic text-[1.4rem] font-semibold leading-none tracking-tight text-ink sm:text-[1.55rem]">
              Wapenatelier
            </span>
            <span className="font-engraved mt-1 text-[9.5px] font-medium tracking-[0.15em] text-ink-muted sm:text-[10px]">
              Vlaams-Nederlands Wapenboek
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Hoofdnavigatie" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-burgundy"
                    : "text-ink-muted hover:bg-linen/70 hover:text-ink"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-0.5 h-[1.5px] rounded-full bg-gold"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden items-center md:flex">
          <Link
            href="/wizard"
            className="inline-flex items-center gap-2 rounded-md border border-burgundy bg-burgundy px-4 py-2 text-sm font-medium text-parchment shadow-xs transition-colors hover:border-burgundy-hover hover:bg-burgundy-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
          >
            <span>Ontwerp uw wapen</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-nav"
          aria-label={mobileOpen ? "Sluit navigatiemenu" : "Open navigatiemenu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-ivory text-ink transition-colors hover:bg-linen md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-site-nav"
          className="border-t border-hairline bg-parchment px-4 pb-5 pt-3 shadow-md md:hidden"
        >
          <nav aria-label="Mobiele navigatie" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-linen text-burgundy border-l-2 border-gold"
                      : "text-ink-muted hover:bg-linen/70 hover:text-ink"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-hairline pt-4">
            <Link
              href="/wizard"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-burgundy px-4 py-2.5 text-sm font-medium text-parchment transition-colors hover:bg-burgundy-hover"
            >
              <span>Ontwerp uw wapen</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
