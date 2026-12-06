/**
 * Canonical public origin for Stripe return URLs, emails, and metadata.
 * Prefer SITE_URL. NEXT_PUBLIC_SITE_URL remains as a fallback for older setups.
 * When neither is set, the live Vercel project is used — not a stale alias.
 */
const LIVE_SITE_URL = 'https://wapenschild-platform.vercel.app';

export function getSiteUrl(): string {
  const raw =
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    LIVE_SITE_URL;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return LIVE_SITE_URL;
  }
}
