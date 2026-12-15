import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as book } from "@/app/api/book/route";
import { POST as cron } from "@/app/api/cron/reminders/route";
import { bookingRepoAvailable, getBookingRepo, readShopBusy } from "@/lib/booking/get-repo";
import { createMemoryRepo, getDevBookingRepo } from "@/lib/booking/save";
import { createFakeSmsSender } from "@/lib/booking/texts";
import { getSite } from "@/lib/site/get-site";
import { addDays, localNow } from "@/lib/time/local";

const h = vi.hoisted(() => ({ repo: null as unknown, sender: null as unknown }));

// The "database" repository is an in-memory stand-in and the sender is fake: no network.
vi.mock("@/lib/booking/repo-supabase", () => ({ createSupabaseRepo: () => h.repo }));
vi.mock("@/lib/booking/sms-store", async () => {
  const { createMemorySmsStore } = await import("@/lib/booking/texts");
  const store = createMemorySmsStore();
  return { getSmsStore: () => store, smsStoreAvailable: () => true };
});
vi.mock("@/lib/booking/texts", async (load) => ({
  ...(await load<typeof import("@/lib/booking/texts")>()),
  createTwilioBookingSender: () => h.sender,
  bookingTextsEnabled: () => true,
}));
// No saved booking settings (WEB-089 step 6a): the shop is its site config.
vi.mock("@/lib/booking/settings-store", async () => {
  const { getSite } = await import("@/lib/site/get-site");
  return { getBookingSite: getSite, getBookingSiteOrBase: getSite };
});
vi.mock("@/lib/demo-shop/service",() => ({ runReminders: async () => ({}) }));

let repo: ReturnType<typeof createMemoryRepo>;
let sender: ReturnType<typeof createFakeSmsSender>;

beforeEach(() => {
  // A fixed clock: Fri 11 Dec 2026, when the next two tries (Sun, Mon) are both closed days.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-11T10:00:00-07:00"));
  repo = createMemoryRepo();
  sender = createFakeSmsSender();
  h.repo = repo;
  h.sender = sender;
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
  vi.stubEnv("CRON_SECRET", "s3cret");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

/** Books noon on the first day in the next week or so that the shop accepts. */
async function bookNoon(ip: string, key: string) {
  const site = (await getSite("royal-fades"))!;
  const today = localNow(site.timezone, new Date()).date;
  for (let d = 2; d <= 10; d++) {
    const body = {
      slug: site.slug,
      serviceId: site.services[0].id,
      staffId: "any",
      date: addDays(today, d),
      startMinutes: 12 * 60,
      name: "Test Person",
      // One number per day tried: a closed day's 409 still counts against the per-phone limit.
      phone: `403-455-01${40 + d}`,
      email: "",
      smsConsent: { given: true, version: "v1", at: new Date().toISOString(), locale: "en" },
      idempotencyKey: key,
    };
    const res = await book(
      new NextRequest("http://localhost/api/book", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify(body),
      }),
    );
    if (res.status !== 409) return { res, site, date: body.date };
  }
  throw new Error("no open day found");
}

describe("booking routes use the real repository in production", () => {
  it("picks the database repo only with the flag and Supabase env", () => {
    expect(getBookingRepo()).toBe(repo);
    vi.stubEnv("BOOKING_SAVE_ENABLED", "");
    expect(getBookingRepo()).toBe(getDevBookingRepo());
    expect(bookingRepoAvailable()).toBe(false);
  });

  it("flag off: 503 and nothing saved or sent", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "");
    const { res } = await bookNoon("3.3.3.1", "off");
    expect(res.status).toBe(503);
    expect(repo.all()).toHaveLength(0);
    expect(sender.sent).toHaveLength(0);
  });

  it("flag on: saves, texts the confirmation once, and shows the time as busy", async () => {
    const first = await bookNoon("3.3.3.2", "tap");
    expect(first.res.status).toBe(200);
    const again = await bookNoon("3.3.3.2", "tap");
    expect((await again.res.json()).duplicate).toBe(true);
    expect(repo.all()).toHaveLength(1);
    expect(sender.sent).toHaveLength(1);
    const busy = await readShopBusy(first.site);
    expect(Object.keys(busy[first.date])).toEqual([repo.all()[0].staffId]);
  });

  it("a failed busy read leaves the page usable", async () => {
    h.repo = { busyFor: () => Promise.reject(new Error("down")) };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await readShopBusy((await getSite("royal-fades"))!)).toEqual({});
    log.mockRestore();
  });

  it("the reminders run reads the database repo", async () => {
    const list = vi.spyOn(repo, "listActive");
    const res = await cron(
      new NextRequest("http://localhost/api/cron/reminders", {
        method: "POST",
        headers: { authorization: "Bearer s3cret" },
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).booking).toBeDefined();
    expect(list).toHaveBeenCalled();
  });
});
