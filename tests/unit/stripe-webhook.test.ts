import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-032: the webhook acts only on paid sessions and notifies once per session. No network. */
const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  dbInsertIgnoreCreated: vi.fn(),
  isDbConfigured: vi.fn(() => true),
  sendEmail: vi.fn(async () => true),
}));
vi.mock("@/lib/stripe", () => ({ getStripe: () => ({ webhooks: { constructEvent: mocks.constructEvent } }) }));
vi.mock("@/lib/db", () => ({ dbInsertIgnoreCreated: mocks.dbInsertIgnoreCreated, isDbConfigured: mocks.isDbConfigured }));
vi.mock("@/lib/email", () => ({ sendEmail: mocks.sendEmail, notifyRecipients: () => ["harry@example.com"] }));

import { POST } from "@/app/api/stripe/webhook/route";

const session = (payment_status: string) => ({
  id: "cs_test_1",
  object: "checkout.session",
  created: Date.UTC(2026, 10, 19, 18) / 1000,
  livemode: false,
  amount_total: 112899,
  currency: "cad",
  payment_status,
  customer: "cus_1",
  subscription: "sub_1",
  customer_details: { email: "owner@example.com" },
  metadata: { business_name: "Northline Barber Co.", plan: "website", addons: "", delivery: "standard" },
});
const event = (type: string, payment_status = "paid") => ({ type, data: { object: session(payment_status) } });
const call = () =>
  POST(new NextRequest("http://localhost/api/stripe/webhook", { method: "POST", body: "{}", headers: { "stripe-signature": "t=1,v1=x" } }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.isDbConfigured.mockReturnValue(true);
  mocks.sendEmail.mockResolvedValue(true);
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  delete process.env.SIGNUP_WEBHOOK_URL;
  vi.stubGlobal("fetch", vi.fn(async () => new Response("ok")));
});

describe("Stripe webhook (WEB-032)", () => {
  it("rejects a bad signature", async () => {
    mocks.constructEvent.mockImplementation(() => { throw new Error("bad"); });
    expect((await call()).status).toBe(400);
    expect(mocks.dbInsertIgnoreCreated).not.toHaveBeenCalled();
  });

  it("a paid completed session: saves first, then emails Harry and the customer", async () => {
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed"));
    mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
    const res = await call();
    expect(res.status).toBe(200);
    expect(mocks.dbInsertIgnoreCreated).toHaveBeenCalledOnce();
    expect(mocks.sendEmail).toHaveBeenCalledTimes(2);
    expect(mocks.dbInsertIgnoreCreated.mock.invocationCallOrder[0]).toBeLessThan(mocks.sendEmail.mock.invocationCallOrder[0]);
  });

  it("no_payment_required counts as paid", async () => {
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed", "no_payment_required"));
    mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
    await call();
    expect(mocks.sendEmail).toHaveBeenCalledTimes(2);
  });

  it("an unpaid completed session (delayed payment) does nothing", async () => {
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed", "unpaid"));
    const res = await call();
    expect(res.status).toBe(200);
    expect(mocks.dbInsertIgnoreCreated).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("async_payment_succeeded is handled like a paid completion", async () => {
    mocks.constructEvent.mockReturnValue(event("checkout.session.async_payment_succeeded"));
    mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
    await call();
    expect(mocks.dbInsertIgnoreCreated).toHaveBeenCalledOnce();
    expect(mocks.sendEmail).toHaveBeenCalledTimes(2);
  });

  it("async_payment_failed is logged and ignored", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    mocks.constructEvent.mockReturnValue(event("checkout.session.async_payment_failed", "unpaid"));
    const res = await call();
    expect(res.status).toBe(200);
    expect(warn).toHaveBeenCalled();
    expect(mocks.dbInsertIgnoreCreated).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("a redelivered event (row already there) sends nothing again", async () => {
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed"));
    mocks.dbInsertIgnoreCreated.mockResolvedValue(false);
    const res = await call();
    expect(res.status).toBe(200);
    expect(mocks.sendEmail).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("without a database it still notifies (a missed sale is worse than a second email)", async () => {
    mocks.isDbConfigured.mockReturnValue(false);
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed"));
    await call();
    expect(mocks.dbInsertIgnoreCreated).not.toHaveBeenCalled();
    expect(mocks.sendEmail).toHaveBeenCalledTimes(2);
  });

  describe("thank-you text (WEB-012)", () => {
    const optIn = (v: string) => ({
      type: "checkout.session.completed",
      data: { object: { ...session("paid"), metadata: { ...session("paid").metadata, sms_opt_in: v, phone: "(403) 555-0142" } } },
    });
    const twilioCalls = () => (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.filter((c) => String(c[0]).includes("api.twilio.com"));
    beforeEach(() => {
      process.env.TWILIO_ACCOUNT_SID = "ACtest";
      process.env.TWILIO_AUTH_TOKEN = "tok";
      process.env.TWILIO_FROM_NUMBER = "+18557722650";
    });

    it("opt-in yes sends one text", async () => {
      mocks.constructEvent.mockReturnValue(optIn("yes"));
      mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
      await call();
      await vi.waitFor(() => expect(twilioCalls()).toHaveLength(1));
    });

    it("opt-in no sends none", async () => {
      mocks.constructEvent.mockReturnValue(optIn("no"));
      mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
      await call();
      await new Promise((r) => setTimeout(r, 20));
      expect(twilioCalls()).toHaveLength(0);
    });

    it("a duplicate webhook sends no second text", async () => {
      mocks.constructEvent.mockReturnValue(optIn("yes"));
      mocks.dbInsertIgnoreCreated.mockResolvedValue(false);
      await call();
      await new Promise((r) => setTimeout(r, 20));
      expect(twilioCalls()).toHaveLength(0);
    });

    it("Twilio failing never fails the webhook", async () => {
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("twilio down"); }));
      mocks.constructEvent.mockReturnValue(optIn("yes"));
      mocks.dbInsertIgnoreCreated.mockResolvedValue(true);
      expect((await call()).status).toBe(200);
      err.mockRestore();
    });
  });

  it("answers 500 (so Stripe retries) only when nothing was saved or delivered", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.constructEvent.mockReturnValue(event("checkout.session.completed"));
    mocks.dbInsertIgnoreCreated.mockRejectedValue(new Error("db down"));
    mocks.sendEmail.mockResolvedValue(false);
    expect((await call()).status).toBe(500);
    err.mockRestore();
  });
});
