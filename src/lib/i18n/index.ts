export {
  BRAND_NAME,
  BRAND_TAGLINE,
  BRAND_METADATA,
} from "./brand";

export {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  isLocale,
  type Locale,
} from "./types";

export {
  DICTIONARIES,
  getDictionary,
  type Dictionary,
} from "./dictionaries";

export {
  useLocaleStore,
  useLocale,
  detectBrowserLocale,
  type LocaleStoreState,
  type UseLocaleResult,
} from "./localeStore";
