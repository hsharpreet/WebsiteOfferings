import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/feed/[token]/route";
import { createSupabaseRepo } from "@/lib/booking/repo-supabase";
import { createMemoryRepo, type BookingRecord } from "@/lib/booking/save";
import { buildShopFeed } from "@/lib/calendar/feed";
import { createFeedToken, readFeedToken } from "@/lib/calendar/feed-token";
import type { TenantSite } from "@/lib/site/types";

const fake = vi.hoisted(() => ({ repo: null as unknown, available: true }));

vi.mock("@/lib/booking/get-repo", () => ({
  getBookingRepo: () => fake.repo,
  bookingRepoAvailable: () => fake.available,
}));

const site = {
  slug: "test-shop",
  name: "Test Shop",
  timezone: "America/Edmonton",
  services: [{ id: "cut", name: "Haircut" }],
  staff: [{ id: "sam", name: "Sam" }],
} as unknown as TenantSite;

vi.mock("@/lib/booking/settings-store", () => ({
  getBookingSite: async (slug: string) => (slug === "test-shop" ? site : null),
}));

const SECRET = "test-secret-".padEnd(40, "x");
const env = { CALENDAR_FEED_SECRET: SECRET };

const booking = (over: Partial<BookingRecord> = {}): BookingRecord => ({
  id: "b1",
  token: "manage-token",
  slug: "test-shop",
  serviceId: "cut",
  staffId: "sam",
  date: "2026-12-20",
  startMin: 540,
  durationMin: 30,
  bufferMin: 0,
  name: "Jordan Smith",
  phone: "+17805550100",
  email: "jordan@example.com",
  smsConsent: { given: false },
  idempotencyKey: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  status: "booked",
  ...over,
});

const get = (token: string) =>
  GET(new Request(`https://example.com/api/feed/${token}`), { params: Promise.resolve({ token }) });

const tokenFor = (staffId = "all", version = 1, shop = "test-shop") =>
  createFeedToken({ shop, staffId }, version, env)!;

describe("feed tokens", () => {
  it("round-trips a signed target", () => {
    const token = tokenFor("sam");
    expect(token).toMatch(/^[\w-]+\.[\w-]+$/);
    expect(readFeedToken(token, env)).toEqual({ shop: "test-shop", staffId: "sam", version: 1 });
  });

  it("rejects a changed payload, signature or secret", () => {
    const [payload, signature] = tokenFor("sam").split(".");
    const [otherPayload] = tokenFor("all").split(".");
    expect(readFeedToken(`${otherPayload}.${signature}`, env)).toBeNull();
    expect(readFeedToken(`${payload}.${signature.slice(1)}`, env)).toBeNull();
    expect(readFeedToken(`${payload}.${signature}.x`, env)).toBeNull();
    expect(readFeedToken(payload, env)).toBeNull();
    expect(readFeedToken(tokenFor(), { CALENDAR_FEED_SECRET: "y".repeat(40) })).toBeNull();
  });

  it("makes and reads nothing without a long enough secret", () => {
    for (const bad of [{}, { CALENDAR_FEED_SECRET: "short" }]) {
      expect(createFeedToken({ shop: "test-shop", staffId: "all" }, 1, bad)).toBeNull();
      expect(readFeedToken(tokenFor(), bad)).toBeNull();
    }
  });
});

describe("feed times across DST", () => {
  const starts = (timezone: string, dates: string[]) =>
    buildShopFeed({ ...site, timezone }, dates.map((date) => booking({ date })), "all")
      .split("\r\n")
      .filter((l) => l.startsWith("DTSTART"));

  it("follows spring forward on 8 Mar 2026", () => {
    expect(starts("America/Edmonton", ["2026-03-07", "2026-03-08"])).toEqual([
      "DTSTART:20260307T160000Z",
      "DTSTART:20260308T150000Z",
    ]);
  });

  // America/Denver, not Edmonton: Alberta's own autumn 2026 rule depends on the tz data version.
  it("follows fall back on 1 Nov 2026", () => {
    expect(starts("America/Denver", ["2026-10-31", "2026-11-01"])).toEqual([
      "DTSTART:20261031T150000Z",
      "DTSTART:20261101T160000Z",
    ]);
  });
});

describe("GET /api/feed/[token]", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ now: new Date("2026-12-15T18:00:00Z"), toFake: ["Date"] });
    vi.stubEnv("CALENDAR_FEED_SECRET", SECRET);
    fake.available = true;
    const repo = createMemoryRepo();
    await repo.insert(booking());
    await repo.insert(booking({ id: "b2", staffId: "alex", name: "Riley", startMin: 600 }));
    await repo.insert(booking({ id: "gone", status: "cancelled", startMin: 660 }));
    await repo.insert(booking({ id: "other", slug: "other-shop", startMin: 720 }));
    await repo.insert(booking({ id: "old", date: "2026-11-01" }));
    await repo.insert(booking({ id: "far", date: "2027-07-01" }));
    fake.repo = repo;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  const uids = (body: string) => [...body.matchAll(/UID:(\w+)@/g)].map((m) => m[1]).sort();

  it("serves this shop's active bookings in the window, without contact details", async () => {
    const res = await get(`${tokenFor()}.ics`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    const body = await res.text();
    expect(uids(body)).toEqual(["b1", "b2"]);
    expect(body).toContain("SUMMARY:Haircut - Jordan\r\n");
    expect(body).toContain("LOCATION:Test Shop");
    expect(body).not.toMatch(/Smith|7805550100|example\.com|manage-token/);
  });

  it("limits a staff link to that person, with or without .ics", async () => {
    expect(uids(await (await get(tokenFor("sam"))).text())).toEqual(["b1"]);
  });

  it("turns off the link of someone no longer on the staff list", async () => {
    expect((await get(tokenFor("alex"))).status).toBe(404);
  });

  it("drops an email or phone number typed as the name", () => {
    const body = buildShopFeed(site, [booking({ name: "a@b.ca" }), booking({ name: "780-555-0100" })], "all");
    expect(body.match(/SUMMARY:Haircut - Client/g)).toHaveLength(2);
  });

  it("scopes the database query to the shop, dates, status and person", async () => {
    const select = vi.fn().mockResolvedValue([]);
    const db = { select, insert: vi.fn(), update: vi.fn() };
    const repo = createSupabaseRepo({ timezoneFor: async () => "America/Edmonton", db });
    await repo.listForShop("test-shop", "2026-11-15", "2027-06-13", "sam");
    expect(select.mock.calls[0][1]).toContain(
      "slug=eq.test-shop&status=neq.cancelled&booking_date=gte.2026-11-15&booking_date=lte.2027-06-13&staff_id=eq.sam&",
    );
  });

  it("answers the same 404 for every kind of bad token", async () => {
    for (const bad of ["nonsense", `${tokenFor()}x`, tokenFor("all", 2), tokenFor("all", 1, "no-such-shop")]) {
      const res = await get(bad);
      expect(res.status).toBe(404);
      expect(await res.text()).toBe("Not found");
    }
  });

  it("answers 503 without a secret or a booking store", async () => {
    vi.stubEnv("CALENDAR_FEED_SECRET", "");
    expect((await get(tokenFor())).status).toBe(503);
    vi.stubEnv("CALENDAR_FEED_SECRET", SECRET);
    fake.available = false;
    expect((await get(tokenFor())).status).toBe(503);
  });

  it("answers 503, not an empty calendar, when the read fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fake.repo = { listForShop: async () => Promise.reject(new Error("db down")) };
    expect((await get(tokenFor())).status).toBe(503);
  });
});
