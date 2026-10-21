#!/usr/bin/env node
/**
 * find-leads — Bookfront lead-generation script
 *
 * Searches Google Places for local service businesses, scores each website
 * with Claude Haiku, and writes a CSV you can open in Excel or Google Sheets.
 * Low-scoring sites (1–4) are your best prospects — they need a website most.
 *
 * SETUP (one-time):
 *   1. Google Cloud Console → enable "Places API (New)" → create API key
 *      Free: $200/month credit ≈ 40,000 nearby searches at no cost
 *      https://console.cloud.google.com/
 *
 *   2. Add to .env.local:
 *        GOOGLE_PLACES_API_KEY=your_key_here
 *        ANTHROPIC_API_KEY=your_key_here
 *
 * USAGE:
 *   node scripts/find-leads.mjs --city "Calgary" --type barbershop
 *   node scripts/find-leads.mjs --city "Edmonton" --type dental --max 40
 *   node scripts/find-leads.mjs --city "Red Deer" --type all
 *
 *   --city       City name (required)
 *   --province   Province code (default: AB)
 *   --type       Business type: barbershop | salon | dental | nail | auto | all
 *   --max        Max results per type (default: 20, max: 60)
 *   --no-score   Skip AI website scoring (faster, cheaper)
 *   --out        Output file path (default: data/leads/<city>-<type>-<date>.csv)
 */

import Anthropic from "@anthropic-ai/sdk";
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

// ── Load .env.local manually (no dotenv dependency needed) ─────────────────
const __dir = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dir, "../.env.local");
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const m = line.match(/^([A-Z0-9_]+)=(.+)$/);
    if (m) process.env[m[1]] ??= m[2].trim().replace(/^['"]|['"]$/g, "");
  }
}

const PLACES_KEY     = process.env.GOOGLE_PLACES_API_KEY;
const ANTHROPIC_KEY  = process.env.ANTHROPIC_API_KEY;
const PLACES_BASE    = "https://maps.googleapis.com/maps/api/place";

// ── CLI args ───────────────────────────────────────────────────────────────
const args = Object.fromEntries(
  process.argv
    .slice(2)
    .join(" ")
    .replace(/--(\w[\w-]*)\s+([^-]\S*)/g, (_, k, v) => `${k}=${v}`)
    .split(" ")
    .filter(Boolean)
    .map(t => {
      const [k, ...v] = t.split("=");
      return [k.replace(/^--/, ""), v.join("=") || true];
    })
);

const city     = args.city || args.c;
const province = args.province || "AB";
const type     = (args.type || "barbershop").toLowerCase();
const maxPer   = Math.min(parseInt(args.max || "20"), 60);
const noScore  = args["no-score"] === true || args["no-score"] === "true";
const outArg   = args.out;

if (!city) {
  console.error("Usage: node scripts/find-leads.mjs --city \"Calgary\" --type barbershop");
  process.exit(1);
}

if (!PLACES_KEY) {
  console.error("\n✗ GOOGLE_PLACES_API_KEY not set in .env.local");
  console.error("  Get one free at https://console.cloud.google.com/");
  process.exit(1);
}

// ── Business type → Google Places query terms ──────────────────────────────
const TYPE_QUERIES = {
  barbershop: ["barbershop", "barber shop", "men's hair salon"],
  salon:      ["hair salon", "hair stylist", "beauty salon"],
  dental:     ["dental clinic", "dentist", "dental office"],
  nail:       ["nail salon", "nail studio", "nail bar"],
  auto:       ["auto detailing", "car detailing", "mobile car wash"],
  all:        ["barbershop", "dental clinic", "nail salon", "auto detailing", "hair salon"],
};

const CATEGORY_LABEL = {
  barbershop: "Barbershop",
  salon:      "Hair salon",
  dental:     "Dental",
  nail:       "Nail studio",
  auto:       "Auto detailing",
};

const queries = TYPE_QUERIES[type] ?? TYPE_QUERIES.barbershop;

