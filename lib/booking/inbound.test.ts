import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as inboundPost } from "@/app/api/sms/booking/route";
import { classifyBookingInbound, handleBookingInbound } from "@/lib/booking/inbound";
import { createMemoryRepo, saveBooking } from "@/lib/booking/save";
import {
  BOOKING_SMS_HELP_REPLY,
  BOOKING_SMS_START_REPLY,
  BOOKING_SMS_STOP_REPLY,
  buildSmsConsent,
} from "@/lib/booking/sms-consent";
import { createFakeSmsSender, createMemorySmsStore, sendBookingText } from "@/lib/booking/texts";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;
const NOW = new Date("2026-11-30T19:00:00Z"); // Mon Nov 30, 12:00 PM MST
const TUE = "2026-12-01";
const WED = "2026-12-02";

function makeSite(slug: string, name: string): TenantSite {
  return {
    slug,
    name,
    wordmark: name,
    kind: "barbershop",
    timezone: "America/Edmonton",
    theme: "glass",
    isDemo: false,
    hours: [
      { weekday: 2, open: h(9), close: h(18) },
      { weekday: 3, open: h(9), close: h(18) },
    ],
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
}

const royalFades = makeSite("royal-fades", "Royal Fades");
const northline = makeSite("northline-barbers", "Northline Barbers");
const sites: Record<string, TenantSite> = {
  "royal-fades": royalFades,
  "northline-barbers": northline,
};
const getSite = async (slug: string) => sites[slug] ?? null;

afterEach(() => vi.unstubAllEnvs());

describe("classifyBookingInbound", () => {
  it("classifies STOP, START, HELP, C, numeric choices and free text", () => {
    expect(classifyBookingInbound("STOP")).toEqual({ kind: "stop" });
    expect(classifyBookingInbound(" stop! ")).toEqual({ kind: "stop" });
    expect(classifyBookingInbound("Unsubscribe")).toEqual({ kind: "stop" });
    expect(classifyBookingInbound("ARRÊT")).toEqual({ kind: "stop" });
    expect(classifyBookingInbound("start")).toEqual({ kind: "start" });
    expect(classifyBookingInbound("HELP?")).toEqual({ kind: "help" });
    expect(classifyBookingInbound("c")).toEqual({ kind: "confirm" });
    expect(classifyBookingInbound(" C. ")).toEqual({ kind: "confirm" });
    expect(classifyBookingInbound("1")).toEqual({ kind: "choice", index: 1 });
    expect(classifyBookingInbound(" 2. ")).toEqual({ kind: "choice", index: 2 });
    expect(classifyBookingInbound("Can I come 10 min late?")).toEqual({ kind: "other" });
  });
});

describe("handleBookingInbound: STOP / START / HELP", () => {
  it("STOP opts out across ALL Bookfront shops; START opts back in; HELP returns exact 19b text", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender({ now: () => NOW });
    const phone = "+14034550199";

    const b1 = await saveBooking(
      { repo, getSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: "royal-fades",
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam Singh",
        phone,
        email: "",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );
    const b2 = await saveBooking(
      { repo, getSite, now: () => NOW, newToken: () => "tok2", newId: () => "id2" },
      {
        slug: "northline-barbers",
        serviceId: "fade",
        staffId: "a",
        date: WED,
        startMinutes: h(15),
        name: "Sam Singh",
        phone,
        email: "",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );
    expect(b1.ok && b2.ok).toBe(true);
    if (!b1.ok || !b2.ok) return;

    const helpRes = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "HELP" });
    expect(helpRes).toEqual({ kind: "help", reply: BOOKING_SMS_HELP_REPLY });

    const stopRes = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "STOP" });
    expect(stopRes).toEqual({ kind: "stop", reply: BOOKING_SMS_STOP_REPLY });
    expect(await smsStore.isOptedOut(phone)).toBe(true);

    // Both shops are now blocked from texting this phone
    for (const [b, s] of [
      [b1.booking, royalFades],
      [b2.booking, northline],
    ] as const) {
      const out = await sendBookingText(
        { sender, smsStore },
        { booking: b, kind: "reminder_24h", shopName: s.name, serviceName: "Fade", timeZone: s.timezone },
      );
      expect(out).toEqual({ sent: false, reason: "opted_out" });
    }
    expect(sender.sent).toHaveLength(0);

    // Replying C while opted out does not send a shop text
    const cWhileStopped = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "C" });
    expect(cWhileStopped).toEqual({ kind: "ignored", reply: null });

    // START opts back in
    const startRes = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "START" });
    expect(startRes).toEqual({ kind: "start", reply: BOOKING_SMS_START_REPLY });
    expect(await smsStore.isOptedOut(phone)).toBe(false);

    const afterStart = await sendBookingText(
      { sender, smsStore },
      { booking: b1.booking, kind: "reminder_24h", shopName: royalFades.name, serviceName: "Fade", timeZone: royalFades.timezone },
    );
    expect(afterStart.sent).toBe(true);
  });
});

