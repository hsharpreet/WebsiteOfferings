/**
 * The /leads page is for Bookfront's own callers. One shared password (LEADS_PASSWORD) is typed
 * once; the browser then holds a cookie that is a keyed hash of it, never the password itself.
 * Without LEADS_PASSWORD set, the page and its routes are off.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const LEADS_COOKIE = "bf_leads";

function expected(): string | null {
  const password = process.env.LEADS_PASSWORD;
  if (!password || password.length < 8) return null;
  return createHmac("sha256", password).update("bookfront-leads-v1").digest("hex");
}

export function leadsEnabled(): boolean {
  return expected() !== null;
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The cookie value for a correct password, or null. */
export function cookieForPassword(given: string): string | null {
  const password = process.env.LEADS_PASSWORD;
  const value = expected();
  if (!password || !value) return null;
  return same(given, password) ? value : null;
}

export function isLeadsCookieValid(cookie: string | undefined): boolean {
  const value = expected();
  return Boolean(value && cookie && same(cookie, value));
}
