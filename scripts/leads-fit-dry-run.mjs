#!/usr/bin/env node
/**
 * leads-fit-dry-run — prints the top Calgary businesses by the new fit score (WEB-137 / r112).
 *
 * No Claude scoring and no saving: it searches Google Places (New), drops the home-based / tiny /
 * chain results with `placesDrop`, fetches each website, runs the automatic site check, then ranks
 * what is left with `leadFit` and prints the top N with reasons.
 *
 *   node scripts/leads-fit-dry-run.mjs [--top 20] [--max-candidates 60]
 *
 * Needs GOOGLE_PLACES_API_KEY in `.env.local` or `.env`. The key lives on the server, so run it
 * there (or set the key locally) and paste the output into docs/reports/*-lead-fit-dry-run.md.
 *
 * The field mask mirrors lib/leads/run.ts; change both together if the fields change.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { leadFit, placesDrop } from "../lib/leads/fit.ts";
import { analyseSite } from "../lib/leads/analyse.ts";
import { fetchSite } from "../lib/leads/fetch-site.ts";

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dir, "..");
for (const envFile of [".env.local", ".env"]) {
  const p = resolve(ROOT, envFile);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.+)$/);
    if (m) process.env[m[1]] ??= m[2].trim().replace(/^['"]|['"]$/g, "");
  }
}

const KEY = process.env.GOOGLE_PLACES_API_KEY;
if (!KEY) {
  console.error("✗ GOOGLE_PLACES_API_KEY is not set in .env.local or .env.");
  console.error("  The key is only on the server, so run this on the VPS or add the key locally first.");
  process.exit(2);
}

const FIELD_MASK = [
  "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber", "places.websiteUri",
  "places.rating", "places.userRatingCount", "places.googleMapsUri", "places.businessStatus", "places.pureServiceAreaBusiness",
  "places.regularOpeningHours", "places.photos", "places.primaryType", "places.reviews",
].join(",");

const CITY = "Calgary, AB";
// High-priority trades first (mirrors lib/leads/run.ts LEAD_TYPES order), one search each to keep it cheap.
const QUERIES = [
  "dental clinic", "physiotherapy clinic", "chiropractor", "medical spa", "veterinary clinic",
  "auto repair shop", "hair salon", "barber shop", "tattoo shop",
];

async function searchPlaces(textQuery) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": KEY,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({ textQuery, pageSize: 20, regionCode: "CA", languageCode: "en" }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`places ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return json.places ?? [];
}

const args = process.argv.slice(2).join(" ");
const top = Number(/(?:--top\s+)(\d+)/.exec(args)?.[1] ?? 20);
const maxCandidates = Number(/(?:--max-candidates\s+)(\d+)/.exec(args)?.[1] ?? 60);

const seen = new Set();
const candidates = [];
for (const q of QUERIES) {
  if (candidates.length >= maxCandidates) break;
  for (const p of await searchPlaces(`${q} in ${CITY}`)) {
    if (!p.id || seen.has(p.id) || !p.nationalPhoneNumber) continue;
    seen.add(p.id);
    candidates.push({ p, category: q });
  }
}

const kept = candidates
  .map(({ p, category }) => {
    const place = {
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
      knownBrand: false,
    };
    const drop = placesDrop(place);
    return { p, category, place, drop };
  })
  .filter((x) => !x.drop);

console.log(`# Lead fit dry run — ${CITY}\n`);
console.log(`${candidates.length} places found; ${kept.length} passed the Places drop rules.\n`);

const now = new Date();
const rows = [];
for (const { p, category, place } of kept) {
  const website = p.websiteUri ?? "";
  const site = await fetchSite(website);
  const report = analyseSite(site, { phone: p.nationalPhoneNumber ?? "" }, now);
  const fit = leadFit(place, { verdict: report.verdict, onlineBooking: report.onlineBooking, staffNamed: report.staffNamed }, now);
  rows.push({
    name: place.name,
    category,
    website,
    address: place.address,
    rating: place.rating,
    reviews: place.reviewCount,
    fit: fit.fit,
    reasons: fit.reasons.join(", "),
    verdict: report.verdict,
    staff: report.staffNamed,
  });
}

rows.sort((a, b) => b.fit - a.fit);

console.log(`| # | Business | Category | Fit | Rating | Reviews | Reasons |`);
console.log(`|---|---|---|---|---|---|---|`);
for (const [i, r] of rows.slice(0, top).entries()) {
  const name = r.name.replace(/\|/g, "\\|");
  console.log(`| ${i + 1} | ${name} | ${r.category} | ${r.fit} | ${r.rating ?? "—"} | ${r.reviews ?? "—"} | ${r.reasons} |`);
}

console.log(`\nDropped at the Places stage: ${candidates.length - kept.length} (home-based, no street number, not operational, no hours, <40 reviews, <4.0★, or a chain).`);
