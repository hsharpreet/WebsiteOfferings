/**
 * Which websites may show a shop's `/book/<slug>` page in a frame (WEB-089 step 3).
 * Sent as `Content-Security-Policy: frame-ancestors`. No imports: next.config.ts reads this file.
 *
 * A shop that is not listed (or has an empty list) may be framed by any https site for now.
 * TODO (step 6, per-shop settings in /admin): read this list from the shop's settings instead of this constant.
 */
export const EMBED_ALLOWED_ORIGINS: Record<string, readonly string[]> = {
  // "royal-fades": ["https://www.royalfades.ca", "https://royalfades.ca"],
};

const SLUG = /^[a-z0-9-]+$/;

/** The header value for one shop. An empty or missing list means `*`. */
export function frameAncestorsValue(origins: readonly string[] | undefined): string {
  const clean = (origins ?? []).filter((o) => /^https?:\/\/[^\s;,']+$/i.test(o));
  return `frame-ancestors ${clean.length > 0 ? clean.join(" ") : "*"}`;
}

type HeaderRule = { source: string; headers: { key: string; value: string }[] };

/**
 * Header rules for `/book/*`. Shops with their own list get an exact rule; every other path under
 * `/book/` gets the default. The rules never overlap, so no two rules set the same header on one page.
 */
export function embedHeaderRules(
  baseHeaders: { key: string; value: string }[],
  map: Record<string, readonly string[]> = EMBED_ALLOWED_ORIGINS,
): HeaderRule[] {
  const listed = Object.keys(map).filter((slug) => SLUG.test(slug) && map[slug].length > 0);
  const rules: HeaderRule[] = listed.map((slug) => ({
    source: `/book/${slug}`,
    headers: [...baseHeaders, { key: "Content-Security-Policy", value: frameAncestorsValue(map[slug]) }],
  }));
  const skip = listed.length > 0 ? `(?!(?:${listed.join("|")})(?:/|$))` : "";
  rules.push({
    source: `/book/${skip ? `:rest(${skip}.*)` : ":path*"}`,
    headers: [...baseHeaders, { key: "Content-Security-Policy", value: frameAncestorsValue(undefined) }],
  });
  return rules;
}
