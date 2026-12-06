import {
  SHIPPING_RATE_CENTS,
  SHIPPING_ZONE_LABEL,
  type ShippingZone,
} from '@/data/products';

/**
 * VAT
 * ----
 * Every catalog price and shipping rate is VAT-inclusive (Belgian shop).
 * Change `VAT_RATE_PERCENT` when the rate changes. Customer-facing prices
 * stay the same; only the VAT portion shown on receipts is recalculated.
 * This does not enable Stripe Tax. Leave Stripe Tax off unless an accountant
 * restructures prices as exclusive and turns tax on in the Stripe Dashboard.
 */
export const PRICES_INCLUDE_VAT = true;
export const VAT_RATE_PERCENT = 21;
export const VAT_COUNTRY = 'BE';

export function extractVatCents(
  grossCents: number,
  ratePercent: number = VAT_RATE_PERCENT
): number {
  if (!PRICES_INCLUDE_VAT || ratePercent <= 0 || grossCents <= 0) return 0;
  return Math.round((grossCents * ratePercent) / (100 + ratePercent));
}

export function vatLabel(locale: 'nl' | 'en'): string {
  if (!PRICES_INCLUDE_VAT) {
    return locale === 'nl' ? 'excl. btw' : 'excl. VAT';
  }
  return locale === 'nl'
    ? `incl. ${VAT_RATE_PERCENT}% btw`
    : `incl. ${VAT_RATE_PERCENT}% VAT`;
}

/**
 * ISO country codes Stripe may collect for each shipping zone.
 * Belgium and the Netherlands have their own rates, so the EU zone
 * is the rest of the Union. Customers cannot pick a cheaper zone and
 * then enter an address outside it — Checkout only allows these countries.
 */
export const EU_MEMBER_CODES = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
] as const;

export function countriesForShippingZone(zone: ShippingZone): string[] {
  if (zone === 'BE') return ['BE'];
  if (zone === 'NL') return ['NL'];
  return EU_MEMBER_CODES.filter((code) => code !== 'BE' && code !== 'NL');
}

export function shippingOptionName(zone: ShippingZone, locale: 'nl' | 'en'): string {
  const place = SHIPPING_ZONE_LABEL[zone][locale];
  return locale === 'nl' ? `Verzending ${place}` : `Shipping to ${place}`;
}

export { SHIPPING_RATE_CENTS, SHIPPING_ZONE_LABEL };
export type { ShippingZone };
