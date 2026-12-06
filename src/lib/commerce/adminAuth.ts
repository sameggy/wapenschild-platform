import { createHash, createHmac, timingSafeEqual } from 'crypto';

export const ADMIN_COOKIE = 'armorial_admin';
const SESSION_DAYS = 14;

export function adminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? '').trim();
}

export function adminConfigured(): boolean {
  return adminPassword().length > 0;
}

/** SHA-256 both sides so the comparison stays constant-time for any length. */
export function passwordsMatch(input: string, expected: string): boolean {
  const a = createHash('sha256').update(input).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export function createAdminSessionToken(password: string, now = Date.now()): string {
  const exp = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `v1.${exp}`;
  const sig = createHmac('sha256', password).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null,
  password: string,
  now = Date.now()
): boolean {
  if (!token || !password) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [version, expRaw, sig] = parts;
  if (version !== 'v1' || !expRaw || !sig) return false;
  const payload = `${version}.${expRaw}`;
  const expected = createHmac('sha256', password).update(payload).digest('base64url');
  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(actualBuf, expectedBuf)) return false;
  const exp = Number(expRaw);
  return Number.isFinite(exp) && exp > now;
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}
