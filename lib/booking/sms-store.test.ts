import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as inboundPost } from "@/app/api/sms/booking/route";
import { buildSmsConsent } from "@/lib/booking/sms-consent";
import { createSupabaseSmsStore, smsStoreAvailable } from "@/lib/booking/sms-store";
import { createFakeSmsSender, createMemorySmsStore, sendBookingText } from "@/lib/booking/texts";

const PHONE = "+14035550123";
const SHARED = "+18889988266";
const SHOP_LINE = "+15875550111";
const AT = "2026-12-10T12:00:00.000Z";

/** Records every request and answers with `reply`. No network. */
function mockDb(reply: unknown = [], status = 200) {
  const calls: { url: string; method: string; body: string; prefer: string }[] = [];
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key");
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({
      url: decodeURIComponent(url),
      method: String(init.method),
      body: String(init.body ?? ""),
      prefer: (init.headers as Record<string, string>).Prefer ?? "",
    });
    return new Response(JSON.stringify(reply), { status });
  });
  return calls;
}

const booking = {
  token: "tok",
  date: "2026-12-15",
  startMin: 600,
  durationMin: 45,
  phone: PHONE,
  smsConsent: buildSmsConsent(true, "en", new Date(AT)),
  status: "booked" as const,
};
const args = { booking, kind: "confirmation" as const, shopName: "Northline", serviceName: "Cut", timeZone: "America/Edmonton" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Supabase booking SMS store", () => {
  it("saves STOP under the shared line + client phone", async () => {
    const calls = mockDb();
    await createSupabaseSmsStore().setOptOut(PHONE, true, AT);
    expect(calls[0].method).toBe("POST");
    expect(calls[0].url).toContain("booking_sms_optouts?on_conflict=shop_line,client_phone");
    expect(JSON.parse(calls[0].body)).toEqual({ shop_line: SHARED, client_phone: PHONE, opted_out_at: AT });
  });

  it("START deletes only that line + phone", async () => {
    const calls = mockDb();
    await createSupabaseSmsStore().setOptOut(PHONE, false, AT, SHOP_LINE);
    expect(calls[0].method).toBe("DELETE");
    expect(calls[0].url).toContain(`shop_line=eq.${SHOP_LINE}&client_phone=eq.${PHONE}`);
  });

  it("checks the sending line and the shared line", async () => {
    const calls = mockDb([{ count: 1 }]);
    expect(await createSupabaseSmsStore().isOptedOut(PHONE, SHOP_LINE)).toBe(true);
    expect(calls[0].url).toContain(`shop_line=in.(${SHOP_LINE},${SHARED})`);
  });

  it("upserts and reads back a pending reply", async () => {
    const calls = mockDb([{ options: [], locale: "fr", created_at: AT, expires_at: AT }]);
    const store = createSupabaseSmsStore();
    await store.setPendingConfirm({ phone: PHONE, options: [], locale: "fr", createdAt: AT, expiresAt: AT });
    expect(calls[0].prefer).toContain("merge-duplicates");
    expect(await store.getPendingConfirm(PHONE)).toEqual({
      phone: PHONE,
      options: [],
      locale: "fr",
      createdAt: AT,
      expiresAt: AT,
    });
  });

  it("sends nothing when the opt-out check fails", async () => {
    mockDb({ message: "relation does not exist" }, 404);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sender = createFakeSmsSender();
    const out = await sendBookingText({ sender, smsStore: createSupabaseSmsStore() }, args);
    expect(out).toEqual({ sent: false, reason: "optout_unknown" });
    expect(sender.sent).toHaveLength(0);
  });
});

describe("opt-out lines", () => {
  it("STOP on the shared number blocks a shop's own line too", async () => {
    const smsStore = createMemorySmsStore();
    await smsStore.setOptOut(PHONE, true, AT);
    const sender = createFakeSmsSender();
    const out = await sendBookingText({ sender, smsStore }, { ...args, from: SHOP_LINE });
    expect(out).toEqual({ sent: false, reason: "opted_out" });
  });

  it("STOP on a shop's line blocks that line only", async () => {
    const smsStore = createMemorySmsStore();
    await smsStore.setOptOut(PHONE, true, AT, SHOP_LINE);
    expect(await smsStore.isOptedOut(PHONE, SHOP_LINE)).toBe(true);
    expect(await smsStore.isOptedOut(PHONE)).toBe(false);
  });
});

describe("/api/sms/booking in production", () => {
  const post = () =>
    inboundPost(
      new NextRequest("http://localhost/api/sms/booking", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ From: PHONE, Body: "STOP" }).toString(),
      }),
    );
  const production = () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BOOKING_TEXTS_ENABLED", "1");
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "tok");
  };

  it("is 503 without a database", async () => {
    production();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(smsStoreAvailable()).toBe(false);
    expect((await post()).status).toBe(503);
  });

  it("is open with a database: an unsigned request reaches the signature check", async () => {
    production();
    mockDb();
    expect((await post()).status).toBe(403);
  });
});
