import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as manageGet, POST as managePost } from "@/app/api/m/[token]/route";
import { cancelBooking, getManageView, moveBooking } from "@/lib/booking/manage";
import { createMemoryRepo, getDevBookingRepo, resetDevBookingRepo, saveBooking } from "@/lib/booking/save";
import { resetCapLedger } from "@/lib/booking/sms-cap";
import { buildSmsConsent } from "@/lib/booking/sms-consent";
import { createFakeSmsSender, createMemorySmsStore, resetDevSmsStore } from "@/lib/booking/texts";
import { isEmbedPath } from "@/lib/embed-path";
import { PRIVATE_DISALLOW } from "@/lib/seo";
import { getSite } from "@/lib/site/get-site";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;
const TUE = "2026-12-01";
const NOW = new Date("2026-11-30T19:00:00Z"); // Mon Nov 30, 12:00 PM MST

const site: TenantSite = {
  slug: "manage-shop",
  name: "Manage Shop",
  wordmark: "Manage",
  kind: "barbershop",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: false,
  hours: [{ weekday: 2, open: h(9), close: h(18) }],
  closedDates: [],
  services: [{ id: "fade", name: "Fade", durationMin: 45, bufferMin: 0, priceCents: 4000 }],
  staff: [{ id: "a", name: "Ana", role: "Barber", serviceIds: ["fade"] }],
  content: {
    version: 1,
    hero: { headline: "", subheadline: "", ctaLabel: "" },
    about: { body: "" },
    reviews: { items: [] },
    faq: { items: [] },
    contact: { address: "", phone: "(403) 455-0100", mapQuery: "" },
  },
};

const getTestSite = async (slug: string) => (slug === site.slug ? site : null);

afterEach(() => {
  vi.unstubAllEnvs();
  resetDevBookingRepo();
  resetDevSmsStore();
  resetCapLedger();
});

describe("manage booking logic (view, move with resolveSlot, cancel)", () => {
  it("refuses the 4th move in 24 h and leaves the booking and phone alone", async () => {
    const repo = createMemoryRepo();
    const sender = createFakeSmsSender({ now: () => NOW });
    await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tokcap", newId: () => "idcap" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam Singh",
        phone: "+14034550199",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );
    const deps = { repo, smsStore: createMemorySmsStore(), sender, getSite: getTestSite, now: () => NOW };
    const move = (startMinutes: number) => moveBooking(deps, { token: "tokcap", date: TUE, startMinutes });

    for (const start of [h(10), h(11), h(12)]) expect((await move(start)).ok).toBe(true);
    expect(await move(h(13))).toEqual({ ok: false, error: "too_many" });
    expect((await repo.findByToken("tokcap"))?.startMin).toBe(h(12));
    expect(sender.sent).toHaveLength(3);
  });

  it("loads the booking view without leaking personal data and allows shifting into an adjacent slot", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender({ now: () => NOW });

    const saved = await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam Singh",
        phone: "+14034550199",
        email: "sam@example.com",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );
    expect(saved.ok).toBe(true);

    const view = await getManageView({ repo, getSite: getTestSite, now: () => NOW }, "tok1");
    expect(view).not.toBeNull();
    expect(view?.shopName).toBe("Manage Shop");
    expect(view?.status).toBe("booked");
    // Phone/email/consent are never included in ManageViewData
    expect(JSON.stringify(view)).not.toContain("4034550199");
    expect(JSON.stringify(view)).not.toContain("sam@example.com");

    // Moving from 14:00 to 14:15 succeeds because our own booking is excluded from busyFor
    const moved = await moveBooking(
      { repo, smsStore, sender, getSite: getTestSite, now: () => NOW, appUrl: "https://bookfront.ca" },
      { token: "tok1", date: TUE, startMinutes: h(14, 15) },
    );
    expect(moved.ok).toBe(true);
    if (!moved.ok) return;
    expect(moved.booking.startMin).toBe(h(14, 15));
    expect(moved.texted).toBe(true);
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].body).toContain("Bookfront for Manage Shop:");
    expect(sender.sent[0].body).toContain("moved to");
    expect(sender.sent[0].body).toContain("bookfront.ca/m/tok1");
  });

  it("re-checks with resolveSlot on move and rejects overlapping or off-grid slots", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender({ now: () => NOW });

    await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam One",
        phone: "+14034550111",
        email: "",
        smsConsent: { given: false },
      },
    );
    await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tok2", newId: () => "id2" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(16),
        name: "Sam Two",
        phone: "+14034550222",
        email: "",
        smsConsent: { given: false },
      },
    );

    const deps = { repo, smsStore, sender, getSite: getTestSite, now: () => NOW };
    // Overlaps booking 2 (16:00..16:45)
    expect(await moveBooking(deps, { token: "tok1", date: TUE, startMinutes: h(15, 30) })).toEqual({
      ok: false,
      error: "slot_taken",
    });
    // Off 15-min grid
    expect(await moveBooking(deps, { token: "tok1", date: TUE, startMinutes: h(10, 7) })).toEqual({
      ok: false,
      error: "slot_taken",
    });
    // Runs past 18:00 closing
    expect(await moveBooking(deps, { token: "tok1", date: TUE, startMinutes: h(17, 30) })).toEqual({
      ok: false,
      error: "slot_taken",
    });
    // Valid move with no consent -> succeeds without texting
    const ok = await moveBooking(deps, { token: "tok1", date: TUE, startMinutes: h(10) });
    expect(ok.ok && !ok.texted).toBe(true);
    expect(sender.sent).toHaveLength(0);
  });

  it("cancels a booking, frees its slot, sends cancel text once, and refuses moves after cancel", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender({ now: () => NOW });

    await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam Singh",
        phone: "+14034550199",
        email: "",
        smsConsent: buildSmsConsent(true, "fr", NOW),
      },
    );

    const deps = { repo, smsStore, sender, getSite: getTestSite, now: () => NOW };
    const cancelled = await cancelBooking(deps, { token: "tok1" });
    expect(cancelled.ok && !cancelled.alreadyCancelled && cancelled.texted).toBe(true);
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].body).toContain("annulé");

    // Second cancel is idempotent and does not text again
    const again = await cancelBooking(deps, { token: "tok1" });
    expect(again.ok && again.alreadyCancelled && !again.texted).toBe(true);
    expect(sender.sent).toHaveLength(1);

    // Moving a cancelled booking is refused
    expect(await moveBooking(deps, { token: "tok1", date: TUE, startMinutes: h(15) })).toEqual({
      ok: false,
      error: "closed",
    });

    // The freed 14:00 slot can now be booked by someone else
    const rebooked = await saveBooking(
      { repo, getSite: getTestSite, now: () => NOW, newToken: () => "tok2", newId: () => "id2" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Alex Lee",
        phone: "+14034550333",
        email: "",
        smsConsent: { given: false },
      },
    );
    expect(rebooked.ok).toBe(true);
  });
});

