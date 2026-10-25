/**
 * Minimal, non-sensitive handoff from the paid intake to the post-payment onboarding form.
 * The intake clears its own draft (which holds name/email/phone) on submit, so only the
 * business type — needed to pre-fill starter services — is carried over, nothing personal.
 */

export const ONBOARDING_SEED_KEY = "bookfront_onboarding_seed";

export interface OnboardingSeed {
  businessType: string;
}

/** Parse a stored seed; returns the business type, or "other" when missing or invalid. */
export function parseBusinessTypeSeed(raw: string | null): string {
  if (!raw) return "other";
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return "other";
    const businessType = (value as Record<string, unknown>).businessType;
    return typeof businessType === "string" && businessType.trim() !== "" ? businessType : "other";
  } catch {
    return "other";
  }
}
