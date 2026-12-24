/**
 * Leads v2 (WEB-168): which of two call tracks a business sits on, and how likely it is to buy the
 * Custom AI Receptionist (0–100). Pure: no network, no Claude. Research:
 * docs/research/2026-12-23-lead-targeting-ai-receptionist.md (weights there are GUESSES; tune the
 * AI_WEIGHTS object below after two weeks of call results).
 */
import { summarizeOpeningHours, type FitPlaceInput } from "@/lib/leads/fit";

export type LeadTrack = "ai_first" | "booking_first";

/** Tracks in call order: AI-first leads are worked before booking-first ones. */
export const TRACK_ORDER: Record<LeadTrack, number> = { ai_first: 0, booking_first: 1 };
export const TRACK_LABEL: Record<LeadTrack, string> = { ai_first: "AI-first", booking_first: "Booking-first" };

/** Score bands from the research: 70+ call first, 55–69 call second, under 55 skip. */
export const AI_CALL_FIRST_AT = 70;
export const AI_KEEP_MIN = 55;

/** Every tunable number in one place. Points add up to at most 95 (the ads signal is not detected yet). */
export const AI_WEIGHTS = {
  /** Category tier points. Owner picked clinics as AI-first, so they sit with tier 2, not the research's 16. */
  category: { trades: 30, garageAuto: 24, clinics: 24, bookingFirst: 8 },
  /** Review-count bands (research: 25–400 is the sweet spot; floor lowered to 15). */
  size: { sweetMin: 25, sweetMax: 400, sweetPts: 15, edgeMin: 10, edgeMax: 800, edgePts: 8 },
  missedCall: { one: 10, twoPlus: 15 },
  /** Team page shows 3+ staff (a front desk is likely) vs not mentioned / small team. */
  frontDesk: { small: 10, larger: 4 },
  hours: { demand: 10 },
  booking: { none: 10, hasTool: 3 },
  /** Not detected yet (needs a site scan for ad / call-tracking tags). Pass `adsDetected` to use it. */
  ads: 5,
  independent: 5,
  /** A weekday evening close at or after this hour, or open Sat/Sun, or open this many days, counts as demand hours. */
  eveningHour: 18,
  demandDays: 6,
} as const;

/** Review wording that says callers could not get through (Places returns up to 5 review texts). */
export const MISSED_CALL_WORDS =
  /couldn'?t (get|reach)|could not (get|reach)|no answer|voicemail|never (called|answer|picked)|didn'?t (answer|pick up|call)|not answering|hard to (get a hold|reach)|unreachable|nobody answer|no one answer/i;

const TRADES = /hvac|furnace|heating|plumb|drain|electric|garage door/i;
const GARAGE_AUTO = /auto repair|car repair|mechanic|appliance/i;
const CLINICS = /dental|dentist|chiro|physio|medical spa|med spa|massage/i;

/** The haystack for category checks: the search term and Google's primaryType. */
function hay(category: string, primaryType?: string | null): string {
  return `${category ?? ""} ${(primaryType ?? "").replace(/_/g, " ")}`;
}

/** Which call track a business belongs on. Anything not named as AI-first is booking-first. */
export function leadTrack(category: string, primaryType?: string | null): LeadTrack {
  const h = hay(category, primaryType);
  // Auto detailing is booking-first even though it contains "auto".
  if (/detail/i.test(h) && !GARAGE_AUTO.test(h)) return "booking_first";
  if (TRADES.test(h) || GARAGE_AUTO.test(h) || CLINICS.test(h)) return "ai_first";
  return "booking_first";
}

export function categoryPoints(category: string, primaryType?: string | null): number {
  const h = hay(category, primaryType);
  const w = AI_WEIGHTS.category;
  if (leadTrack(category, primaryType) === "booking_first") return w.bookingFirst;
  if (TRADES.test(h)) return w.trades;
  if (GARAGE_AUTO.test(h)) return w.garageAuto;
  return w.clinics;
}

/** How many of the (up to 5) review texts say callers could not get through. */
export function missedCallMentions(reviews: FitPlaceInput["reviews"]): number {
  if (!reviews) return 0;
  let n = 0;
  for (const r of reviews) {
    const t = typeof r.text === "string" ? r.text : r.text?.text ?? "";
    if (t && MISSED_CALL_WORDS.test(t)) n++;
  }
  return n;
}

/** Open on weekends, 6+ days a week, or a weekday close at 18:00 or later. */
export function hasDemandHours(periods: FitPlaceInput["openingPeriods"]): boolean {
  const summary = summarizeOpeningHours(periods ?? null);
  if (!summary) return false;
  if (summary.openDays >= AI_WEIGHTS.demandDays) return true;
  for (const p of periods ?? []) {
    const day = p.open?.day;
    if (day === 0 || day === 6) return true;
    if ((p.close?.hour ?? 0) >= AI_WEIGHTS.eveningHour && p.close?.day === p.open?.day) return true;
  }
  return false;
}

export interface AiLikelihoodSite {
  /** The site shows an online booking link or button. Unknown / no website = false. */
  onlineBooking?: boolean;
  /** 3+ staff or a team page. */
  staffNamed?: boolean;
  /** A Google Ads or call-tracking tag was found. Not detected today, so usually undefined. */
  adsDetected?: boolean;
}

export interface AiLikelihoodResult {
  /** 0–100. */
  value: number;
  track: LeadTrack;
  reasons: string[];
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** The 0–100 chance this business buys the AI receptionist. Hard drops are `placesDrop` in fit.ts. */
export function aiLikelihood(p: FitPlaceInput, site: AiLikelihoodSite = {}): AiLikelihoodResult {
  const w = AI_WEIGHTS;
  const track = leadTrack(p.category, p.primaryType);
  const reasons: string[] = [];
  let score = 0;

  const cat = categoryPoints(p.category, p.primaryType);
  score += cat;
  reasons.push(track === "ai_first" ? "phone-driven category" : "booking-first category");

  const n = p.reviewCount ?? 0;
  if (n >= w.size.sweetMin && n <= w.size.sweetMax) { score += w.size.sweetPts; reasons.push(`${n} reviews (sweet spot)`); }
  else if ((n >= w.size.edgeMin && n < w.size.sweetMin) || (n > w.size.sweetMax && n <= w.size.edgeMax)) { score += w.size.edgePts; reasons.push(`${n} reviews`); }

  const missed = missedCallMentions(p.reviews);
  if (missed > 0) {
    score += missed >= 2 ? w.missedCall.twoPlus : w.missedCall.one;
    reasons.push(`${missed} review${missed === 1 ? "" : "s"} mention${missed === 1 ? "s" : ""} unanswered calls`);
  }

  if (site.staffNamed) { score += w.frontDesk.larger; reasons.push("larger team"); }
  else { score += w.frontDesk.small; reasons.push("small team, likely no front desk"); }

  if (hasDemandHours(p.openingPeriods)) { score += w.hours.demand; reasons.push("evening, weekend or 6-7 day hours"); }

  if (site.onlineBooking) { score += w.booking.hasTool; reasons.push("already has online booking"); }
  else { score += w.booking.none; reasons.push("no online booking found"); }

  if (site.adsDetected) { score += w.ads; reasons.push("runs ads or call tracking"); }
  if (!p.knownBrand) { score += w.independent; reasons.push("independent"); }

  return { value: clamp(score), track, reasons };
}
