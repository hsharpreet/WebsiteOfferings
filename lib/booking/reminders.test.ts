import { describe, expect, it } from "vitest";
import { dueBookingReminder, pickDueReminders, runBookingReminders, type DueReminderInput } from "@/lib/booking/reminders";
import { createMemoryRepo, saveBooking } from "@/lib/booking/save";
import { buildSmsConsent } from "@/lib/booking/sms-consent";
import { createFakeSmsSender, createMemorySmsStore } from "@/lib/booking/texts";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;
const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

const start = new Date("2026-11-30T23:00:00.000Z"); // Mon Nov 30, 5:00 PM Alberta (UTC-6)
const before = (hours: number, extraMs = 0) => new Date(start.getTime() - hours * HOUR + extraMs);

const baseInput = (over: Partial<DueReminderInput> = {}): DueReminderInput => ({
  startsAt: start,
  bookedAt: before(72),
  status: "booked",
  smsConsent: true,
  optedOut: false,
  remindersSent: [],
  ...over,
});

const site: TenantSite = {
  slug: "northline-barbers",
  name: "Northline Barbers",
  wordmark: "Northline",
  kind: "barbershop",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: false,
  hours: [
    { weekday: 0, open: h(9), close: h(18) },
    { weekday: 1, open: h(9), close: h(18) },
    { weekday: 2, open: h(9), close: h(18) },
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

describe("dueBookingReminder (pure 24h / 2h rules)", () => {
  it("sends nothing before the 24h window", () => {
    expect(dueBookingReminder(baseInput(), before(25))).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput(), before(24, -1000))).toEqual({ send: null, mark: [] });
  });

  it("sends 24h at T-24h once, then 2h at T-2h once", () => {
    expect(dueBookingReminder(baseInput(), before(24))).toEqual({ send: "24h", mark: ["24h"] });
    expect(dueBookingReminder(baseInput({ remindersSent: ["24h"] }), before(23))).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput({ remindersSent: ["24h"] }), before(2, 1000))).toEqual({ send: "2h", mark: ["2h"] });
    expect(dueBookingReminder(baseInput({ remindersSent: ["24h", "2h"] }), before(1))).toEqual({ send: null, mark: [] });
  });

  it("never sends after cancellation, without consent, when opted out, or once started", () => {
    expect(dueBookingReminder(baseInput({ status: "cancelled" }), before(2))).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput({ smsConsent: false }), before(2))).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput({ optedOut: true }), before(2))).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput(), start)).toEqual({ send: null, mark: [] });
    expect(dueBookingReminder(baseInput(), new Date(start.getTime() + MIN))).toEqual({ send: null, mark: [] });
  });

  it("skips 24h for a same-day booking made 5h ahead, but still sends the 2h reminder", () => {
    const booked5hAhead = baseInput({ bookedAt: before(5) });
    // At T-4h, 24h is marked skipped without sending
    expect(dueBookingReminder(booked5hAhead, before(4))).toEqual({ send: null, mark: ["24h"] });
    // At T-2h, 2h reminder IS sent
    expect(dueBookingReminder({ ...booked5hAhead, remindersSent: ["24h"] }, before(2))).toEqual({ send: "2h", mark: ["2h"] });
  });

  it("skips 2h reminder too if booked only 2h10m ahead", () => {
    const lastMinute = baseInput({ bookedAt: before(2, -10 * MIN) });
    expect(dueBookingReminder(lastMinute, before(2))).toEqual({ send: null, mark: ["24h", "2h"] });
  });

  it("after a cron outage sends only the nearest (2h) reminder and marks both", () => {
    expect(dueBookingReminder(baseInput(), before(1, -30 * MIN))).toEqual({ send: "2h", mark: ["24h", "2h"] });
  });
});

