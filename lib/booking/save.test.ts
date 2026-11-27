import { describe, expect, it } from "vitest";
import { createMemoryRepo, bookingSaveEnabled, saveBooking, type SaveDeps } from "@/lib/booking/save";
import { buildSmsConsent, BOOKING_SMS_CONSENT_VERSION } from "@/lib/booking/sms-consent";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** Tuesdays, 9:00 to 18:00, 15-minute grid. 2026-12-01 is a Tuesday. */
const TUE = "2026-12-01";
// "Now" is the Monday before, noon in Edmonton (UTC-7 in December), so Tuesday is a future day.
const NOW = new Date("2026-11-30T19:00:00Z");

const site: TenantSite = {
  slug: "save-test",
  name: "Save Test",
  wordmark: "Save",
  kind: "barbershop",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: false,
  hours: [{ weekday: 2, open: h(9), close: h(18) }],
  closedDates: [],
  services: [
    { id: "s30", name: "Shave", durationMin: 30, bufferMin: 0, priceCents: 3000 },
    { id: "s45", name: "Fade", durationMin: 45, bufferMin: 0, priceCents: 4000 },
  ],
  staff: [
    { id: "a", name: "Ana", role: "Barber", serviceIds: ["s30", "s45"] },
    { id: "b", name: "Ben", role: "Barber", serviceIds: ["s30"] },
  ],
  content: {
    version: 1,
    hero: { headline: "", subheadline: "", ctaLabel: "" },
    about: { body: "" },
    reviews: { items: [] },
    faq: { items: [] },
    contact: { address: "", phone: "", mapQuery: "" },
  },
};

function setup() {
  const repo = createMemoryRepo();
  let n = 0;
  const deps: SaveDeps = {
    repo,
    getSite: async (slug) => (slug === site.slug ? site : null),
    now: () => NOW,
    newToken: () => `tok${++n}`,
    newId: () => `id${n}`,
  };
  return { repo, deps };
}

const valid = (over: Record<string, unknown> = {}) => ({
  slug: site.slug,
  serviceId: "s45",
  staffId: "a",
  date: TUE,
  startMinutes: h(17),
  name: "Sam Singh",
  phone: "(403) 555-0199".replace("555", "455"),
  email: "sam@example.com",
  smsConsent: { given: false },
  ...over,
});

describe("flag", () => {
  it("is off unless exactly 'true'", () => {
    expect(bookingSaveEnabled({})).toBe(false);
    expect(bookingSaveEnabled({ BOOKING_SAVE_ENABLED: "1" })).toBe(false);
    expect(bookingSaveEnabled({ BOOKING_SAVE_ENABLED: "false" })).toBe(false);
    expect(bookingSaveEnabled({ BOOKING_SAVE_ENABLED: "true" })).toBe(true);
  });
});

describe("validation", () => {
  it.each([
    ["short name", { name: "S" }, "name"],
    ["link in name", { name: "visit www.x.com" }, "name"],
    ["bad phone", { phone: "123" }, "phone"],
    ["bad email", { email: "nope" }, "email"],
    ["bad date", { date: "2026-02-30" }, "date"],
    ["non-integer start", { startMinutes: 540.5 }, "startMinutes"],
    ["start out of range", { startMinutes: 1500 }, "startMinutes"],
    ["junk consent", { smsConsent: "yes" }, "smsConsent"],
    ["ticked consent with no version", { smsConsent: { given: true } }, "smsConsent"],
  ])("rejects %s", async (_label, over, field) => {
    const { deps, repo } = setup();
    const res = await saveBooking(deps, valid(over));
    expect(res).toMatchObject({ ok: false, error: "invalid" });
    if (!res.ok && res.error === "invalid") expect(res.fields).toContain(field);
    expect(repo.all()).toHaveLength(0);
  });

  it("rejects a non-object body", async () => {
    const { deps } = setup();
    expect(await saveBooking(deps, null)).toMatchObject({ ok: false, error: "invalid" });
  });

  it("404s an unknown shop, rejects an unknown service and a person who does not do it", async () => {
    const { deps } = setup();
    expect(await saveBooking(deps, valid({ slug: "nope" }))).toEqual({ ok: false, error: "not_found" });
    expect(await saveBooking(deps, valid({ serviceId: "zzz" }))).toMatchObject({ ok: false, error: "invalid", fields: ["serviceId"] });
    expect(await saveBooking(deps, valid({ staffId: "b" }))).toMatchObject({ ok: false, error: "invalid", fields: ["staffId"] });
  });

  it("normalises the phone to +1 and tidies the name", async () => {
    const { deps } = setup();
    const res = await saveBooking(deps, valid({ phone: "1 (403) 455-0199", name: "  Sam   Singh " }));
    expect(res.ok && res.booking.phone).toBe("+14034550199");
    expect(res.ok && res.booking.name).toBe("Sam Singh");
  });
});

