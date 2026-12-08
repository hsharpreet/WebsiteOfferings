/**
 * How good a fit a business is to call and offer Bookfront to: a real storefront with enough size
 * and money signals, in a category that books by phone. Pure: no network, no Claude.
 *
 * The weekday lead job (lib/leads/run.ts) drops obvious losers from the Places result before it
 * spends a website fetch or a Claude call, then keeps only the businesses that score FIT_MIN or
 * better, best first. The /leads card shows the score and the reasons.
 *
 * Every threshold and point value is a named constant below so HQ or the owner can tune the model
 * without touching the logic (request r112 / WEB-137).
 */
import type { SiteVerdict } from "@/lib/leads/analyse";

/** A business must score this to be added to the call list (0–100). */
export const FIT_MIN = 60;

// ── Drop rules (score 0). These are checked on Places data alone where possible. ────────────────
export const FIT_DROP_MIN_REVIEWS = 40;
export const FIT_DROP_MIN_RATING = 4.0;
/** More reviews than this is treated as a chain or a business with its own marketing. */
export const FIT_DROP_CHAIN_REVIEWS = 800;
/** A business with no website of its own is kept only above this many reviews. */
export const FIT_NO_WEBSITE_MIN_REVIEWS = 150;

// ── Points. A storefront that passed every drop rule starts at FIT_BASE. ────────────────────────
export const FIT_BASE = 30;
export const FIT_RATING_HIGH_AT = 4.5;
export const FIT_PTS = {
  ratingHigh: 4,
  recentReviews: 10,
  recentReviewsMin: 2,
  recentReviewsDays: 90,
  staff: 12,
  hoursLongDays: 10,
  hoursLongDaysMin: 6,
  hoursLong: 6,
  hoursLongWeeklyMin: 45,
  photos: 6,
  photosMin: 10,
  categoryHigh: 12,
  categoryLow: -8,
} as const;

/** Review-count bands, best first. A business must already have FIT_DROP_MIN_REVIEWS to be here. */
export const FIT_REVIEW_POINTS: readonly { min: number; points: number }[] = [
  { min: 401, points: 18 },
  { min: 200, points: 14 },
  { min: 80, points: 8 },
  { min: 40, points: 2 },
];

// ── Category tiers. Call-heavy, higher-ticket trades first; solo trades last. ──────────────────
/** Higher priority: phone-heavy or multi-chair trades. Matched against the search term and primaryType. */
export const CATEGORY_HIGH =
  /dental|dentist|physio|chiro|medical spa|med spa|veterinar|vet clinic|auto repair|car repair|auto body|hair salon|beauty salon|barber|tattoo/i;
/** Lower priority: often solo operations. */
export const CATEGORY_LOW = /lash|brow|massage|groom|clean|landscap/i;

/** Known chain brands, matched on the business name. Keep short; this is a "change me" list. */
export const KNOWN_BRANDS: readonly RegExp[] = [
  /supercuts/i,
  /great clips/i,
  /first choice haircutters/i,
  /mr\.?\s*lube/i,
  /jiffy lube/i,
  /kal tire/i,
  /fountain tire/i,
  /mobil 1/i,
  /speedy glass/i,
  /mister car wash/i,
  /pet valu/i,
  /petland/i,
  /hand & stone/i,
  /massage heights/i,
  /massage envy/i,
  /elements massage/i,
];

// ── Inputs ───────────────────────────────────────────────────────────────────────────────────────

/** One open/close period from Google's `regularOpeningHours.periods`. */
export interface OpeningPeriod {
  open?: { day?: number; hour?: number; minute?: number };
  close?: { day?: number; hour?: number; minute?: number };
}

export interface OpeningHoursSummary {
  /** Number of distinct days with at least one open period (1–7). */
  openDays: number;
  /** Total open time across the week, in hours. */
  weeklyHours: number;
}

