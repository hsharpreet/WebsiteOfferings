import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildRetellKb, closedHoursLines, defaultRetellKbPath, parseRetellKbArgs, RETELL_CLOCK, SHOP_TIME_ZONE } from "@/lib/retell/kb";
import { parseIntake } from "@/lib/site/intake";

const intakeJson = {
  businessName: "Maple Fade",
  email: "owner@example.com",
  taxInfo: "BN 123456789",
  notes: "Owner only: the spare key is under the mat.",
  businessType: "Barbershop",
  city: "Calgary",
  address: "10 Example Avenue SW, Calgary, AB",
  instagram: "@maplefade",
  languages: ["English", "French"],
  domainPreference: "subdomain",
  slug: "maple-fade",
  plan: "ai",
  wordmark: "Maple Fade",
  phone: "(403) 555-0100",
  palette: "sage",
  tagline: "A clean cut, on your time.",
  closedDates: ["2026-12-25", "2027-01-01"],
  serviceBlurbs: { "fresh fade": "Scissor and clipper fade." },
  roles: { "sam maple": "Owner and barber" },
  booking: { bufferMin: 10, cancelNoticeHours: 4, walkInsWelcome: true, payOnline: false },
  bookingUrl: "https://cal.com/maple/fade",
  smsConsent: true,
  smsSenderName: "Maple Fade",
  afterHours: "closed-and-book",
  team: [
    {
      name: "Sam Maple",
      hours: {
        mon: { open: false, start: "10:00", end: "18:00" },
        tue: { open: true, start: "10:00", end: "19:00" },
        wed: { open: true, start: "10:00", end: "19:00" },
        thu: { open: true, start: "10:00", end: "20:00" },
        fri: { open: true, start: "10:00", end: "19:00" },
        sat: { open: true, start: "09:00", end: "16:00" },
        sun: { open: false, start: "10:00", end: "16:00" },
      },
      services: [
        { name: "Fresh fade", durationMin: 45, priceCad: 40 },
        { name: "Beard trim", durationMin: 20, priceCad: 20 },
      ],
    },
  ],
};

function kb() {
  return buildRetellKb(parseIntake(intakeJson).intake);
}

describe("buildRetellKb", () => {
  it("writes facts, hours, policy, languages and the Edmonton clock from the intake", () => {
    const text = kb();
    expect(text).toContain("Maple Fade");
    expect(text).toContain("10 Example Avenue SW, Calgary, AB");
    expect(text).toContain("(403) 555-0100");
    expect(text).toContain("Languages on file: English, French.");
    expect(text).toContain(`Time zone: ${SHOP_TIME_ZONE}`);
    expect(text).toContain(RETELL_CLOCK);
    expect(text).toContain("Tuesday: 10am–7pm");
    expect(text).toContain("Monday: Closed");
    expect(text).toContain("Sunday: Closed");
    expect(text).toContain("25 December 2026");
    expect(text).toContain("1 January 2027");
    expect(text).toContain("Fresh fade — 45 min — $40 (Sam Maple).");
    expect(text).toContain("Scissor and clipper fade.");
    expect(text).toContain("Beard trim — 20 min — $20");
    expect(text).toContain("Sam Maple, Owner and barber");
    expect(text).toContain("4 hours' notice");
    expect(text).toContain("10 minutes between clients.");
    expect(text).toContain("Walk-ins are welcome");
    expect(text).toContain("Nothing is charged over the phone.");
    expect(text).toContain("https://cal.com/maple/fade");
    const closed = closedHoursLines("closed-and-book", "");
    expect(text).toContain(closed.en);
    expect(text).toContain(closed.fr);
    expect(text).toContain(closed.es);
    expect(text).toContain("D-011");
    expect(text).toContain("Never hang up because it is after hours.");
    expect(text).toContain("Bonjour, vous avez joint l'assistant de réservation de Maple Fade.");
    expect(text).toContain("Soy un asistente automatizado.");
  });

  it("does not invent facts or copy private intake fields", () => {
    const text = kb();
    expect(text).not.toContain("$99");
    expect(text).not.toContain("owner@example.com");
    expect(text).not.toContain("BN 123456789");
    expect(text).not.toContain("spare key");
    expect(text).not.toContain("api.retellai.com");
    const missing = buildRetellKb(parseIntake({ ...intakeJson, address: "", team: intakeJson.team }).intake);
    expect(missing).toContain("Do not invent a street address.");
  });

  it("uses the message closed line when the shop asked for that", () => {
    const text = buildRetellKb(parseIntake({ ...intakeJson, afterHours: "message" }).intake);
    const line = closedHoursLines("message", "");
    expect(text).toContain(line.en);
    expect(text).toContain(line.fr);
    expect(text).toContain(line.es);
    expect(text).not.toContain("I can still book you the next open time.");
  });
});

describe("parseRetellKbArgs", () => {
  it("reads the intake path, --out and --stdout", () => {
    expect(parseRetellKbArgs(["intake.json"])).toEqual({ file: "intake.json", out: "", stdoutOnly: false });
    expect(parseRetellKbArgs(["a.json", "--stdout", "--out", "out.md"])).toEqual({
      file: "a.json",
      out: "out.md",
      stdoutOnly: true,
    });
    expect(defaultRetellKbPath("maple-fade")).toBe("docs/playbook/generated/maple-fade-retell-kb.md");
    expect(defaultRetellKbPath("../etc")).toBe("docs/playbook/generated/shop-retell-kb.md");
    expect(() => parseRetellKbArgs(["--out"])).toThrow(/--out/);
    expect(() => parseRetellKbArgs([])).toThrow(/Usage/);
  });
});

describe("scripts/new-retell-kb.mjs", () => {
  it("makes no Retell or network call", () => {
    const src = readFileSync(join(process.cwd(), "scripts/new-retell-kb.mjs"), "utf8");
    expect(src).not.toMatch(/retellai\.com|fetch\(|TWILIO|process\.env/);
    expect(src).toContain("buildRetellKb");
  });
});
