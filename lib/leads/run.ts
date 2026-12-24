/**
 * Finds new businesses to call: searches Google Places (New) for one city, skips the ones we
 * already have, downloads each website's home page and files a report (lib/leads/analyse.ts).
 * Server only. Uses GOOGLE_PLACES_API_KEY and the `call_list` table (migration 0004; the older `leads` table from 0002 is unused).
 * Cost: each search request returns up to 20 businesses; a run makes at most MAX_SEARCHES.
 */
import net from "node:net";
import { dbInsertIgnore, dbSelect, dbUpdate } from "@/lib/db";
import { analyseSite, leadScore, openingLine } from "@/lib/leads/analyse";
import { fetchSite } from "@/lib/leads/fetch-site";
import { LEAD_COLUMNS, type Lead } from "@/lib/leads/types";
import { judgeSite } from "@/lib/leads/judge";
import { callScript, leadScores, recommendOffer } from "@/lib/leads/offer";
import { FIT_MIN, isKnownBrand, leadFit, placesDrop, type FitPlaceInput } from "@/lib/leads/fit";
import { AI_KEEP_MIN, TRACK_ORDER, aiLikelihood, leadTrack } from "@/lib/leads/ai-likelihood";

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

/**
 * AI-first track (WEB-168): phone-driven businesses that fit the Custom AI Receptionist, which
 * includes online booking. Owner's picks (clinics) first, then the research's trades.
 */
export const AI_FIRST_TYPES: Record<string, string[]> = {
  dental: ["dental clinic"],
  chiro: ["chiropractor"],
  physio: ["physiotherapy clinic"],
  medspa: ["medical spa"],
  massage: ["massage therapist"],
  hvac: ["furnace repair", "hvac company"],
  plumbing: ["plumber"],
  electrical: ["electrician"],
  garagedoor: ["garage door repair"],
  auto: ["auto repair shop"],
  appliance: ["appliance repair"],
};

/** Booking-first track: shops that mostly need a website and online booking. Worked after AI-first. */
export const BOOKING_FIRST_TYPES: Record<string, string[]> = {
  barbershop: ["barber shop", "barbershop"],
  salon: ["hair salon", "beauty salon"],
  lashbrow: ["lash and brow studio"],
  nails: ["nail salon"],
  pets: ["dog groomer"],
  detailing: ["auto detailing"],
};

export const LEAD_TYPES: Record<string, string[]> = { ...AI_FIRST_TYPES, ...BOOKING_FIRST_TYPES };

/** About this share of a day's searches go to AI-first types (7 of every 10). */
const AI_FIRST_SHARE_OF_10 = 7;

/** Parts of town added to a search so one city keeps giving new businesses. */
const AREAS = ["", "NE", "NW", "SE", "SW", "downtown", "north", "south"];

const MAX_SEARCHES = 8;
const FIELD_MASK = [
  "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber", "places.websiteUri",
  "places.rating", "places.userRatingCount", "places.googleMapsUri", "places.businessStatus", "places.pureServiceAreaBusiness",
  "places.regularOpeningHours", "places.photos", "places.primaryType", "places.reviews", "nextPageToken",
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
  pureServiceAreaBusiness?: boolean;
  regularOpeningHours?: { periods?: FitPlaceInput["openingPeriods"] };
  photos?: { name?: string }[];
  primaryType?: string;
  reviews?: { publishTime?: string; text?: { text?: string } }[];
}

