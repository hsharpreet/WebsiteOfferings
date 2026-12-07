/**
 * Bearer-token auth for the HQ dashboard's Bookfront settings API (r111, WEB-136).
 * The HQ dashboard (hq.truagenticai.com) calls /api/hq/settings with
 * `Authorization: Bearer <HQ_SETTINGS_SECRET>`. When HQ_SETTINGS_SECRET is missing or empty,
 * the endpoint is off and returns 404. The secret is compared in constant time and is never
 * logged, returned, or written to a response.
 */
import { timingSafeEqual } from "node:crypto";

const BEARER = "Bearer ";

export function hqSettingsEnabled(): boolean {
  return Boolean(process.env.HQ_SETTINGS_SECRET);
}

export function isHqSecretValid(authorization: string | null | undefined): boolean {
  const secret = process.env.HQ_SETTINGS_SECRET;
  if (!secret) return false;
  const given = Buffer.from(authorization ?? "");
  const wanted = Buffer.from(`${BEARER}${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/** Actor stored in app_settings.updated_by when the HQ dashboard flips a switch. */
export const HQ_ACTOR = "HQ dashboard";

export const HQ_RESPONSE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
} as const;