describe("pickDueReminders DST handling and runBookingReminders with fake sender & fake clock", () => {
  it("handles spring-forward DST accurately in America/Edmonton (24h before 10 AM MDT is 9 AM MST)", () => {
    // Appointment: Sun 2026-03-08 10:00 AM MDT = 2026-03-08T16:00:00Z
    // Exact 24h prior: 2026-03-07T16:00:00Z (9:00 AM MST, because the night has 23 hours)
    const dstBooking = {
      id: "dst1",
      token: "tokdst",
      slug: site.slug,
      serviceId: "fade",
      staffId: "a",
      date: "2026-03-08",
      startMin: h(10),
      durationMin: 45,
      bufferMin: 0,
      name: "Sam",
      phone: "+14034550199",
      email: "",
      smsConsent: buildSmsConsent(true, "en", new Date("2026-03-01T12:00:00Z")),
      idempotencyKey: null,
      createdAt: "2026-03-01T12:00:00.000Z",
      status: "booked" as const,
      remindersSent: [],
    };

    expect(pickDueReminders([{ booking: dstBooking, site }], new Date("2026-03-07T15:59:00Z"))).toHaveLength(0);
    const due = pickDueReminders([{ booking: dstBooking, site }], new Date("2026-03-07T16:00:00Z"));
    expect(due).toHaveLength(1);
    expect(due[0].send).toBe("24h");
  });

  it("runBookingReminders sends due 24h/2h texts via fake sender in EN/FR/ES and skips non-consented/opted-out bookings", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const bookedAt = new Date("2026-11-28T18:00:00Z"); // 2+ days ahead of Nov 30 5:00 PM MST
    const sender = createFakeSmsSender({ now: () => before(24) });
    const getSite = async (slug: string) => (slug === site.slug ? site : null);

    // 1) Consented in ES
    await saveBooking(
      { repo, getSite, now: () => bookedAt, newToken: () => "tokEs", newId: () => "idEs" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: "2026-11-30",
        startMinutes: h(17),
        name: "Ana Perez",
        phone: "+14034550101",
        email: "",
        smsConsent: buildSmsConsent(true, "es", bookedAt),
      },
    );
    // 2) No consent
    await saveBooking(
      { repo, getSite, now: () => bookedAt, newToken: () => "tokNo", newId: () => "idNo" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: "2026-11-30",
        startMinutes: h(15),
        name: "No Text",
        phone: "+14034550102",
        email: "",
        smsConsent: { given: false },
      },
    );
    // 3) Consented, then opted out via STOP
    await saveBooking(
      { repo, getSite, now: () => bookedAt, newToken: () => "tokStop", newId: () => "idStop" },
      {
        slug: site.slug,
        serviceId: "fade",
        staffId: "a",
        date: "2026-11-30",
        startMinutes: h(16),
        name: "Stopped User",
        phone: "+14034550103",
        email: "",
        smsConsent: buildSmsConsent(true, "en", bookedAt),
      },
    );
    await smsStore.setOptOut("+14034550103", true, bookedAt.toISOString());

    const deps = { repo, smsStore, sender, getSite, appUrl: "https://bookfront.ca" };

    // At T-24h for the 5:00 PM booking -> only ES booking gets 24h reminder
    const r1 = await runBookingReminders(deps, before(24));
    expect(r1).toEqual({ checked: 3, marked: 1, sent: 1, skippedNoSender: 0 });
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].to).toBe("+14034550101");
    expect(sender.sent[0].body).toContain("Recordatorio: su Fade es mañana");
    expect(sender.sent[0].body).toContain("bookfront.ca/m/tokEs");

    // Re-running right away does not duplicate
    const rRepeat = await runBookingReminders(deps, before(23));
    expect(rRepeat).toEqual({ checked: 3, marked: 0, sent: 0, skippedNoSender: 0 });
    expect(sender.sent).toHaveLength(1);

    // At T-2h -> ES booking gets 2h reminder
    const r2 = await runBookingReminders(deps, before(2));
    expect(r2).toEqual({ checked: 3, marked: 1, sent: 1, skippedNoSender: 0 });
    expect(sender.sent).toHaveLength(2);
    expect(sender.sent[1].body).toContain("en 2 horas");
  });
});