// ── Google Places helpers ─────────────────────────────────────────────────
async function searchPlaces(query, pageToken = null) {
  const params = new URLSearchParams({
    query: `${query} in ${city} ${province} Canada`,
    key: PLACES_KEY,
    ...(pageToken ? { pagetoken: pageToken } : {}),
  });
  const r = await fetch(`${PLACES_BASE}/textsearch/json?${params}`);
  const d = await r.json();
  if (d.status !== "OK" && d.status !== "ZERO_RESULTS") {
    throw new Error(`Places textsearch: ${d.status} — ${d.error_message || ""}`);
  }
  return d;
}

async function getPlaceDetails(placeId) {
  const fields = [
    "name", "formatted_address", "formatted_phone_number",
    "website", "rating", "user_ratings_total", "place_id",
    "types", "business_status",
  ].join(",");
  const params = new URLSearchParams({ place_id: placeId, fields, key: PLACES_KEY });
  const r = await fetch(`${PLACES_BASE}/details/json?${params}`);
  const d = await r.json();
  return d.result ?? {};
}

async function collectPlaces(searchQueries, maxResults) {
  const seen = new Set();
  const results = [];

  for (const q of searchQueries) {
    if (results.length >= maxResults) break;
    let pageToken = null;
    let page = 0;

    do {
      if (page > 0) await sleep(2200); // Google requires a brief pause between pages
      const data = await searchPlaces(q, pageToken);
      pageToken = data.next_page_token ?? null;
      page++;

      for (const place of data.results ?? []) {
        if (seen.has(place.place_id)) continue;
        seen.add(place.place_id);
        results.push(place);
        if (results.length >= maxResults) break;
      }
    } while (pageToken && results.length < maxResults);
  }

  return results;
}

// ── Claude website scoring ────────────────────────────────────────────────
let anthropic;
if (!noScore && ANTHROPIC_KEY) {
  anthropic = new Anthropic({ apiKey: ANTHROPIC_KEY });
}

async function scoreWebsite(url) {
  if (!anthropic || !url) return nullScore(url ? "scoring disabled" : "no website");

  let html = "";
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BookfrontBot/1.0; +https://bookfront.ca)" },
      signal: AbortSignal.timeout(9000),
      redirect: "follow",
    });
    html = (await r.text()).slice(0, 5000);
  } catch {
    return nullScore("could not fetch");
  }

  try {
    const msg = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [{
        role: "user",
        content: `You evaluate small business websites for an upgrade service. Score 1–10:
1–3 = terrible (broken, ancient, single static page, no contact)
4–5 = poor (dated design, no booking, hard to use on mobile)
6–7 = mediocre (ok design but no online booking or obvious issues)
8–10 = good (modern, mobile-friendly, has online booking)
Businesses scoring 1–5 need a website upgrade most urgently.

Website: ${url}
HTML (first 5000 chars):
${html}

Reply ONLY with valid JSON, no markdown fence:
{"score":N,"summary":"one sentence","hasBooking":true|false,"mobileReady":true|false,"designAge":"modern|dated|ancient|none","reason":"one sentence"}`,
      }],
    });

    const text = msg.content[0]?.type === "text" ? msg.content[0].text.trim() : "{}";
    const parsed = JSON.parse(text);
    return {
      score: parsed.score ?? null,
      summary: parsed.summary ?? "",
      hasBooking: parsed.hasBooking ?? false,
      mobileReady: parsed.mobileReady ?? false,
      designAge: parsed.designAge ?? "unknown",
      reason: parsed.reason ?? "",
    };
  } catch {
    return nullScore("parse error");
  }
}

function nullScore(reason) {
  return { score: null, summary: reason, hasBooking: false, mobileReady: false, designAge: "unknown", reason };
}

