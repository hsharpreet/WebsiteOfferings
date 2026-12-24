import { describe, expect, it } from "vitest";
import { AI_CALL_FIRST_AT, AI_KEEP_MIN, aiLikelihood, hasDemandHours, leadTrack, missedCallMentions } from "@/lib/leads/ai-likelihood";
import { leadFit, placesDrop, type FitPlaceInput } from "@/lib/leads/fit";
import { sortCallOrder, trackOf } from "@/lib/leads/list-filter";
import { planQueries, AI_FIRST_TYPES, BOOKING_FIRST_TYPES } from "@/lib/leads/run";
import { callBrief, AI_FIRST_OPENER } from "@/lib/leads/offer";

const sixDays = [1, 2, 3, 4, 5, 6].map((d) => ({ open: { day: d, hour: 8 }, close: { day: d, hour: 17 } }));
const weekdays = [1, 2, 3, 4, 5].map((d) => ({ open: { day: d, hour: 9 }, close: { day: d, hour: 17 } }));

const furnace: FitPlaceInput = {
  name: "Prairie Furnace Repair",
  category: "furnace repair",
  address: "Calgary, AB",
  pureServiceAreaBusiness: true,
  businessStatus: "OPERATIONAL",
  openingPeriods: sixDays,
  rating: 4.8,
  reviewCount: 120,
  primaryType: "hvac_contractor",
  reviews: [{ text: { text: "Called twice, no answer, so I went elsewhere." } }],
  knownBrand: false,
};

describe("leadTrack", () => {
  it("puts clinics, trades and garages on the AI-first track", () => {
    for (const c of ["dental clinic", "chiropractor", "physiotherapy clinic", "medical spa", "massage therapist", "furnace repair", "plumber", "electrician", "garage door repair", "auto repair shop", "appliance repair"]) {
      expect(leadTrack(c)).toBe("ai_first");
    }
  });
  it("puts barbers, salons, lash, nails, groomers and detailers on the booking-first track", () => {
    for (const c of ["barber shop", "hair salon", "lash and brow studio", "nail salon", "dog groomer", "auto detailing"]) {
      expect(leadTrack(c)).toBe("booking_first");
    }
  });
  it("every search type matches its declared track", () => {
    for (const terms of Object.values(AI_FIRST_TYPES)) for (const t of terms) expect(leadTrack(t)).toBe("ai_first");
    for (const terms of Object.values(BOOKING_FIRST_TYPES)) for (const t of terms) expect(leadTrack(t)).toBe("booking_first");
  });
});

describe("signals", () => {
  it("counts review texts that mention unanswered calls", () => {
    expect(missedCallMentions([{ text: { text: "Went to voicemail every time" } }, { text: "Great work" }, { text: { text: "Hard to reach them" } }])).toBe(2);
    expect(missedCallMentions(null)).toBe(0);
  });
  it("finds demand hours: weekends, 6+ days, evenings", () => {
    expect(hasDemandHours(sixDays)).toBe(true);
    expect(hasDemandHours(weekdays)).toBe(false);
    expect(hasDemandHours([{ open: { day: 2, hour: 12 }, close: { day: 2, hour: 20 } }])).toBe(true);
  });
});

