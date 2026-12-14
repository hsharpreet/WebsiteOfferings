import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/book/route";
import { bookingOpen } from "@/lib/booking/open";
import { createMemoryRepo, saveBooking } from "@/lib/booking/save";
import { claimShopBooking, createCapLedger } from "@/lib/booking/sms-cap";
import { getSite } from "@/lib/site/get-site";

const site = async (slug: string) => (await getSite(slug))!;
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 11, 17) + minutes * 60_000);

afterEach(() => vi.unstubAllEnvs());

describe("which shops can be booked (M2)", () => {
  it.each(["localhost:3000", "bookfront-test.truagenticai.com"])("demo shops are bookable on %s", async (host) => {
    expect(bookingOpen(await site("northline"), host, {})).toBe(true);
    expect(bookingOpen(await site("royal-fades"), host, {})).toBe(true);
  });

  it("on the live site only a real shop with the flag is bookable", async () => {
    const demo = await site("northline");
    // Royal Fades is a demo now (P12), so treat it as a real shop here.
    const shop = { ...(await site("royal-fades")), isDemo: false };
    expect(bookingOpen(demo, "bookfront.ca", {})).toBe(false);
    expect(bookingOpen({ ...demo, onlineBooking: true }, "bookfront.ca", {})).toBe(false);
    expect(bookingOpen(shop, "bookfront.ca", {})).toBe(false);
    expect(bookingOpen({ ...shop, onlineBooking: true }, "bookfront.ca", {})).toBe(true);
  });

  it("a faked localhost header does not open the live deploy", async () => {
    const env = { NEXT_PUBLIC_APP_URL: "https://bookfront.ca" };
    expect(bookingOpen(await site("northline"), "localhost", env)).toBe(false);
  });

  it("a shop without booking is never bookable", async () => {
    expect(bookingOpen(await site("paws-pantry"), "localhost", {})).toBe(false);
  });

  it("/api/book answers 503 for a demo shop on the live host", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    const res = await POST(
      new NextRequest("https://bookfront.ca/api/book", {
        method: "POST",
        headers: { host: "bookfront.ca", "x-forwarded-for": "7.7.7.7" },
        body: JSON.stringify({ slug: "northline" }),
      }),
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "disabled" });
  });
});

describe("new bookings per shop per hour (M2)", () => {
  it("allows 20, refuses the 21st, leaves other shops alone and opens again after an hour", async () => {
    const ledger = createCapLedger();
    for (let i = 0; i < 20; i++) expect(await claimShopBooking("a", at(0), ledger)).toBe(true);
    expect(await claimShopBooking("a", at(59), ledger)).toBe(false);
    expect(await claimShopBooking("b", at(59), ledger)).toBe(true);
    expect(await claimShopBooking("a", at(60), ledger)).toBe(true);
  });

  it("saves nothing once the shop is over its cap", async () => {
    const repo = createMemoryRepo();
    const shop = await site("royal-fades");
    const result = await saveBooking(
      { repo, getSite, now: () => at(0), claimNewBooking: async () => false },
      {
        slug: shop.slug,
        serviceId: shop.services[0].id,
        staffId: "any",
        date: "2026-12-15",
        startMinutes: 12 * 60,
        name: "Test Person",
        phone: "403-455-0142",
      },
    );
    expect(result).toEqual({ ok: false, error: "too_many" });
    expect(repo.all()).toHaveLength(0);
  });
});
