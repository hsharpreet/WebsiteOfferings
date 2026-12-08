import { describe, expect, it } from "vitest";
import {
  FIT_MIN,
  categoryTier,
  hasStreetNumber,
  isKnownBrand,
  leadFit,
  placesDrop,
  recentReviewCount,
  summarizeOpeningHours,
  type FitPlaceInput,
} from "@/lib/leads/fit";

const now = new Date("2026-12-07T18:00:00Z");

const base: FitPlaceInput = {
  name: "Ridgeway Dental",
  category: "dental clinic",
  address: "123 4 St SW, Calgary, AB",
  pureServiceAreaBusiness: false,
  businessStatus: "OPERATIONAL",
  openingPeriods: [
    { open: { day: 1, hour: 9, minute: 0 }, close: { day: 1, hour: 17, minute: 0 } },
    { open: { day: 2, hour: 9, minute: 0 }, close: { day: 2, hour: 17, minute: 0 } },
    { open: { day: 3, hour: 9, minute: 0 }, close: { day: 3, hour: 17, minute: 0 } },
    { open: { day: 4, hour: 9, minute: 0 }, close: { day: 4, hour: 17, minute: 0 } },
    { open: { day: 5, hour: 9, minute: 0 }, close: { day: 5, hour: 17, minute: 0 } },
    { open: { day: 6, hour: 9, minute: 0 }, close: { day: 6, hour: 14, minute: 0 } },
  ],
  rating: 4.7,
  reviewCount: 230,
  photoCount: 14,
  primaryType: "dentist",
  reviews: [
    { publishTime: "2026-11-20T12:00:00Z" },
    { publishTime: "2026-12-01T12:00:00Z" },
    { publishTime: "2025-01-01T12:00:00Z" },
  ],
  knownBrand: false,
};

const busySite = { verdict: "modern" as const, staffNamed: true };

describe("hasStreetNumber", () => {
  it("accepts a numbered street address", () => {
    expect(hasStreetNumber("123 4 St SW, Calgary, AB T2P 1A1")).toBe(true);
  });
  it("rejects a city-only or service-area address", () => {
    expect(hasStreetNumber("Calgary, AB")).toBe(false);
    expect(hasStreetNumber("")).toBe(false);
  });
  it("rejects a PO box", () => {
    expect(hasStreetNumber("PO Box 123, Calgary, AB")).toBe(false);
  });
});

describe("summarizeOpeningHours", () => {
  it("counts distinct days and weekly hours", () => {
    const s = summarizeOpeningHours([
      { open: { day: 1, hour: 9 }, close: { day: 1, hour: 17 } },
      { open: { day: 2, hour: 9 }, close: { day: 2, hour: 17 } },
    ]);
    expect(s).toEqual({ openDays: 2, weeklyHours: 16 });
  });
  it("handles closing after midnight", () => {
    const s = summarizeOpeningHours([{ open: { day: 5, hour: 18 }, close: { day: 5, hour: 2 } }]);
    expect(s?.weeklyHours).toBe(8);
  });
  it("is null when there are no periods", () => {
    expect(summarizeOpeningHours(null)).toBeNull();
    expect(summarizeOpeningHours([])).toBeNull();
  });
});

describe("recentReviewCount", () => {
  it("counts only reviews within 90 days", () => {
    expect(recentReviewCount(base.reviews, now)).toBe(2);
    expect(recentReviewCount([{ publishTime: "not a date" }, { publishTime: "2025-01-01T00:00:00Z" }], now)).toBe(0);
    expect(recentReviewCount(null, now)).toBe(0);
  });
});

describe("categoryTier", () => {
  it("ranks call-heavy trades high and solo trades low", () => {
    expect(categoryTier("dental clinic")).toBe("high");
    expect(categoryTier("physiotherapy clinic")).toBe("high");
    expect(categoryTier("chiropractor")).toBe("high");
    expect(categoryTier("medical spa")).toBe("high");
    expect(categoryTier("veterinary clinic")).toBe("high");
    expect(categoryTier("auto repair shop")).toBe("high");
    expect(categoryTier("hair salon")).toBe("high");
    expect(categoryTier("barber shop")).toBe("high");
    expect(categoryTier("tattoo shop")).toBe("high");
    expect(categoryTier("massage therapist")).toBe("low");
    expect(categoryTier("lash and brow studio")).toBe("low");
    expect(categoryTier("dog groomer")).toBe("low");
    expect(categoryTier("cleaning service")).toBe("low");
    expect(categoryTier("landscaping company")).toBe("low");
    expect(categoryTier("nail salon")).toBe("neutral");
    expect(categoryTier("day spa")).toBe("neutral");
    expect(categoryTier("auto detailing")).toBe("neutral");
  });
  it("reads the Google primaryType with underscores", () => {
    expect(categoryTier("", "beauty_salon")).toBe("high");
    expect(categoryTier("", "hair_salon")).toBe("high");
    expect(categoryTier("", "nail_salon")).toBe("neutral");
  });
});