describe("aiLikelihood", () => {
  it("scores a busy, hard-to-reach trade high and keeps it on the call-first band", () => {
    const r = aiLikelihood(furnace, { onlineBooking: false, staffNamed: false });
    // 30 category + 15 size + 10 missed + 10 desk + 10 hours + 10 no booking + 5 independent
    expect(r.value).toBe(90);
    expect(r.track).toBe("ai_first");
    expect(r.value).toBeGreaterThanOrEqual(AI_CALL_FIRST_AT);
  });
  it("scores a booking-first barber well below an AI-first trade", () => {
    const barber = aiLikelihood({ ...furnace, category: "barber shop", primaryType: "barber_shop", reviews: [] }, { onlineBooking: true, staffNamed: true });
    expect(barber.track).toBe("booking_first");
    expect(barber.value).toBeLessThan(AI_KEEP_MIN);
  });
  it("gives edge review counts fewer points and larger teams and booking tools less", () => {
    const sweet = aiLikelihood(furnace).value;
    expect(aiLikelihood({ ...furnace, reviewCount: 20 }).value).toBe(sweet - 7);
    expect(aiLikelihood(furnace, { staffNamed: true }).value).toBe(sweet - 6);
    expect(aiLikelihood(furnace, { onlineBooking: true }).value).toBe(sweet - 7);
  });
  it("stays between 0 and 100", () => {
    expect(aiLikelihood({ ...furnace, reviews: [], reviewCount: 0, openingPeriods: null, knownBrand: true }, { onlineBooking: true, staffNamed: true }).value).toBeGreaterThanOrEqual(0);
    expect(aiLikelihood(furnace, { adsDetected: true }).value).toBeLessThanOrEqual(100);
  });
});

describe("leads v2 drops", () => {
  it("keeps a service-area trade with a phone and 15+ reviews", () => {
    expect(placesDrop(furnace)).toBeNull();
  });
  it("still drops chains and low ratings", () => {
    expect(placesDrop({ ...furnace, name: "Enercare Home", knownBrand: true })).toContain("Chain");
    expect(placesDrop({ ...furnace, rating: 3.5 })).toContain("Rating");
  });
  it("keeps an AI-first listing with no website of its own, but not a booking-first one", () => {
    const noSite = { verdict: "none" as const, staffNamed: false };
    expect(leadFit({ ...furnace, aiFirst: true }, noSite).fit).toBeGreaterThan(0);
    expect(leadFit({ ...furnace, aiFirst: false }, noSite).fit).toBe(0);
  });
});

describe("call order and track", () => {
  it("sorts AI-first before booking-first, then by score", () => {
    const rows = [
      { category: "barber shop", score: 99, site_report: { fit: { value: 95 } } },
      { category: "plumber", score: 10, site_report: { aiLikelihood: { value: 60 } } },
      { category: "dental clinic", score: 10, site_report: { aiLikelihood: { value: 80 } } },
    ];
    expect(sortCallOrder(rows).map((r) => r.category)).toEqual(["dental clinic", "plumber", "barber shop"]);
  });
  it("reads the stored track, else works it out from the category", () => {
    expect(trackOf({ category: "barber shop", site_report: { track: "ai_first" } })).toBe("ai_first");
    expect(trackOf({ category: "plumber" })).toBe("ai_first");
  });
});

describe("planQueries", () => {
  it("is about 70% AI-first searches and leads with AI-first", () => {
    const q = planQueries("Calgary, AB", "all", 0).slice(0, 10);
    const ai = q.filter((s) => leadTrack(s.split(" in ")[0]) === "ai_first").length;
    expect(ai).toBe(7);
    expect(leadTrack(q[0].split(" in ")[0])).toBe("ai_first");
  });
  it("a single type searches only that type", () => {
    expect(planQueries("Calgary, AB", "plumbing", 0).every((s) => s.startsWith("plumber in"))).toBe(true);
  });
});

describe("AI-first opener", () => {
  const text = AI_FIRST_OPENER.join(" ");
  it("uses site claims only and mentions included booking", () => {
    expect(text).toMatch(/hours you choose/);
    expect(text).toMatch(/up to 2 calls at once/);
    expect(text).toMatch(/booking is included/i);
    expect(text).not.toMatch(/24\/7|never miss/i);
  });
  it("appears in the opening part only for AI-first leads", () => {
    const input = { name: "Pine Dental", city: "Calgary, AB", verdict: "basic", openingLine: "", pointers: [], rating: null, reviews: null };
    const labels = (track?: "ai_first" | "booking_first") =>
      callBrief({ ...input, track }).sections.find((s) => s.id === "opening")!.blocks.map((b) => b.label);
    expect(labels("ai_first")[0]).toMatch(/AI receptionist opener/);
    expect(labels("booking_first").join()).not.toMatch(/AI receptionist opener/);
  });
});
