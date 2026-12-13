import { describe, expect, it } from "vitest";
import { bundleSavings } from "@/lib/bundle-savings";
import { computeQuote, PROMO_CODES } from "@/lib/pricing";

const both = { plan: "website" as const, addons: [] as string[], delivery: "standard" as const, domain: "subdomain" as const, code: "" };

describe("bundleSavings", () => {
  it("is zero without a bundle (Website alone)", () => {
    const q = computeQuote({ ...both, plan: "website_basic" });
    expect(bundleSavings(q)).toEqual({ setup: 0, monthly: 0 });
  });

  it("takes 10% of the list price for Website + Booking with no code", () => {
    const q = computeQuote(both);
    const s = bundleSavings(q);
    expect(q.bundle).toBe(true);
    // The list is $800 setup and $90/mo (docs/06): the bundle takes 10% off both.
    expect(s.setup).toBeCloseTo(80, 1);
    expect(s.monthly).toBeCloseTo(9, 1);
  });

  it("applies after the code: 10% of the CHRISTMAS50 price", () => {
    const q = computeQuote({ ...both, code: PROMO_CODES.monthly });
    const s = bundleSavings(q);
    expect(s.setup).toBeCloseTo(40, 1);
    expect(s.monthly).toBeCloseTo(4.5, 1);
  });
});
