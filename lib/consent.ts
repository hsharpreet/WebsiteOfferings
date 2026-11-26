/**
 * Cookie-consent state, stored per visitor in localStorage (not on our servers).
 * Essential cookies always run. Analytics and marketing are separate opt-ins.
 * Pure helpers here so the banner stays thin and the parsing is unit-tested.
 */

export const CONSENT_KEY = "bookfront_consent";

/**
 * Bump when the categories change — an old stored choice no longer parses, so we re-ask.
 * Version 2 (WEB-078) adds marketing. A version-1 "Accept analytics" choice is not consent for ads.
 */
export const CONSENT_VERSION = 2;

export interface ConsentState {
  version: number;
  /** Did the visitor allow optional analytics cookies? Essential cookies are always on. */
  analytics: boolean;
  /** Did the visitor allow marketing cookies (Meta Pixel)? Separate from analytics. */
  marketing: boolean;
  /** ISO-8601 timestamp of when the choice was made. */
  decidedAt: string;
}

/** Parse a stored value; returns null for missing, malformed, or outdated-version data (→ re-ask). */
export function parseConsent(raw: string | null): ConsentState | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const v = value as Record<string, unknown>;
    if (v.version !== CONSENT_VERSION) return null;
    if (typeof v.analytics !== "boolean") return null;
    if (typeof v.marketing !== "boolean") return null;
    if (typeof v.decidedAt !== "string") return null;
    return { version: CONSENT_VERSION, analytics: v.analytics, marketing: v.marketing, decidedAt: v.decidedAt };
  } catch {
    return null;
  }
}

/** Build a fresh consent record for the current version. */
export function makeConsent(analytics: boolean, marketing: boolean, now: Date = new Date()): ConsentState {
  return { version: CONSENT_VERSION, analytics, marketing, decidedAt: now.toISOString() };
}
