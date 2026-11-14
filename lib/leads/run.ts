/**
 * Finds new businesses to call: searches Google Places (New) for one city, skips the ones we
 * already have, downloads each website's home page and files a report (lib/leads/analyse.ts).
 * Server only. Uses GOOGLE_PLACES_API_KEY and the `call_list` table (migration 0004; the older `leads` table from 0002 is unused).
 * Cost: each search request returns up to 20 businesses; a run makes at most MAX_SEARCHES.
 */
import { dbInsertIgnore, dbSelect } from "@/lib/db";
import { analyseSite, leadScore, openingLine, type SiteFetch } from "@/lib/leads/analyse";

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
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BookfrontSiteCheck/1.0; +https://bookfront.ca/support)", Accept: "text/html,*/*" },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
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
    const site = await fetchSite(place.websiteUri ?? "");
    const phone = place.nationalPhoneNumber ?? "";
    const report = analyseSite(site, { phone }, now);
    const rating = typeof place.rating === "number" ? place.rating : null;
    const reviews = typeof place.userRatingCount === "number" ? place.userRatingCount : null;
    const name = place.displayName?.text ?? "";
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
      site_verdict: report.verdict,
      site_summary: report.summary,
      site_platform: report.platform,
      site_year: report.estimatedYear,
      site_report: report,
      pointers: report.pointers,
      opening_line: openingLine(name, report, rating, reviews),
      score: leadScore(report, rating, reviews),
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