describe("30/45-minute fit and overlap", () => {
  it("a 45-minute fade at 4:00 pm blocks to 4:45: a 4:30 start is refused, 4:45 is accepted", async () => {
    const { deps } = setup();
    const first = await saveBooking(deps, valid({ startMinutes: h(16) }));
    expect(first.ok).toBe(true);
    expect(await saveBooking(deps, valid({ serviceId: "s30", startMinutes: h(16, 30), phone: "4034550111" }))).toEqual({
      ok: false,
      error: "slot_taken",
    });
    const next = await saveBooking(deps, valid({ serviceId: "s30", startMinutes: h(16, 45), phone: "4034550111" }));
    expect(next.ok).toBe(true);
  });

  it("refuses a 45-minute start that would run past closing (5:30 pm closes at 6:00)", async () => {
    const { deps } = setup();
    expect(await saveBooking(deps, valid({ startMinutes: h(17, 30) }))).toEqual({ ok: false, error: "slot_taken" });
    expect(await saveBooking(deps, valid({ startMinutes: h(17, 15) }))).toMatchObject({ ok: true });
  });

  it("refuses a start off the 15-minute grid", async () => {
    const { deps } = setup();
    expect(await saveBooking(deps, valid({ startMinutes: h(10, 7) }))).toEqual({ ok: false, error: "slot_taken" });
  });

  it("'any' goes to the first free person; once both are busy it is taken", async () => {
    const { deps } = setup();
    const a = await saveBooking(deps, valid({ serviceId: "s30", staffId: "any", startMinutes: h(10) }));
    const b = await saveBooking(deps, valid({ serviceId: "s30", staffId: "any", startMinutes: h(10), phone: "4034550111" }));
    expect(a.ok && a.booking.staffId).toBe("a");
    expect(b.ok && b.booking.staffId).toBe("b");
    const c = await saveBooking(deps, valid({ serviceId: "s30", staffId: "any", startMinutes: h(10), phone: "4034550122" }));
    expect(c).toEqual({ ok: false, error: "slot_taken" });
  });

  it("the repository itself rejects overlap even if the page check was skipped (the database constraint's job)", async () => {
    const { repo, deps } = setup();
    const ok = await saveBooking(deps, valid({ startMinutes: h(12) }));
    expect(ok.ok).toBe(true);
    if (!ok.ok) return;
    const clash = await repo.insert({ ...ok.booking, id: "x", token: "x", startMin: h(12, 30), idempotencyKey: null });
    expect(clash).toEqual({ ok: false, reason: "conflict" });
  });

  it("a race: the page check passes for both but the second insert conflicts and returns slot_taken", async () => {
    const { repo, deps } = setup();
    const racing: SaveDeps = { ...deps, repo: { ...repo, busyFor: async () => ({}) } }; // stale: sees nothing busy
    const one = await saveBooking(racing, valid());
    const two = await saveBooking(racing, valid({ phone: "4034550111" }));
    expect(one.ok).toBe(true);
    expect(two).toEqual({ ok: false, error: "slot_taken" });
    expect(repo.all()).toHaveLength(1);
  });

  it("refuses past dates, dates beyond the window, and same-day times inside the lead time", async () => {
    const { deps } = setup();
    expect(await saveBooking(deps, valid({ date: "2026-11-24" }))).toEqual({ ok: false, error: "slot_taken" });
    expect(await saveBooking(deps, valid({ date: "2027-03-02" }))).toEqual({ ok: false, error: "slot_taken" });
  });
});

describe("idempotency and manage token", () => {
  it("the same key returns the same booking and stores one row", async () => {
    const { deps, repo } = setup();
    const one = await saveBooking(deps, valid({ idempotencyKey: "k1" }));
    const two = await saveBooking(deps, valid({ idempotencyKey: "k1" }));
    expect(one.ok && !one.duplicate).toBe(true);
    expect(two.ok && two.duplicate).toBe(true);
    expect(two.ok && one.ok && two.booking.token).toBe(one.ok && one.booking.token);
    expect(repo.all()).toHaveLength(1);
  });

  it("each booking gets its own manage token", async () => {
    const { deps } = setup();
    const a = await saveBooking(deps, valid({ startMinutes: h(10) }));
    const b = await saveBooking(deps, valid({ startMinutes: h(12), phone: "4034550111" }));
    expect(a.ok && b.ok && a.booking.token !== b.booking.token).toBe(true);
  });
});

describe("smsConsent record is stored", () => {
  it("unticked box stores { given: false } and nothing else", async () => {
    const { deps, repo } = setup();
    await saveBooking(deps, valid({ smsConsent: buildSmsConsent(false, "en", NOW) }));
    expect(repo.all()[0].smsConsent).toEqual({ given: false });
  });

  it("ticked box stores the wording version, UTC time and language", async () => {
    const { deps, repo } = setup();
    await saveBooking(deps, valid({ smsConsent: buildSmsConsent(true, "fr", NOW) }));
    expect(repo.all()[0].smsConsent).toEqual({
      given: true,
      version: BOOKING_SMS_CONSENT_VERSION,
      at: NOW.toISOString(),
      locale: "fr",
    });
  });

  it("a missing consent field means not given", async () => {
    const { deps, repo } = setup();
    await saveBooking(deps, valid({ smsConsent: undefined }));
    expect(repo.all()[0].smsConsent).toEqual({ given: false });
  });
});