/** The Places facts the fit model reads, taken from one search result. */
function toFitPlace(p: Place, category: string): FitPlaceInput {
  return {
    name: p.displayName?.text ?? "",
    category,
    address: p.formattedAddress ?? "",
    pureServiceAreaBusiness: p.pureServiceAreaBusiness,
    businessStatus: p.businessStatus,
    openingPeriods: p.regularOpeningHours?.periods ?? null,
    rating: typeof p.rating === "number" ? p.rating : null,
    reviewCount: typeof p.userRatingCount === "number" ? p.userRatingCount : null,
    photoCount: p.photos?.length ?? 0,
    primaryType: p.primaryType,
    reviews: p.reviews ?? null,
    knownBrand: isKnownBrand(p.displayName?.text ?? ""),
    aiFirst: leadTrack(category, p.primaryType) === "ai_first",
  };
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

export { fetchSite };

/**
 * Checks one saved business again, whatever its report version. Only the report columns change:
 * status, notes and follow-up dates stay. Returns null when the id is unknown.
 */
export async function recheckLead(id: string, now: Date = new Date()): Promise<Lead | null> {
  const rows = await dbSelect<LeadRow>("call_list", `select=${ROW_COLUMNS}&id=eq.${id}`);
  const row = rows[0];
  if (!row) return null;
  const assessed = await assess(listingOf(row), now);
  const updated = await dbUpdate<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`, { ...assessed, updated_at: now.toISOString() });
  return updated[0] ?? null;
}

/**
 * Checks again the saved businesses whose label may be wrong: the site was called missing, broken or
 * unreadable. Walks the list by id: pass the `last` of the previous batch as `after`.
 * Leaves status, notes and follow-up dates alone. Used by the one-off script (docs/requests, WEB-073).
 */
export async function recheckWrongLabels(limit: number, after = "", now: Date = new Date()): Promise<{ checked: number; changed: number; last: string; done: boolean }> {
  const n = Math.max(1, Math.min(60, Math.round(limit)));
  const safeAfter = /^[0-9a-f-]{36}$/.test(after) ? `&id=gt.${after}` : "";
  const filter = `or=(site_verdict.in.(none,broken,social_only,unchecked),site_report->>unchecked.eq.true)&status=neq.do_not_call${safeAfter}`;
  const rows = await dbSelect<LeadRow & { site_verdict: string }>("call_list", `select=${ROW_COLUMNS},site_verdict&${filter}&order=id.asc&limit=${n}`);
  let changed = 0;
  await pool(rows, 6, async (row) => {
    try {
      const assessed = await assess(listingOf(row), now);
      await dbUpdate("call_list", `id=eq.${row.id}`, { ...assessed, updated_at: now.toISOString() });
      if (assessed.site_verdict !== row.site_verdict) changed++;
    } catch (err) {
      console.error("[leads] not rechecked", row.name, err);
    }
  });
  return { checked: rows.length, changed, last: rows.length ? rows[rows.length - 1].id : after, done: rows.length < n };
}

interface LeadRow { id: string; name: string; category: string; phone: string; website: string; rating: number | null; review_count: number | null }
const ROW_COLUMNS = "id,name,category,phone,website,rating,review_count";
const listingOf = (r: LeadRow): Listing => ({ name: r.name, category: r.category, phone: r.phone, website: r.website, rating: r.rating, reviews: r.review_count });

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
  const build = (types: string[]) => {
    const all: string[] = [];
    for (const area of AREAS) for (const t of types) all.push(`${t} in ${area ? `${area} ` : ""}${city}`);
    const start = ((dayNumber % all.length) + all.length) % all.length;
    return [...all.slice(start), ...all.slice(0, start)];
  };
  if (type !== "all" && LEAD_TYPES[type]) return build(LEAD_TYPES[type]);
  // "all": about 70% AI-first searches, 30% booking-first, interleaved so one day covers both tracks.
  const ai = build(Object.values(AI_FIRST_TYPES).flat());
  const booking = build(Object.values(BOOKING_FIRST_TYPES).flat());
  const out: string[] = [];
  let a = 0, b = 0;
  for (let i = 0; a < ai.length || b < booking.length; i++) {
    const wantAi = i % 10 < AI_FIRST_SHARE_OF_10;
    if ((wantAi && a < ai.length) || b >= booking.length) out.push(ai[a++]);
    else out.push(booking[b++]);
  }
  return out;
}

export async function findLeads(input: RunInput, now: Date = new Date()): Promise<RunResult> {
  if (!process.env.GOOGLE_PLACES_API_KEY) throw new Error("GOOGLE_PLACES_API_KEY is not set");
  const count = Math.max(1, Math.min(50, Math.round(input.count)));
  const city = input.city.trim().slice(0, 60);
  const queries = planQueries(city, input.type, Math.floor(now.getTime() / 86_400_000));
  const batch = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton" }).format(now);

  /** At most this many from one search, so one day's list covers several kinds of business. */
  const perQuery = Math.max(4, Math.ceil(count / 5));
  const fresh: { place: Place; category: string; fit: FitPlaceInput }[] = [];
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
          const category = query.split(" in ")[0];
          const fit = toFitPlace(p, category);
          // Drop home-based, tiny, low-rated or chain businesses before any website fetch or Claude call.
          if (placesDrop(fit)) continue;
          fresh.push({ place: p, category, fit });
          taken++;
        }
      }
      // One page per search: the next search is a different kind of business, so a day's list is mixed.
      token = undefined;
    } while (token && fresh.length < count && searched < MAX_SEARCHES);
  }

  const rows = await pool(fresh, 6, async ({ place, category, fit }) => {
    const phone = place.nationalPhoneNumber ?? "";
    const rating = typeof place.rating === "number" ? place.rating : null;
    const reviews = typeof place.userRatingCount === "number" ? place.userRatingCount : null;
    const name = place.displayName?.text ?? "";
    const assessed = await assess({ name, category, phone, website: place.websiteUri ?? "", rating, reviews }, now);
    const report = assessed.site_report;
    // The full fit adds the website facts: no website of its own is a drop unless the shop is big,
    // and a multi-staff page is a strong size signal.
    const fitResult = leadFit(fit, {
      verdict: assessed.site_verdict,
      staffNamed: report.staffNamed === true,
    }, now);
    // Leads v2 (WEB-168): which track, and how likely they are to buy the AI receptionist.
    const track = leadTrack(category, place.primaryType);
    const ai = aiLikelihood(fit, { onlineBooking: report.onlineBooking === true, staffNamed: report.staffNamed === true });
    // AI-first: keep on the AI score (a trade with few reviews or no site still scores). Booking-first:
    // keep on the old fit floor, and skip shops that already show an online booking link.
    const keep = fitResult.fit > 0 && (track === "ai_first" ? ai.value >= AI_KEEP_MIN : fitResult.fit >= FIT_MIN && report.onlineBooking !== true);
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
      site_report: { ...report, fit: { value: fitResult.fit, reasons: fitResult.reasons }, track, aiLikelihood: { value: ai.value, reasons: ai.reasons } },
      batch_date: batch,
      __fit: fitResult.fit,
      __rank: track === "ai_first" ? ai.value : fitResult.fit,
      __track: TRACK_ORDER[track],
      __keep: keep,
    };
  });

  // AI-first first, then best score within each track.
  const kept = rows
    .filter((r) => r.__keep)
    .sort((a, b) => a.__track - b.__track || b.__rank - a.__rank)
    .slice(0, count);

  let added = 0;
  for (const entry of kept) {
    const row = { ...entry } as Record<string, unknown>;
    // Fit, track and AI likelihood are stored inside site_report (no new columns, no migration).
    delete row.__fit; delete row.__rank; delete row.__track; delete row.__keep;
    try {
      await dbInsertIgnore("call_list", row, "place_id");
      added++;
    } catch (err) {
      console.error("[leads] not saved", entry.name, err);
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