describe("handleBookingInbound: 'C' single shop and 2-shop 1/2 flow", () => {
  it("'C' confirms the next upcoming appointment when the phone only has bookings at one shop", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const phone = "+14034550111";

    const saved = await saveBooking(
      { repo, getSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: "royal-fades",
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(16),
        name: "Sam Singh",
        phone,
        email: "",
        smsConsent: buildSmsConsent(true, "fr", NOW),
      },
    );
    expect(saved.ok).toBe(true);

    const res = await handleBookingInbound(
      { repo, smsStore, getSite, now: () => NOW, appUrl: "https://bookfront.ca" },
      { from: phone, body: "C" },
    );
    expect(res.kind).toBe("confirm");
    expect(res.confirmedBookingId).toBe("id1");
    expect(res.reply).toContain("Bookfront for Royal Fades:");
    expect(res.reply).toContain("Confirmé");
    expect(res.reply).toContain("bookfront.ca/m/tok1");

    const updated = await repo.findByToken("tok1");
    expect(updated?.status).toBe("confirmed");
    expect(updated?.confirmedAt).toBe(NOW.toISOString());
  });

  it("'C' with upcoming bookings at two shops prompts 'reply 1 / 2', then '2' confirms the second shop", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const phone = "+14034550222";

    await saveBooking(
      { repo, getSite, now: () => NOW, newToken: () => "tok1", newId: () => "id1" },
      {
        slug: "royal-fades",
        serviceId: "fade",
        staffId: "a",
        date: TUE,
        startMinutes: h(14),
        name: "Sam Singh",
        phone,
        email: "",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );
    await saveBooking(
      { repo, getSite, now: () => NOW, newToken: () => "tok2", newId: () => "id2" },
      {
        slug: "northline-barbers",
        serviceId: "fade",
        staffId: "a",
        date: WED,
        startMinutes: h(15),
        name: "Sam Singh",
        phone,
        email: "",
        smsConsent: buildSmsConsent(true, "en", NOW),
      },
    );

    const ask = await handleBookingInbound(
      { repo, smsStore, getSite, now: () => NOW },
      { from: phone, body: "C" },
    );
    expect(ask.disambiguating).toBe(true);
    expect(ask.reply).toContain("1 for Royal Fades");
    expect(ask.reply).toContain("2 for Northline Barbers");
    // Neither confirmed yet
    expect((await repo.findByToken("tok1"))?.status).toBe("booked");
    expect((await repo.findByToken("tok2"))?.status).toBe("booked");

    // Out-of-range choice prompts cleanly without clearing state
    const bad = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "3" });
    expect(bad.reply).toContain("1 or 2");

    // Replying "2" confirms Northline Barbers only
    const pick = await handleBookingInbound(
      { repo, smsStore, getSite, now: () => NOW, appUrl: "https://bookfront.ca" },
      { from: phone, body: "2" },
    );
    expect(pick.kind).toBe("choice");
    expect(pick.confirmedBookingId).toBe("id2");
    expect(pick.reply).toContain("Bookfront for Northline Barbers:");
    expect(pick.reply).toContain("Confirmed");
    expect((await repo.findByToken("tok1"))?.status).toBe("booked");
    expect((await repo.findByToken("tok2"))?.status).toBe("confirmed");
    // Pending choice cleared after selection
    expect(await smsStore.getPendingConfirm(phone)).toBeNull();
  });

  it("ignores expired 1/2 choices after 2 hours and handles 'C' when there are no upcoming bookings", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const phone = "+14034550333";

    const empty = await handleBookingInbound({ repo, smsStore, getSite, now: () => NOW }, { from: phone, body: "C" });
    expect(empty.reply).toContain("didn't find an upcoming appointment");

    await smsStore.setPendingConfirm({
      phone,
      options: [{ bookingId: "id1", token: "tok1", slug: "royal-fades", shopName: "Royal Fades", when: "Tue" }],
      locale: "en",
      createdAt: NOW.toISOString(),
      expiresAt: new Date(NOW.getTime() + 60_000).toISOString(),
    });
    const later = new Date(NOW.getTime() + 2 * 60_000);
    const expired = await handleBookingInbound({ repo, smsStore, getSite, now: () => later }, { from: phone, body: "1" });
    expect(expired).toEqual({ kind: "other", reply: null });
    expect(await smsStore.getPendingConfirm(phone)).toBeNull();
  });
});

describe("POST /api/sms/booking route handler", () => {
  it("stays disabled (503) while BOOKING_SMS_NUMBER is empty or flag is off", async () => {
    for (const flag of ["", "1"]) {
      vi.stubEnv("BOOKING_TEXTS_ENABLED", flag);
      const req = new NextRequest("http://localhost/api/sms/booking", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ From: "+14034550199", Body: "STOP" }).toString(),
      });
      const res = await inboundPost(req);
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "disabled" });
    }
  });
});
