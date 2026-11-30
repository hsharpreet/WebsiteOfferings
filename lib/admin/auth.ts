/**
 * Separate authentication for Bookfront's private /admin portal (Run 81, WEB-081).
 * Uses its own password (ADMIN_PASSWORD, >= 12 chars) and its own HMAC cookie (bf_admin)
 * with a distinct domain-separation label so bf_leads and bf_admin can never cross-open.
 * Never falls back to LEADS_PASSWORD; when ADMIN_PASSWORD is unset or too short, admin is OFF.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "bf_admin";
export const ADMIN_PASSWORD_MIN_LEN = 12;
/** 8-hour session lifetime for /admin. */
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 8;
const ADMIN_HMAC_LABEL = "bookfront-admin-v1";

function expected(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < ADMIN_PASSWORD_MIN_LEN) return null;
  return createHmac("sha256", password).update(ADMIN_HMAC_LABEL).digest("hex");
}

export function adminEnabled(): boolean {
  return expected() !== null;
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The cookie value for a correct ADMIN_PASSWORD, or null. Never logs or prints the password. */
export function adminCookieForPassword(given: string): string | null {
  const password = process.env.ADMIN_PASSWORD;
  const value = expected();
  if (!password || !value) return null;
  return same(given, password) ? value : null;
}

export function isAdminCookieValid(cookie: string | undefined): boolean {
  const value = expected();
  return Boolean(value && cookie && same(cookie, value));
}

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/",
  maxAge: ADMIN_COOKIE_MAX_AGE,
};

export const ADMIN_RESPONSE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
} as const;
