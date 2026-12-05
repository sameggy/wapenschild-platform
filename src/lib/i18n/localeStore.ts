"use client";

import { useEffect, useSyncExternalStore } from "react";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { DICTIONARIES, type Dictionary } from "./dictionaries";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./types";

const STORAGE_KEY = "armorial-locale-v1";

const memoryFallback = new Map<string, string>();

const ssrSafeStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") {
      return memoryFallback.get(name) ?? null;
    }
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") {
      memoryFallback.set(name, value);
      return;
    }
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryFallback.set(name, value);
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") {
      memoryFallback.delete(name);
      return;
    }
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryFallback.delete(name);
    }
  },
};

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") {
    return DEFAULT_LOCALE;
  }
  const lang = (navigator.language || "").toLowerCase();
  if (lang.startsWith("nl")) return "nl";
  if (lang.startsWith("en")) return "en";
  return DEFAULT_LOCALE;
}

export interface LocaleStoreState {
  locale: Locale;
  hasExplicitChoice: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const useLocaleStore = create<LocaleStoreState>()(
  persist(
    (set, get) => ({
      locale: DEFAULT_LOCALE,
      hasExplicitChoice: false,
      setLocale: (locale: Locale) => {
        const next: Locale = isLocale(locale) ? locale : DEFAULT_LOCALE;
        set({ locale: next, hasExplicitChoice: true });
      },
      toggleLocale: () => {
        const next: Locale = get().locale === "nl" ? "en" : "nl";
        set({ locale: next, hasExplicitChoice: true });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => ssrSafeStorage),
      partialize: (state) => ({
        locale: state.locale,
        hasExplicitChoice: state.hasExplicitChoice,
      }),
      merge: (persisted, current) => {
        const raw = persisted as Partial<LocaleStoreState> | undefined;
        return {
          ...current,
          locale: isLocale(raw?.locale) ? raw.locale : current.locale,
          hasExplicitChoice: Boolean(raw?.hasExplicitChoice),
        };
      },
    }
  )
);

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface UseLocaleResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
  hydrated: boolean;
}

export function useLocale(): UseLocaleResult {
  const hydrated = useIsHydrated();
  const storedLocale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);

  const locale: Locale = hydrated ? storedLocale : DEFAULT_LOCALE;

  useEffect(() => {
    if (hydrated && typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [hydrated, locale]);

  return {
    locale,
    setLocale,
    toggleLocale,
    t: DICTIONARIES[locale],
    hydrated,
  };
}