describe("isKnownBrand", () => {
  it("matches known chains by name", () => {
    expect(isKnownBrand("Supercuts Marlborough")).toBe(true);
    expect(isKnownBrand("Kal Tire South")).toBe(true);
    expect(isKnownBrand("Ridgeway Dental")).toBe(false);
  });
});

describe("placesDrop", () => {
  it("keeps a good storefront", () => {
    expect(placesDrop(base)).toBeNull();
  });
  it("drops each hard rule", () => {
    expect(placesDrop({ ...base, pureServiceAreaBusiness: true })).toContain("service-area");
    expect(placesDrop({ ...base, address: "Calgary, AB" })).toContain("street number");
    expect(placesDrop({ ...base, businessStatus: "CLOSED_TEMPORARILY" })).toContain("operational");
    expect(placesDrop({ ...base, openingPeriods: null })).toContain("opening hours");
    expect(placesDrop({ ...base, reviewCount: 12 })).toContain("reviews");
    expect(placesDrop({ ...base, rating: 3.8 })).toContain("Rating");
    expect(placesDrop({ ...base, reviewCount: 900 })).toContain("Chain");
    expect(placesDrop({ ...base, knownBrand: true })).toContain("Chain");
  });
});

describe("leadFit", () => {
  it("scores a busy, storefront, multi-staff clinic high, with reasons", () => {
    const r = leadFit(base, busySite, now);
    expect(r.fit).toBe(98);
    expect(r.reasons.join(" ")).toContain("Storefront");
    expect(r.reasons.join(" ")).toContain("230 reviews");
    expect(r.reasons.join(" ")).toContain("staff or team named");
    expect(r.reasons.join(" ")).toContain("open 6 days");
    expect(r.reasons.join(" ")).toContain("call-heavy category");
  });

  it("drops a no-website business unless it is big enough", () => {
    expect(leadFit({ ...base, reviewCount: 100 }, { verdict: "none", staffNamed: false }, now).fit).toBe(0);
    const kept = leadFit({ ...base, reviewCount: 160 }, { verdict: "none", staffNamed: false }, now);
    expect(kept.fit).toBeGreaterThan(0);
  });

  it("keeps a social-only listing only when it is big", () => {
    expect(leadFit(base, { verdict: "social_only", staffNamed: false }, now).fit).toBeGreaterThan(0);
    expect(leadFit({ ...base, reviewCount: 90 }, { verdict: "social_only", staffNamed: false }, now).fit).toBe(0);
  });

  it("scores a small, one-person salon below the fit floor", () => {
    const smallSalon: FitPlaceInput = {
      ...base,
      name: "Katie's Cuts",
      category: "hair salon",
      rating: 4.3,
      reviewCount: 60,
      photoCount: 5,
      openingPeriods: [
        { open: { day: 1, hour: 10 }, close: { day: 1, hour: 18 } },
        { open: { day: 2, hour: 10 }, close: { day: 2, hour: 18 } },
        { open: { day: 3, hour: 10 }, close: { day: 3, hour: 18 } },
        { open: { day: 4, hour: 10 }, close: { day: 4, hour: 18 } },
        { open: { day: 5, hour: 10 }, close: { day: 5, hour: 18 } },
      ],
      reviews: [],
    };
    const r = leadFit(smallSalon, { verdict: "outdated", staffNamed: false }, now);
    expect(r.fit).toBeLessThan(FIT_MIN);
  });

  it("scores a lower-priority trade below an equivalent call-heavy one", () => {
    const massage = leadFit({ ...base, category: "massage therapist", primaryType: "massage" }, busySite, now);
    const dental = leadFit(base, busySite, now);
    expect(massage.fit).toBeLessThan(dental.fit);
    expect(massage.reasons.join(" ")).toContain("lower-priority category");
  });

  it("clamps at 100", () => {
    const maxed = leadFit({ ...base, reviewCount: 800, rating: 5.0 }, busySite, now);
    expect(maxed.fit).toBeLessThanOrEqual(100);
  });
});
