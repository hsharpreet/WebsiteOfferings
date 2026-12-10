const MAX_LENGTH = 300;

/**
 * The shop's Google review link: trimmed, https only. Returns "" when empty or invalid,
 * which means no after-visit review text. Too-long links are rejected, never cut short.
 */
export function cleanGoogleReviewUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const s = raw.trim();
  if (s.length > MAX_LENGTH || !/^https:\/\/\S+$/i.test(s)) return "";
  try {
    const { hostname, username, password } = new URL(s);
    return hostname.includes(".") && !username && !password ? s : "";
  } catch {
    return "";
  }
}
