/**
 * Hostname parsing and tenant subdomain routing (WEB-085 step 11).
 *
 * Pure helpers used by `proxy.ts` so `<slug>.bookfront.ca` rewrites to `/s/<slug>`
 * for known tenant slugs only, while reserved subdomains, apex `bookfront.ca`, and
 * other hosts stay untouched and unknown subdomains get the normal 404.
 */

export const DEFAULT_ROOT_DOMAIN = "bookfront.ca";

/** Subdomains that belong to Bookfront itself and are never routed as tenant slugs. */
export const RESERVED_SUBDOMAINS: ReadonlySet<string> = new Set(["www", "test", "bookfront-test"]);

const TENANT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Runtime read of NEXT_PUBLIC_ROOT_DOMAIN (falls back to bookfront.ca). */
export function rootDomainFromEnv(): string {
  const bag = process.env;
  const raw = bag["NEXT_PUBLIC_ROOT_DOMAIN"];
  const normalized = normalizeHost(typeof raw === "string" ? raw : "");
  return normalized || DEFAULT_ROOT_DOMAIN;
}

/**
 * Extracts a clean lowercase hostname without scheme, port, trailing dot, or proxy list tail.
 * Returns "" when empty or unparseable.
 */
export function normalizeHost(raw: string | null | undefined): string {
  if (!raw) return "";
  const first = raw.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) return "";
  try {
    const withScheme = first.includes("://") ? first : `http://${first}`;
    const host = new URL(withScheme).hostname.replace(/\.+$/, "");
    return host;
  } catch {
    return "";
  }
}

/** First host from X-Forwarded-Host or Host, normalized. */
export function requestHost(forwardedHost: string | null | undefined, host: string | null | undefined): string {
  return normalizeHost(forwardedHost || host);
}

/**
 * Returns the single-label tenant slug from `<slug>.<rootDomain>`, or null for:
 * - apex `<rootDomain>` (e.g. `bookfront.ca`)
 * - reserved subdomains (`www`, `test`, `bookfront-test`)
 * - multi-level subdomains (`a.b.bookfront.ca`)
 * - unrelated hosts (`bookfront-test.truagenticai.com`, `localhost:3000`, `evil-bookfront.ca`)
 * - invalid slug characters
 */
export function extractTenantSubdomain(
  host: string | null | undefined,
  rootDomain: string = DEFAULT_ROOT_DOMAIN,
): string | null {
  const cleanHost = normalizeHost(host);
  const cleanRoot = normalizeHost(rootDomain);
  if (!cleanHost || !cleanRoot) return null;
  if (cleanHost === cleanRoot) return null;
  const suffix = `.${cleanRoot}`;
  if (!cleanHost.endsWith(suffix)) return null;
  const sub = cleanHost.slice(0, -suffix.length);
  if (!sub || sub.includes(".")) return null;
  if (RESERVED_SUBDOMAINS.has(sub)) return null;
  if (!TENANT_SLUG_RE.test(sub)) return null;
  return sub;
}

export type HostRoute =
  | { kind: "pass" }
  | { kind: "rewrite"; slug: string; pathname: string }
  | { kind: "not_found"; slug: string };

export interface ResolveHostInput {
  host: string | null | undefined;
  pathname: string;
  knownSlugs: ReadonlySet<string> | readonly string[];
  rootDomain?: string;
}

/**
 * Decides how `proxy.ts` routes an incoming request:
 * - Apex / reserved / non-tenant hosts -> `pass` (untouched).
 * - `<known-slug>.bookfront.ca/` -> `rewrite` to `/s/<slug>`.
 * - `<known-slug>.bookfront.ca/<other>` (e.g. `/clients/...`, `/robots.txt`, `/s/<slug>`, `/api/...`) -> `pass`.
 * - `<unknown-slug>.bookfront.ca/*` -> `not_found` (normal 404, never Bookfront's homepage).
 */
export function resolveHostRoute(input: ResolveHostInput): HostRoute {
  const slug = extractTenantSubdomain(input.host, input.rootDomain ?? DEFAULT_ROOT_DOMAIN);
  if (!slug) return { kind: "pass" };

  const known = input.knownSlugs instanceof Set ? input.knownSlugs : new Set(input.knownSlugs);
  if (!known.has(slug)) return { kind: "not_found", slug };

  if (input.pathname === "/" || input.pathname === "") {
    return { kind: "rewrite", slug, pathname: `/s/${slug}` };
  }
  return { kind: "pass" };
}
