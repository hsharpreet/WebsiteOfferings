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

describe("after-visit review text (WEB-138 step 3)", () => {
  const link = "https://g.page/r/demo/review";
  const reviewSite: TenantSite = { ...site, googleReviewUrl: link };
  // 5:00 PM Alberta start, 45 min visit: ends 5:45 PM, review due 7:45 PM.
  const dueAt = new Date(start.getTime() + 45 * MIN + 2 * HOUR);
  const after = (ms: number) => new Date(dueAt.getTime() + ms);

  async function setup(opts: { consent?: boolean; shop?: TenantSite; startMin?: number } = {}) {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender();
    const shop = opts.shop ?? reviewSite;
    await repo.insert({
      id: "r1",
      token: "tok-review",
      slug: shop.slug,
      serviceId: "fade",
      staffId: "a",
      date: "2026-11-30",
      startMin: opts.startMin ?? h(17),
      durationMin: 45,
      bufferMin: 0,
      name: "Sam Lee",
      phone: "+14035550123",
      email: "",
      smsConsent: opts.consent === false ? { given: false } : buildSmsConsent(true, "en", before(72)),
      idempotencyKey: null,
      createdAt: before(72).toISOString(),
      status: "booked",
      // Reminders already handled, so only the review text can go out.
      remindersSent: ["24h", "2h"],
    });
    const run = (now: Date) => runBookingReminders({ repo, smsStore, sender, getSite: async () => shop }, now);
    return { repo, smsStore, sender, run };
  }

  it("sends once, 2 hours after the appointment ends", async () => {
    const { repo, sender, run } = await setup();
    await run(after(-MIN));
    expect(sender.sent).toHaveLength(0);
    expect(await run(dueAt)).toMatchObject({ marked: 1, sent: 1 });
    await run(after(5 * MIN));
    await run(after(15 * HOUR));
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].body).toContain("Hi Sam, hope your visit went well!");
    expect(sender.sent[0].body).toContain(link);
    expect((await repo.findByToken("tok-review"))?.remindersSent).toEqual(["24h", "2h", "review"]);
  });

  it("never sends for a cancelled booking", async () => {
    const { repo, sender, run } = await setup();
    await repo.updateStatus("r1", { status: "cancelled", updatedAt: before(1).toISOString() });
    await run(dueAt);
    expect(sender.sent).toHaveLength(0);
  });

  it("never sends without consent, after STOP, or without a review link", async () => {
    const noConsent = await setup({ consent: false });
    await noConsent.run(dueAt);
    const stopped = await setup();
    await stopped.smsStore.setOptOut("+14035550123", true, before(1).toISOString());
    await stopped.run(dueAt);
    const noLink = await setup({ shop: site });
    await noLink.run(dueAt);
    expect([...noConsent.sender.sent, ...stopped.sender.sent, ...noLink.sender.sent]).toHaveLength(0);
  });

  it("waits through quiet hours and sends at 8 a.m. shop time", async () => {
    // Starts 7:00 PM, due 9:45 PM (Alberta is UTC-6).
    const { sender, run } = await setup({ startMin: h(19) });
    await run(new Date("2026-12-01T03:45:00.000Z")); // 9:45 PM
    await run(new Date("2026-12-01T13:59:00.000Z")); // 7:59 AM
    expect(sender.sent).toHaveLength(0);
    await run(new Date("2026-12-01T14:00:00.000Z")); // 8:00 AM
    expect(sender.sent).toHaveLength(1);
  });

  it("stops at 8 p.m. shop time", async () => {
    // Starts 5:00 PM, due 7:45 PM.
    const late = await setup({ startMin: h(17) });
    await late.run(new Date("2026-12-01T02:00:00.000Z")); // 8:00 PM
    expect(late.sender.sent).toHaveLength(0);
    const inTime = await setup({ startMin: h(17) });
    await inTime.run(new Date("2026-12-01T01:59:00.000Z")); // 7:59 PM
    expect(inTime.sender.sent).toHaveLength(1);
  });

  it("gives up once it is more than 24 hours late", async () => {
    const { sender, run } = await setup();
    await run(after(24 * HOUR + MIN));
    expect(sender.sent).toHaveLength(0);
  });

  it("leaves a client shop with no sender unmarked", async () => {
    const { repo, smsStore, sender } = await setup();
    const result = await runBookingReminders(
      {
        repo,
        smsStore,
        sender,
        getSite: async () => reviewSite,
        resolveShop: () => ({ shopName: "Northline", from: null, ownSender: true }),
      },
      dueAt,
    );
    expect(result).toMatchObject({ marked: 0, sent: 0, skippedNoSender: 1 });
    expect(sender.sent).toHaveLength(0);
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
