"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/wizard", label: "Vragenlijst" },
  { href: "/configurator", label: "Studio" },
  { href: "/result", label: "Wapenbrief" },
] as const;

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
      <path
        d="M12 2.5V25.5"
        stroke="#264B96"
        strokeWidth="1.25"
      />
      <path
        d="M12 2.5H21.5V13.2C21.5 19.8 16.9 23.8 12 25.5V2.5Z"
        fill="#264B96"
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
            Wapenatelier
          </span>
        </Link>

        {/* Desktop Navigation & Primary Action */}
        <div className="hidden items-center gap-8 md:flex">
          <nav aria-label="Hoofdnavigatie" className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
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

          <Link
            href="/wizard"
            className="inline-flex h-9 items-center justify-center rounded-md bg-[#264B96] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#264B96] focus-visible:ring-offset-2"
          >
            Ontwerp uw wapen
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-nav"
          aria-label={mobileOpen ? "Sluit navigatiemenu" : "Open navigatiemenu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] transition-colors hover:bg-[#F8F9FB] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-site-nav"
          className="border-b border-[#E5E7EB] bg-white px-4 pb-5 pt-3 md:hidden"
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

          <div className="mt-4 border-t border-[#E5E7EB] pt-4">
            <Link
              href="/wizard"
              onClick={() => setMobileOpen(false)}
              className="flex h-10 w-full items-center justify-center rounded-md bg-[#264B96] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78]"
            >
              Ontwerp uw wapen
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
