/**
 * Finds new businesses to call: searches Google Places (New) for one city, skips the ones we
 * already have, downloads each website's home page and files a report (lib/leads/analyse.ts).
 * Server only. Uses GOOGLE_PLACES_API_KEY and the `call_list` table (migration 0004; the older `leads` table from 0002 is unused).
 * Cost: each search request returns up to 20 businesses; a run makes at most MAX_SEARCHES.
 */
import net from "node:net";
import { dbInsertIgnore, dbSelect, dbUpdate } from "@/lib/db";
import { analyseSite, leadScore, openingLine, type SiteFetch } from "@/lib/leads/analyse";
import { judgeSite } from "@/lib/leads/judge";
import { callScript, leadScores, recommendOffer } from "@/lib/leads/offer";

// Node gives each address of a website only a quarter of a second before trying the next one. From
// this server that made working websites look dead ("could not be opened"). Two seconds fixes it.
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

/** Bumped when the report gains fields, so older rows can be found and checked again. */
export const REPORT_VERSION = 5;

interface Listing {
  name: string;
  category: string;
  phone: string;
  website: string;
  rating: number | null;
  reviews: number | null;
}

/**
 * Everything we work out about one business: the automatic website check, Claude's read of the
 * page (when it can be fetched), what to offer and the call script. Used for new businesses and
 * when an older row is checked again.
 */
export async function assess(listing: Listing, now: Date = new Date()) {
  const site = await fetchSite(listing.website);
  const report = analyseSite(site, { phone: listing.phone }, now);
  const readable = !report.unchecked && (report.verdict === "outdated" || report.verdict === "basic" || report.verdict === "modern");
  const ai = readable ? await judgeSite(listing, report, site.html ?? "") : null;
  const fallback = recommendOffer(report, listing.reviews);
  // Claude has read the page, so its choice wins, except that it may never offer a new website to a site our own check calls modern.
  // An old website, or one with no way to book, always gets the website offer as well, whatever the AI thought of the wording.
  const needsSite = report.verdict === "outdated" || (report.verdict === "basic" && !report.onlineBooking);
  const advice =
    !ai || (report.verdict === "modern" && ai.offer !== "ai_receptionist") ? fallback
    : needsSite && ai.offer === "ai_receptionist" ? fallback
    : { offer: ai.offer, why: ai.offerWhy };
  const opening = openingLine(listing.name, report, listing.rating, listing.reviews);
  return {
    site_verdict: report.verdict,
    site_summary: report.summary,
    site_platform: report.platform,
    site_year: report.estimatedYear,
    site_report: {
      ...report,
      v: REPORT_VERSION,
      checkedAt: now.toISOString(),
      offer: advice.offer,
      offerWhy: advice.why,
      scores: leadScores(report, listing.category, listing.reviews, ai?.quality),
      script: callScript(listing.name, report, advice, opening),
      ai,
    },
    pointers: [...(ai?.talkingPoints ?? []), ...report.pointers].slice(0, 9),
    opening_line: opening,
    score: leadScore(report, listing.rating, listing.reviews),
  };
}

export const LEAD_TYPES: Record<string, string[]> = {
  barbershop: ["barber shop", "barbershop"],
  salon: ["hair salon", "beauty salon"],
  nails: ["nail salon"],
  spa: ["day spa", "massage therapist", "lash and brow studio"],
  dental: ["dental clinic"],
  auto: ["auto detailing", "auto repair shop"],
  wellness: ["physiotherapy clinic", "chiropractor"],
  tattoo: ["tattoo shop"],
  pets: ["dog groomer"],
  home: ["cleaning service", "landscaping company"],
};

/** Parts of town added to a search so one city keeps giving new businesses. */
const AREAS = ["", "NE", "NW", "SE", "SW", "downtown", "north", "south"];

const MAX_SEARCHES = 8;
const FIELD_MASK = [
  "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber", "places.websiteUri",
  "places.rating", "places.userRatingCount", "places.googleMapsUri", "places.businessStatus", "nextPageToken",
].join(",");

interface Place {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  businessStatus?: string;
}

