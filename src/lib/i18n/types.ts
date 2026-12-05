export type Locale = "en" | "nl";

export const DEFAULT_LOCALE: Locale = "nl";
export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "nl"] as const;

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "nl";
}