describe("/m/<token> privacy & API route", () => {
  it("excludes /m/* from cookie banner, GA, Meta Pixel, and robots indexing", () => {
    expect(isEmbedPath("/m/x7k2p")).toBe(true);
    expect(isEmbedPath("/m")).toBe(true);
    expect(isEmbedPath("/messaging")).toBe(false);
    expect(PRIVATE_DISALLOW).toContain("/m/");
  });

  it("/api/m/[token] stays disabled (503) when flag is off or in production, and works in dev with flag on", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "");
    const reqOff = new NextRequest("http://localhost/api/m/tok1");
    expect((await manageGet(reqOff, { params: Promise.resolve({ token: "tok1" }) })).status).toBe(503);

    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    vi.stubEnv("NODE_ENV", "production");
    expect((await manageGet(reqOff, { params: Promise.resolve({ token: "tok1" }) })).status).toBe(503);

    vi.stubEnv("NODE_ENV", "test");
    const royal = await getSite("royal-fades");
    expect(royal).not.toBeNull();
    if (!royal) return;

    // Pick a future open day for royal-fades
    const now = new Date();
    const repo = getDevBookingRepo();
    let bookedDate = "";
    let bookedMin = 0;
    for (let d = 1; d <= 10 && !bookedDate; d++) {
      const cand = new Date(now.getTime() + d * 86_400_000).toISOString().slice(0, 10);
      const res = await saveBooking(
        { repo, getSite, now: () => now, newToken: () => "devtok1", newId: () => "devid1" },
        {
          slug: royal.slug,
          serviceId: royal.services[0].id,
          staffId: "any",
          date: cand,
          startMinutes: 12 * 60,
          name: "Test Client",
          phone: "+14034550999",
          email: "",
          smsConsent: { given: false },
        },
      );
      if (res.ok) {
        bookedDate = cand;
        bookedMin = 12 * 60;
      }
    }
    expect(bookedDate).not.toBe("");

    const getRes = await manageGet(new NextRequest("http://localhost/api/m/devtok1"), {
      params: Promise.resolve({ token: "devtok1" }),
    });
    expect(getRes.status).toBe(200);
    const view = await getRes.json();
    expect(view.token).toBe("devtok1");
    expect(view.startMinutes).toBe(bookedMin);

    // Cancel via POST
    const cancelRes = await managePost(
      new NextRequest("http://localhost/api/m/devtok1", {
        method: "POST",
        headers: { "content-type": "application/json", "cf-connecting-ip": "5.5.5.5" },
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: Promise.resolve({ token: "devtok1" }) },
    );
    expect(cancelRes.status).toBe(200);
    expect(await cancelRes.json()).toMatchObject({ ok: true, status: "cancelled" });
  });
});
