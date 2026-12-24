import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-032: the checkout route's checks against Stripe and its input validation. Stripe is mocked. */
const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  expire: vi.fn(async () => ({})),
  retrievePriceCached: vi.fn(),
}));
vi.mock("@/lib/stripe", () => ({
  isStripeConfigured: () => true,
  getStripe: () => ({ checkout: { sessions: { create: mocks.create, expire: mocks.expire } } }),
  retrievePriceCached: mocks.retrievePriceCached,
}));
vi.mock("@/lib/db", () => ({ isDbConfigured: () => false, dbCount: vi.fn() }));

import { POST } from "@/app/api/checkout/route";
import { CHRISTMAS_ENDS_MS, PROMO_CODES } from "@/lib/pricing";

const PRICES: Record<string, number> = {
  STRIPE_PRICE_MONTHLY: 5000, STRIPE_PRICE_MONTHLY_BASIC: 4000, STRIPE_PRICE_AI_RECEPTIONIST: 40000,
  STRIPE_PRICE_AI_PREMIUM: 4900, STRIPE_PRICE_MANAGED_DOMAIN: 500,
  STRIPE_PRICE_ANIMATED: 1000, STRIPE_PRICE_TEAM_MEMBER: 1000, STRIPE_PRICE_AI_BOOKING: 5000,
  STRIPE_PRICE_MONTHLY_BASIC_BUNDLE: 3600, STRIPE_PRICE_MONTHLY_BUNDLE: 4500, STRIPE_PRICE_TEAM_MEMBER_BUNDLE: 900,
};
/** Website + Booking, no code: $720 setup + $81 first month (10% bundle). */
const TODAY = 72000 + 8100;
/** Each env var holds "price_<ENV>" and Stripe answers with these amounts unless a test overrides one. */
let stripeAmounts: Record<string, number>;

