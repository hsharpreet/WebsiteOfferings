import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applySettings, parseSettings, settingsFromSite, type ShopSettings } from "@/lib/booking/settings";
import { getBookingSite, resetMemorySettings, writeSettings } from "@/lib/booking/settings-store";
import { slotsForService } from "@/lib/booking/slots";
import { getSite, listAllSlugs } from "@/lib/site/get-site";

const TODAY = "2026-12-15";

const good = (): ShopSettings => ({
  version: 1,
  staff: [
    { id: "sam", name: "Sam", active: true },
    { id: "lee", name: "Lee", active: false },
  ],
  hours: [{ weekday: 3, open: 540, close: 720 }],
  closedDates: ["2026-12-25"],
  services: [
    { id: "cut", name: { en: "Cut", fr: "Coupe" }, durationMin: 25, bufferMin: 5, priceCents: 3000, staffIds: ["sam", "lee"] },
  ],
  slotStepMin: 20,
  accent: "#b3202a",
  phone: "(403) 555-0123",
});

const errorsFor = (change: (s: ShopSettings) => void) => {
  const input = good();
  change(input);
  const result = parseSettings(input, TODAY);
  return result.ok ? {} : result.fields;
};

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  resetMemorySettings();
});

describe("parseSettings", () => {
  it("accepts good input, including a length that is not a multiple of the grid", () => {
    const result = parseSettings(good(), TODAY);
    expect(result).toMatchObject({ ok: true, settings: { phone: "+14035550123", slotStepMin: 20 } });
  });

  it.each<[string, string, (s: ShopSettings) => void]>([
    ["overlapping shop hours", "hours.1", (s) => s.hours.push({ weekday: 3, open: 700, close: 800 })],
    ["overlapping staff hours", "staff.0.hours.1", (s) => {
      s.staff[0].hours = [{ weekday: 1, open: 540, close: 720 }, { weekday: 1, open: 600, close: 660 }];
    }],
    ["close before open", "hours.0.close", (s) => (s.hours[0].close = 500)],
    ["negative price", "services.0.priceCents", (s) => (s.services[0].priceCents = -1)],
    ["bad hex", "accent", (s) => (s.accent = "#12345g")],
    ["past closed date", "closedDates.0", (s) => (s.closedDates = ["2026-12-14"])],
    ["impossible date", "closedDates.0", (s) => (s.closedDates = ["2027-02-30"])],
    ["bad grid", "slotStepMin", (s) => (s.slotStepMin = 7)],
    ["unknown person", "services.0.staffIds", (s) => (s.services[0].staffIds = ["nobody"])],
    ["no person", "services.0.staffIds", (s) => (s.services[0].staffIds = [])],
    ["duplicate id", "staff.1.id", (s) => (s.staff[1].id = "sam")],
    ["no English name", "services.0.name.en", (s) => (s.services[0].name.en = " ")],
    ["bad phone", "phone", (s) => (s.phone = "call us")],
  ])("rejects %s", (_label, path, change) => {
    expect(errorsFor(change)[path]).toBeTruthy();
  });

  it("allows back-to-back hours", () => {
    expect(errorsFor((s) => s.hours.push({ weekday: 3, open: 720, close: 800 }))).toEqual({});
  });

  it("rejects a non-object", () => {
    expect(parseSettings(null, TODAY).ok).toBe(false);
  });
});

describe("settings on a shop", () => {
  it("every built-in shop's own config passes validation unchanged", async () => {
    for (const slug of listAllSlugs()) {
      const site = (await getSite(slug))!;
      if (site.services.length === 0 || (site.simple && !site.simple.booking)) continue;
      const result = parseSettings(settingsFromSite(site, TODAY), TODAY);
      expect(result.ok ? {} : result.fields, slug).toEqual({});
    }
  });

  it("leaves a shop with no saved settings untouched", async () => {
    expect(await getBookingSite("royal-fades")).toBe(await getSite("royal-fades"));
  });

  it("drives the slots: saved hours, grid and active staff only", async () => {
    const parsed = parseSettings(good(), TODAY);
    if (!parsed.ok) throw new Error("fixture");
    await writeSettings("royal-fades", parsed.settings);
    const site = (await getBookingSite("royal-fades"))!;
    expect(site.staff.map((m) => m.id)).toEqual(["sam"]);
    expect(site.bookingAccent).toBe("#b3202a");
    expect(site.content.contact.phone).toBe("(403) 555-0123");
    // 2026-12-16 is a Wednesday.
    const slots = slotsForService({ site, serviceId: "cut", staffId: "any", date: "2026-12-16", busyByStaff: {}, stepMin: site.slotStepMin });
    expect(slots.map((s) => s.start)).toEqual([540, 560, 580, 600, 620, 640, 660, 680]);
  });

  it("applySettings keeps the site's phone and look when those are empty", async () => {
    const base = (await getSite("royal-fades"))!;
    const out = applySettings(base, { ...good(), accent: null, phone: "" });
    expect(out.content).toBe(base.content);
    expect(out.bookingAccent).toBeUndefined();
  });
});

describe("migration 0017", () => {
  it("keeps the table server only", () => {
    const sql = readFileSync("supabase/migrations/0017_booking_settings.sql", "utf8");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("revoke all on table booking_settings from anon, authenticated");
  });
});