/** The Places facts fit scoring reads. Field names follow the Google Places (New) API. */
export interface FitPlaceInput {
  name: string;
  /** The search term that found it, e.g. "dental clinic". */
  category: string;
  address: string;
  pureServiceAreaBusiness?: boolean | null;
  businessStatus?: string | null;
  openingPeriods?: OpeningPeriod[] | null;
  rating?: number | null;
  reviewCount?: number | null;
  photoCount?: number | null;
  primaryType?: string | null;
  /** Review objects from Places; only `publishTime` is read, for the recent-review signal. */
  reviews?: { publishTime?: string }[] | null;
  /** True when the name matches a known chain brand. */
  knownBrand?: boolean;
}

/** The website facts, worked out by lib/leads/analyse.ts. */
export interface FitSiteInput {
  verdict: SiteVerdict;
  /** 3+ staff / "our team" / several chairs, rooms, bays or practitioners, read from the page. */
  staffNamed: boolean;
}

export interface FitResult {
  /** 0–100; 0 means drop. */
  fit: number;
  /** Short human-readable phrases, e.g. "Storefront, 230 reviews, staff or team named, open 6 days". */
  reasons: string[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────────────────────────

/** A public street address starts with a number; a service-area or PO-box listing does not. */
export function hasStreetNumber(address: string): boolean {
  const a = (address ?? "").trim();
  if (!a) return false;
  if (/^p\.?o\.?\s+box\b/i.test(a)) return false;
  return /^\d/.test(a);
}

/** Collapses Google's open/close periods into open days and weekly hours. Null when there are none. */
export function summarizeOpeningHours(periods: OpeningPeriod[] | null | undefined): OpeningHoursSummary | null {
  if (!periods || periods.length === 0) return null;
  const days = new Set<number>();
  let weeklyMinutes = 0;
  for (const p of periods) {
    const open = p.open, close = p.close;
    if (!open || !close || typeof open.day !== "number" || typeof close.day !== "number") continue;
    const openMin = (open.hour ?? 0) * 60 + (open.minute ?? 0);
    const closeMin = (close.hour ?? 0) * 60 + (close.minute ?? 0);
    let minutes = (close.day - open.day) * 1440 + (closeMin - openMin);
    if (minutes <= 0) minutes += 1440; // closes after midnight
    days.add(open.day);
    weeklyMinutes += minutes;
  }
  if (days.size === 0) return null;
  return { openDays: days.size, weeklyHours: weeklyMinutes / 60 };
}

/** How many reviews were published within FIT_PTS.recentReviewsDays of `now`. */
export function recentReviewCount(reviews: { publishTime?: string }[] | null | undefined, now: Date = new Date()): number {
  if (!reviews || reviews.length === 0) return 0;
  const cutoff = now.getTime() - FIT_PTS.recentReviewsDays * 24 * 60 * 60 * 1000;
  let n = 0;
  for (const r of reviews) {
    if (!r.publishTime) continue;
    const t = Date.parse(r.publishTime);
    if (Number.isFinite(t) && t >= cutoff) n++;
  }
  return n;
}

/** True when the name matches a known chain brand. */
export function isKnownBrand(name: string): boolean {
  return KNOWN_BRANDS.some((re) => re.test(name ?? ""));
}

export type CategoryTier = "high" | "neutral" | "low";

/** Higher-ticket, call-heavy trades rank above neutral ones, and solo trades rank below. */
export function categoryTier(category: string, primaryType?: string | null): CategoryTier {
  const hay = `${category ?? ""} ${(primaryType ?? "").replace(/_/g, " ")}`;
  if (CATEGORY_HIGH.test(hay)) return "high";
  if (CATEGORY_LOW.test(hay)) return "low";
  return "neutral";
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function reviewPoints(n: number): number {
  for (const band of FIT_REVIEW_POINTS) if (n >= band.min) return band.points;
  return 0;
}

// ── Scoring ──────────────────────────────────────────────────────────────────────────────────────

/** The drop rules that need only the Places result. A string reason, or null to keep the business. */
export function placesDrop(p: FitPlaceInput): string | null {
  if (p.pureServiceAreaBusiness === true) return "No public address (service-area business)";
  if (!hasStreetNumber(p.address)) return "No street number in the address";
  if (p.businessStatus && p.businessStatus !== "OPERATIONAL") return "Not operational";
  const hours = summarizeOpeningHours(p.openingPeriods ?? null);
  if (!hours || hours.openDays === 0) return "No opening hours listed";
  const reviews = p.reviewCount ?? 0;
  if (reviews < FIT_DROP_MIN_REVIEWS) return `Only ${reviews} reviews`;
  const rating = typeof p.rating === "number" ? p.rating : null;
  if (rating !== null && rating < FIT_DROP_MIN_RATING) return `Rating ${rating} below ${FIT_DROP_MIN_RATING}`;
  if (reviews > FIT_DROP_CHAIN_REVIEWS || p.knownBrand) return "Chain or very large business";
  return null;
}

/**
 * The full fit score (0–100) for one business. `site` may be omitted to score Places facts alone;
 * the website-dependent drop (no website of its own unless big) only applies when it is given.
 */
export function leadFit(p: FitPlaceInput, site?: FitSiteInput, now: Date = new Date()): FitResult {
  const hours = summarizeOpeningHours(p.openingPeriods ?? null);
  const dropReason = placesDrop(p);
  if (dropReason) return { fit: 0, reasons: [`Dropped: ${dropReason}`] };
  const reviews = p.reviewCount ?? 0;

  // A business with no website of its own is worth chasing only if it is already big and has a real storefront.
  if (site && (site.verdict === "none" || site.verdict === "social_only") && reviews < FIT_NO_WEBSITE_MIN_REVIEWS) {
    return { fit: 0, reasons: [`Dropped: no website and only ${reviews} reviews`] };
  }

  const reasons: string[] = ["Storefront"];
  let score = FIT_BASE;

  const rating = typeof p.rating === "number" ? p.rating : null;
  const recent = recentReviewCount(p.reviews ?? null, now);

  score += reviewPoints(reviews);
  reasons.push(`${reviews} reviews`);

  if (rating !== null && rating >= FIT_RATING_HIGH_AT) {
    score += FIT_PTS.ratingHigh;
    reasons.push(`${rating.toFixed(1)}★ rating`);
  } else if (rating !== null) {
    reasons.push(`${rating.toFixed(1)}★ rating`);
  }

  if (recent >= FIT_PTS.recentReviewsMin) {
    score += FIT_PTS.recentReviews;
    reasons.push(`${recent} review${recent === 1 ? "" : "s"} in the last ${FIT_PTS.recentReviewsDays} days`);
  }

  if (site?.staffNamed) {
    score += FIT_PTS.staff;
    reasons.push("staff or team named");
  }

  if (hours && hours.openDays >= FIT_PTS.hoursLongDaysMin) {
    score += FIT_PTS.hoursLongDays;
    reasons.push(`open ${hours.openDays} days`);
  } else if (hours && hours.weeklyHours >= FIT_PTS.hoursLongWeeklyMin) {
    score += FIT_PTS.hoursLong;
    reasons.push(`open ${Math.round(hours.weeklyHours)} hours a week`);
  } else if (hours) {
    reasons.push(`open ${hours.openDays} days`);
  }

  const photos = p.photoCount ?? 0;
  if (photos >= FIT_PTS.photosMin) {
    score += FIT_PTS.photos;
    reasons.push(`${photos} photos`);
  }

  const tier = categoryTier(p.category, p.primaryType);
  if (tier === "high") {
    score += FIT_PTS.categoryHigh;
    reasons.push("call-heavy category");
  } else if (tier === "low") {
    score += FIT_PTS.categoryLow;
    reasons.push("lower-priority category");
  }

  return { fit: clamp(score), reasons };
}