// ── CSV helpers ───────────────────────────────────────────────────────────
function csvCell(v) {
  if (v == null) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const CSV_HEADERS = [
  "Business Name", "Category", "Address", "City", "Province",
  "Phone", "Website",
  "Google Rating", "Google Reviews",
  "Website Score (1–10)", "Score Summary", "Has Booking?", "Mobile Ready?",
  "Design Age", "AI Reasoning",
  "Call Status", "Called By", "Last Called", "Next Follow-Up", "Notes",
  "Place ID", "Scraped At",
];

function leadToRow(lead) {
  return [
    lead.name, lead.category, lead.address, lead.city, lead.province,
    lead.phone, lead.website,
    lead.rating, lead.reviewCount,
    lead.score, lead.scoreSummary, lead.hasBooking ? "Yes" : "No",
    lead.mobileReady ? "Yes" : "No", lead.designAge, lead.reason,
    "Not called", "", "", "", "",
    lead.placeId, new Date().toISOString(),
  ].map(csvCell).join(",");
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  const startedAt = Date.now();

  console.log(`\n📍 Bookfront lead finder`);
  console.log(`   City: ${city}, ${province}`);
  console.log(`   Type: ${type} (${queries.length} search term${queries.length > 1 ? "s" : ""})`);
  console.log(`   Max results: ${maxPer}`);
  console.log(`   AI scoring: ${noScore || !ANTHROPIC_KEY ? "off" : "on (Claude Haiku)"}\n`);

  // 1. Discover businesses
  process.stdout.write("🔍 Searching Google Places...");
  const places = await collectPlaces(queries, maxPer);
  console.log(` found ${places.length} businesses.\n`);

  if (places.length === 0) {
    console.log("No results. Try a different city or type.");
    process.exit(0);
  }

  // 2. Get full details + score websites
  const leads = [];
  for (let i = 0; i < places.length; i++) {
    const p = places[i];
    process.stdout.write(`  [${i + 1}/${places.length}] ${p.name.slice(0, 40).padEnd(40)}`);

    let detail = {};
    try { detail = await getPlaceDetails(p.place_id); } catch { /* keep partial data */ }

    const website = detail.website ?? "";
    let scoring = { score: null, summary: website ? "not scored" : "no website", hasBooking: false, mobileReady: false, designAge: "unknown", reason: "" };

    if (!noScore && ANTHROPIC_KEY && website) {
      process.stdout.write(" scoring...");
      scoring = await scoreWebsite(website);
      await sleep(400); // gentle rate limit
    }

    const lead = {
      name: detail.name ?? p.name,
      category: CATEGORY_LABEL[type] ?? type,
      address: detail.formatted_address ?? p.formatted_address ?? "",
      city,
      province,
      phone: detail.formatted_phone_number ?? "",
      website,
      rating: detail.rating ?? p.rating ?? "",
      reviewCount: detail.user_ratings_total ?? p.user_ratings_total ?? "",
      score: scoring.score,
      scoreSummary: scoring.summary,
      hasBooking: scoring.hasBooking,
      mobileReady: scoring.mobileReady,
      designAge: scoring.designAge,
      reason: scoring.reason,
      placeId: p.place_id,
    };

    leads.push(lead);
    const scoreDisplay = scoring.score != null ? `score ${scoring.score}/10` : "no website";
    process.stdout.write(` ✓ ${scoreDisplay}\n`);
  }

  // 3. Sort: lowest-scoring first (best prospects at the top)
  leads.sort((a, b) => {
    if (a.score == null && b.score == null) return 0;
    if (a.score == null) return 1;
    if (b.score == null) return -1;
    return a.score - b.score;
  });

  // 4. Write CSV
  const dateStr = new Date().toISOString().slice(0, 10);
  const outPath = outArg
    ? resolve(outArg)
    : resolve(__dir, `../data/leads/${city.replace(/\s+/g, "-")}-${type}-${dateStr}.csv`);

  mkdirSync(dirname(outPath), { recursive: true });
  const csv = [CSV_HEADERS.join(","), ...leads.map(leadToRow)].join("\n");
  writeFileSync(outPath, csv, "utf8");

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  const prospects = leads.filter(l => l.score != null && l.score <= 5).length;

  console.log(`\n✅ Done in ${elapsed}s`);
  console.log(`   ${leads.length} businesses found`);
  console.log(`   ${prospects} scored ≤ 5 (your best prospects)`);
  console.log(`   Output: ${outPath}\n`);
  console.log(`📋 Next steps:`);
  console.log(`   1. Open the CSV in Excel or Google Sheets`);
  console.log(`   2. Sort by "Website Score" ascending — lowest first = best leads`);
  console.log(`   3. Update "Call Status" as your spouse works through the list`);
  console.log(`   4. When Supabase is live, import with: pnpm supabase db push\n`);
}

main().catch(err => {
  console.error("\n✗", err.message);
  process.exit(1);
});
