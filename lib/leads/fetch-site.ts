/**
 * Downloads a business's home page for the /leads check. The aim is to look like a person's browser:
 * a normal browser User-Agent, GET, redirects followed, https and www tried, about 10 s each, one retry.
 * Anything we cannot settle comes back as "could not check", never as "broken" (see analyse.ts).
 * Server only. `fetchImpl` and `retryDelayMs` are injectable so the tests need no network.
 */
import type { SiteFetch } from "@/lib/leads/analyse";

const BROWSER =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const TIMEOUT_MS = 10_000;
/** Statuses that usually mean "a robot is not welcome" or "try again", not "the site is down". */
const RETRY_STATUSES = new Set([401, 403, 406, 408, 425, 429, 500, 502, 503, 504]);

/** Refuses addresses that point back into our own network. */
export function safeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    const h = u.hostname;
    if (h === "localhost" || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(h) || h.endsWith(".internal") || h.includes(":")) return "";
    return u.href;
  } catch {
    return "";
  }
}

/** The address as listed, then the other ways a person might type it: https, www, and plain http as a last resort. */
export function candidateUrls(url: string): string[] {
  const u = new URL(url);
  const out = [u.href];
  const add = (protocol: string, host: string) => {
    const c = new URL(u.href);
    c.protocol = protocol;
    c.hostname = host;
    if (!out.includes(c.href)) out.push(c.href);
  };
  const bare = u.hostname.replace(/^www\./, "");
  const alt = u.hostname.startsWith("www.") ? bare : `www.${u.hostname}`;
  if (u.protocol === "http:") add("https:", u.hostname);
  add("https:", alt);
  add("https:", u.hostname);
  if (u.protocol === "https:") add("http:", u.hostname);
  return out.filter((c) => safeUrl(c));
}

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

function classify(err: unknown): string {
  const code = String((err as { cause?: { code?: string } }).cause?.code ?? "");
  const name = String((err as Error).name ?? "");
  if (/Timeout|Abort/i.test(name) || /TIMEOUT/i.test(code)) return "timeout";
  if (/ENOTFOUND|EAI_AGAIN/.test(code)) return "dns";
  // Only an expired certificate is a clear failure. Other certificate or TLS trouble may be our side, so it is "could not check".
  if (/CERT_HAS_EXPIRED/.test(code)) return "ssl";
  if (/ECONNREFUSED/.test(code)) return "refused";
  return "error";
}

const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

async function attempt(url: string, fetchImpl: FetchLike): Promise<SiteFetch> {
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      headers: { "User-Agent": BROWSER, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en-CA,en;q=0.9" },
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const html = (await res.text()).slice(0, 400_000);
    return { url, finalUrl: res.url || url, status: res.status, html, lastModified: res.headers.get("last-modified") ?? undefined };
  } catch (err) {
    return { url, status: 0, error: classify(err) };
  }
}

const good = (r: SiteFetch) => r.status >= 200 && r.status < 400;
const worth = (r: SiteFetch) => (good(r) ? 3 : r.status >= 400 ? 2 : 1);

export async function fetchSite(rawUrl: string, fetchImpl: FetchLike = fetch, retryDelayMs = 1500): Promise<SiteFetch> {
  if (!rawUrl) return { url: "", status: 0 };
  const url = safeUrl(rawUrl);
  if (!url) return { url: rawUrl, status: 0, error: "error" };

  const results: SiteFetch[] = [];
  const urls = candidateUrls(url);
  for (let i = 0; i < urls.length; i++) {
    let r = await attempt(urls[i], fetchImpl);
    // One retry for a flaky answer, only on the address as listed: the rest are already second chances.
    if (i === 0 && !good(r) && (r.status === 0 ? r.error !== "dns" : RETRY_STATUSES.has(r.status))) {
      await sleep(retryDelayMs);
      const again = await attempt(urls[i], fetchImpl);
      if (worth(again) >= worth(r)) r = again;
    }
    results.push({ ...r, url: rawUrl });
    if (good(r)) return { ...r, url: rawUrl };
  }
  // Nothing opened. Report the most informative failure; an error page beats a refused connection.
  // A certificate problem or timeout on one variant must not hide a clean "does not exist" on all of them.
  const best = results.reduce((a, b) => (worth(b) > worth(a) ? b : a));
  if (best.status === 0 && results.some((r) => r.error && r.error !== "dns") ) {
    return results.find((r) => r.error && r.error !== "dns") ?? best;
  }
  return best;
}