async function searchPlaces(textQuery: string, pageToken?: string): Promise<{ places: Place[]; next?: string }> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "",
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({ textQuery, pageSize: 20, regionCode: "CA", languageCode: "en", ...(pageToken ? { pageToken } : {}) }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`places ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { places?: Place[]; nextPageToken?: string };
  return { places: json.places ?? [], next: json.nextPageToken };
}

/** Refuses addresses that point back into our own network. */
function safeUrl(raw: string): string {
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

export async function fetchSite(rawUrl: string): Promise<SiteFetch> {
  if (!rawUrl) return { url: "", status: 0 };
  const url = safeUrl(rawUrl);
  if (!url) return { url: rawUrl, status: 0, error: "error" };
  const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
  const get = (userAgent: string) =>
    fetch(url, {
      headers: { "User-Agent": userAgent, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en-CA,en;q=0.9" },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
  try {
    // One more try after a failed connection: a single slow answer should not decide what we tell a caller.
    let res = await get("Mozilla/5.0 (compatible; BookfrontSiteCheck/1.0; +https://bookfront.ca/support)").catch(() => get(BROWSER));
    // Many small-business hosts refuse any visitor that is not a browser. Ask once more the way a browser does.
    if ([401, 403, 406, 429, 503].includes(res.status)) {
      res = await get(BROWSER);
    }
    const html = (await res.text()).slice(0, 400_000);
    return { url: rawUrl, finalUrl: res.url, status: res.status, html, lastModified: res.headers.get("last-modified") ?? undefined };
  } catch (err) {
    const cause = String((err as { cause?: { code?: string } }).cause?.code ?? (err as Error).name ?? "");
    const error = /Timeout|Abort/i.test(cause) ? "timeout" : /ENOTFOUND|EAI_AGAIN/.test(cause) ? "dns" : /CERT|SSL|TLS/i.test(cause) ? "ssl" : /ECONNREFUSED/.test(cause) ? "refused" : "error";
    return { url: rawUrl, status: 0, error };
  }
}

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

export interface RunInput {
  city: string;
  /** A key of LEAD_TYPES, or "all" to rotate through every type. */
  type: string;
  /** How many new businesses to add (1 to 50). */
  count: number;
}

export interface RunResult {
  added: number;
  searched: number;
  queries: string[];
}

/** The searches for a run, rotated by the day so each day starts somewhere new. */
export function planQueries(city: string, type: string, dayNumber: number): string[] {
  const types = type === "all" || !LEAD_TYPES[type] ? Object.values(LEAD_TYPES).flat() : LEAD_TYPES[type];
  const all: string[] = [];
  for (const area of AREAS) for (const t of types) all.push(`${t} in ${area ? `${area} ` : ""}${city}`);
  const start = ((dayNumber % all.length) + all.length) % all.length;
  return [...all.slice(start), ...all.slice(0, start)];
}

export async function findLeads(input: RunInput, now: Date = new Date()): Promise<RunResult> {
  if (!process.env.GOOGLE_PLACES_API_KEY) throw new Error("GOOGLE_PLACES_API_KEY is not set");
  const count = Math.max(1, Math.min(50, Math.round(input.count)));
  const city = input.city.trim().slice(0, 60);
  const queries = planQueries(city, input.type, Math.floor(now.getTime() / 86_400_000));
  const batch = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton" }).format(now);

  /** At most this many from one search, so one day's list covers several kinds of business. */
  const perQuery = Math.max(4, Math.ceil(count / 5));
  const fresh: { place: Place; category: string }[] = [];
  const seen = new Set<string>();
  const used: string[] = [];
  let searched = 0;

  for (const query of queries) {
    if (fresh.length >= count || searched >= MAX_SEARCHES) break;
    let token: string | undefined;
    do {
      const page = await searchPlaces(query, token);
      searched++;
      used.push(query);
      token = page.next;
      const candidates = page.places.filter((p) => p.id && !seen.has(p.id) && p.nationalPhoneNumber && (p.businessStatus ?? "OPERATIONAL") === "OPERATIONAL");
      candidates.forEach((p) => seen.add(p.id));
      if (candidates.length) {
        const known = await dbSelect<{ place_id: string }>("call_list", `select=place_id&place_id=in.(${candidates.map((p) => `"${p.id.replace(/[^A-Za-z0-9_-]/g, "")}"`).join(",")})`);
        const have = new Set(known.map((k) => k.place_id));
        let taken = 0;
        for (const p of candidates) {
          if (have.has(p.id) || fresh.length >= count || taken >= perQuery) continue;
          fresh.push({ place: p, category: query.split(" in ")[0] });
          taken++;
        }
      }
      // One page per search: the next search is a different kind of business, so a day's list is mixed.
      token = undefined;
    } while (token && fresh.length < count && searched < MAX_SEARCHES);
  }

  const rows = await pool(fresh, 6, async ({ place, category }) => {
    const phone = place.nationalPhoneNumber ?? "";
    const rating = typeof place.rating === "number" ? place.rating : null;
    const reviews = typeof place.userRatingCount === "number" ? place.userRatingCount : null;
    const name = place.displayName?.text ?? "";
    const assessed = await assess({ name, category, phone, website: place.websiteUri ?? "", rating, reviews }, now);
    return {
      place_id: place.id,
      name,
      category,
      phone,
      address: place.formattedAddress ?? "",
      city,
      website: place.websiteUri ?? "",
      maps_url: place.googleMapsUri ?? "",
      rating,
      review_count: reviews,
      ...assessed,
      batch_date: batch,
    };
  });

  let added = 0;
  for (const row of rows) {
    try {
      await dbInsertIgnore("call_list", row, "place_id");
      added++;
    } catch (err) {
      console.error("[leads] not saved", row.name, err);
    }
  }
  return { added, searched, queries: [...new Set(used)] };
}

/**
 * Checks again the businesses whose report is from an older version of this tool (no offer, no
 * script), up to `limit` at a time. Leaves status, notes and follow-up dates alone.
 */
export async function refreshLeads(limit: number, now: Date = new Date()): Promise<{ refreshed: number; left: number }> {
  const stale = `or=(site_report->>v.is.null,site_report->>v.lt.${REPORT_VERSION})&status=neq.do_not_call`;
  const rows = await dbSelect<{ id: string; name: string; category: string; phone: string; website: string; rating: number | null; review_count: number | null }>(
    "call_list",
    `select=id,name,category,phone,website,rating,review_count&${stale}&order=score.desc&limit=${Math.max(1, Math.min(60, Math.round(limit)))}`,
  );
  let refreshed = 0;
  await pool(rows, 6, async (row) => {
    try {
      const assessed = await assess({ name: row.name, category: row.category, phone: row.phone, website: row.website, rating: row.rating, reviews: row.review_count }, now);
      await dbUpdate("call_list", `id=eq.${row.id}`, { ...assessed, updated_at: now.toISOString() });
      refreshed++;
    } catch (err) {
      console.error("[leads] not refreshed", row.name, err);
    }
  });
  const left = await dbSelect<{ id: string }>("call_list", `select=id&${stale}&limit=500`);
  return { refreshed, left: left.length };
}