const order = {
  plan: "website", businessName: "Northline Barber Co.", businessType: "barbershop", ownerName: "Jordan",
  email: "jordan@example.com", phone: "4035550123", city: "Calgary, AB", addons: [], delivery: "standard",
  teamMembers: 0, languages: ["English", "French"], code: "",
};
let ip = 0;
const call = (body: unknown) =>
  POST(new NextRequest("http://localhost/api/checkout", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-forwarded-for": `203.0.113.${++ip % 250}` },
  }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const [env] of Object.entries(PRICES)) process.env[env] = `price_${env}`;
  process.env.STRIPE_COUPON_CHRISTMAS50 = "coupon_christmas50_12m";
  process.env.NEXT_PUBLIC_APP_URL = "https://app.bookfront.ca";
  stripeAmounts = Object.fromEntries(Object.entries(PRICES).map(([env, cents]) => [`price_${env}`, cents]));
  mocks.retrievePriceCached.mockImplementation(async (id: string) => ({
    unit_amount: stripeAmounts[id], currency: "cad", recurring: { interval: "month", interval_count: 1 },
  }));
  mocks.create.mockImplementation(async () => ({ id: "cs_1", url: "https://checkout.stripe.com/c/cs_1", amount_total: TODAY }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("POST /api/checkout (WEB-032)", () => {
  it("creates the session when every price matches and Stripe's total equals the quote", async () => {
    const res = await call(order);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: "https://checkout.stripe.com/c/cs_1" });
    expect(mocks.create.mock.calls[0][0].success_url).toMatch(/^https:\/\/app\.bookfront\.ca\/request\/success/);
  });

  it("refuses with 501 and names the env var when a Stripe price has the wrong amount, without creating a session", async () => {
    stripeAmounts.price_STRIPE_PRICE_MONTHLY_BUNDLE = 9999;
    const res = await call(order);
    expect(res.status).toBe(501);
    expect(mocks.create).not.toHaveBeenCalled();
    const logged = (console.error as unknown as { mock: { calls: unknown[][] } }).mock.calls.flat().join(" ");
    expect(logged).toContain("STRIPE_PRICE_MONTHLY_BUNDLE");
    expect(logged).not.toContain("jordan@example.com");
  });

  it("checks team members per unit", async () => {
    mocks.create.mockResolvedValue({ id: "cs_2", url: "u", amount_total: TODAY + 3 * 4500 + 3 * 900 });
    expect((await call({ ...order, teamMembers: 3 })).status).toBe(200);
    expect(mocks.retrievePriceCached).toHaveBeenCalledWith("price_STRIPE_PRICE_TEAM_MEMBER_BUNDLE");
  });

  it("expires the session and answers 501 when Stripe's total differs from the quote", async () => {
    mocks.create.mockResolvedValue({ id: "cs_3", url: "u", amount_total: TODAY + 500 });
    const res = await call(order);
    expect(res.status).toBe(501);
    expect(mocks.expire).toHaveBeenCalledWith("cs_3");
  });

  it("allows a one-cent rounding difference", async () => {
    mocks.create.mockResolvedValue({ id: "cs_4", url: "u", amount_total: TODAY + 1 });
    expect((await call(order)).status).toBe(200);
    expect(mocks.expire).not.toHaveBeenCalled();
  });

  it("refuses when the AI price is missing instead of leaving the paid item out", async () => {
    delete process.env.STRIPE_PRICE_AI_RECEPTIONIST;
    expect((await call({ ...order, addons: ["ai_receptionist"] })).status).toBe(501);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("rejects a non-string code and bad plan, delivery, domain, text and language values with 400", async () => {
    const bad: Record<string, unknown>[] = [
      { code: 123 }, { code: ["CHRISTMAS"] }, { plan: "enterprise" }, { plan: undefined }, { delivery: "tomorrow" },
      { domain: "stolen" }, { ownerName: "x".repeat(201) }, { city: 42 }, { referrer: { a: 1 } }, { notes: "n".repeat(1001) },
      { languages: ["English", "<script>"] }, { languages: ["English", "French", "Spanish", "Punjabi", "German"] }, { languages: "English" },
      { smsOptIn: "yes" }, { addons: Array(11).fill("animated") },
    ];
    for (const patch of bad) {
      const res = await call({ ...order, ...patch });
      expect(res.status, JSON.stringify(patch).slice(0, 60)).toBe(400);
    }
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("accepts a typed 'Other' language", async () => {
    expect((await call({ ...order, languages: ["English", "Punjabi"] })).status).toBe(200);
  });

  it("WEB-053: accepts the 3-step sign-up payload without businessType, city or languages", async () => {
    const slim = {
      plan: "website",
      businessName: "Northline Barber Co.",
      ownerName: "Jordan",
      email: "jordan@example.com",
      phone: "4035550123",
      smsOptIn: false,
      addons: [],
      delivery: "standard",
      domain: "subdomain",
      teamMembers: 0,
      code: "",
    };
    const res = await call(slim);
    expect(res.status).toBe(200);
    expect(mocks.create.mock.calls[0][0].metadata?.business_name).toBe("Northline Barber Co.");
    expect(mocks.create.mock.calls[0][0].metadata?.business_type).toBe("");
    expect(mocks.create.mock.calls[0][0].metadata?.sms_opt_in).toBe("no");
    expect((await call({ ...slim, businessType: 42 })).status).toBe(400);
    expect((await call({ ...slim, businessType: "x".repeat(61) })).status).toBe(400);
  });

  it("in production, refuses (501) without NEXT_PUBLIC_APP_URL instead of trusting the request host", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.NEXT_PUBLIC_APP_URL;
    expect((await call(order)).status).toBe(501);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("with CHRISTMAS: sets expires_at and skips the no-code total check", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 19, 18), toFake: ["Date"] });
    try {
      mocks.create.mockResolvedValue({ id: "cs_5", url: "u", amount_total: 1 });
      expect((await call({ ...order, code: "christmas" })).status).toBe(200);
      expect(mocks.create.mock.calls[0][0].expires_at).toBe(Date.UTC(2026, 10, 20, 18) / 1000);
    } finally {
      vi.useRealTimers();
    }
  });

  it("with CHRISTMAS in its last half hour: refuses the code (409)", async () => {
    vi.useFakeTimers({ now: CHRISTMAS_ENDS_MS - 15 * 60 * 1000, toFake: ["Date"] });
    try {
      const res = await call({ ...order, code: "CHRISTMAS" });
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "offer_ended" });
      expect(mocks.create).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("after 31 Jan 2027 23:59:59 Edmonton, ignores CHRISTMAS and does not call Stripe", async () => {
    vi.useFakeTimers({ now: CHRISTMAS_ENDS_MS, toFake: ["Date"] });
    try {
      const res = await call({ ...order, code: "christmas" });
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "code_ended" });
      expect(mocks.create).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("after the end, a code that is not CHRISTMAS still checks out with no discount", async () => {
    vi.useFakeTimers({ now: CHRISTMAS_ENDS_MS, toFake: ["Date"] });
    try {
      mocks.create.mockResolvedValue({ id: "cs_6", url: "u", amount_total: TODAY });
      const res = await call({ ...order, code: "HELLO" });
      expect(res.status).toBe(200);
      expect(mocks.create.mock.calls[0][0].metadata?.christmas).toBe("no");
    } finally {
      vi.useRealTimers();
    }
  });

  it("with CHRISTMAS50: attaches the 50% coupon, checks today's total, and refuses 501 when the coupon env is unset", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 19, 18), toFake: ["Date"] });
    try {
      mocks.create.mockResolvedValue({ id: "cs_50", url: "u50", amount_total: 36000 + 4050 });
      const ok = await call({ ...order, code: "christmas50" });
      expect(ok.status).toBe(200);
      expect(mocks.create.mock.calls[0][0].discounts).toEqual([{ coupon: "coupon_christmas50_12m" }]);
      expect(mocks.create.mock.calls[0][0].metadata?.promo_code).toBe(PROMO_CODES.monthly);
      expect(mocks.create.mock.calls[0][0].metadata?.billing_mode).toBe("monthly");

      // Mismatched total (e.g. coupon double-discounted setup) is caught and expired.
      mocks.create.mockResolvedValue({ id: "cs_50_bad", url: "u50", amount_total: 18000 + 4050 });
      const bad = await call({ ...order, code: "CHRISTMAS50" });
      expect(bad.status).toBe(501);
      expect(mocks.expire).toHaveBeenCalledWith("cs_50_bad");

      // Missing env var refuses with 501 before calling Stripe.
      delete process.env.STRIPE_COUPON_CHRISTMAS50;
      delete process.env.STRIPE_PROMO_CHRISTMAS50;
      mocks.create.mockClear();
      const uncfg = await call({ ...order, code: "CHRISTMAS50" });
      expect(uncfg.status).toBe(501);
      expect(mocks.create).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("with CHRISTMAS60: creates the prepaid-year session like legacy CHRISTMAS", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 10, 19, 18), toFake: ["Date"] });
    try {
      mocks.create.mockResolvedValue({ id: "cs_60", url: "u60", amount_total: 67680 });
      const res = await call({ ...order, code: "christmas60" });
      expect(res.status).toBe(200);
      expect(mocks.create.mock.calls[0][0].metadata?.promo_code).toBe(PROMO_CODES.prepaid);
      expect(mocks.create.mock.calls[0][0].metadata?.prepaid_months).toBe("12");
      // The year is prepaid inline and the bundled prices already carry the 10%: no coupon at all.
      expect(mocks.create.mock.calls[0][0].discounts).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });
});
