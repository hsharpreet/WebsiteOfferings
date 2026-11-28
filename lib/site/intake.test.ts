import { describe, expect, it } from "vitest";
import { parseIntake, slugify, toE164 } from "./intake";

const hours = { mon: { open: true, start: "09:00", end: "17:00" } };
const valid = {
  businessName: "Royal Fades",
  email: "owner@royalfades.ca",
  businessType: "barbershop",
  city: "Calgary",
  phone: "(403) 555-0123",
  palette: "barber-navy",
  team: [{ name: "Sam", hours, services: [{ name: "Fade", durationMin: 30, priceCad: 35 }] }],
};

describe("slugify and toE164", () => {
  it("makes a clean slug", () => {
    expect(slugify("  Café Royal & Co.! ")).toBe("cafe-royal-co");
    expect(slugify("!!!")).toBe("");
  });
  it("reads North American and international numbers", () => {
    expect(toE164("(403) 555-0123")).toBe("+14035550123");
    expect(toE164("1-403-555-0123")).toBe("+14035550123");
    expect(toE164("+44 20 7946 0958")).toBe("+442079460958");
    expect(toE164("555-0123")).toBe("");
  });
});

describe("parseIntake", () => {
  it("accepts a complete Website intake with no problems and fills defaults", () => {
    const { intake, problems } = parseIntake(valid);
    expect(problems).toEqual([]);
    expect(intake.slug).toBe("royal-fades");
    expect(intake.plan).toBe("website");
    expect(intake.wordmark).toBe("Royal Fades");
    expect(intake.phoneE164).toBe("+14035550123");
    expect(intake.booking).toEqual({ bufferMin: 0, maxDaysAhead: 60, minNoticeHours: 2, cancelNoticeHours: 4, walkInsWelcome: false, payOnline: false });
    expect(intake.afterHours).toBe("closed-and-book");
    expect(intake.team[0].services[0].priceCad).toBe(35);
  });

  it("survives garbage without throwing", () => {
    for (const bad of [null, undefined, 42, "x", [], { team: "no", reviews: 5, booking: [] }]) {
      const { intake, problems } = parseIntake(bad);
      expect(intake.team).toEqual([]);
      expect(problems.length).toBeGreaterThan(0);
    }
  });

  it("keeps an explicit valid slug and replaces an invalid one", () => {
    expect(parseIntake({ ...valid, slug: "royal-fades-yyc" }).intake.slug).toBe("royal-fades-yyc");
    expect(parseIntake({ ...valid, slug: "../etc" }).intake.slug).toBe("royal-fades");
  });

  it("clamps booking rules and drops bad dates, links and paths", () => {
    const { intake } = parseIntake({
      ...valid,
      booking: { bufferMin: 9999, cancelNoticeHours: -3, walkInsWelcome: true },
      closedDates: ["2026-12-25", "2026-12-25", "nope", "2026-02-30", "2026-01-01"],
      facebook: "javascript:alert(1)",
      bookingUrl: "https://cal.com/royal/fade",
      logo: "../secret.png",
      photos: ["a.jpg", "https://evil.test/x.jpg", "../b.jpg", "c.jpg"],
      brandColour: "red",
      palette: "hot-pink",
    });
    expect(intake.booking.bufferMin).toBe(120);
    expect(intake.booking.cancelNoticeHours).toBe(0);
    expect(intake.booking.walkInsWelcome).toBe(true);
    expect(intake.closedDates).toEqual(["2026-01-01", "2026-12-25"]);
    expect(intake.facebook).toBe("");
    expect(intake.bookingUrl).toBe("https://cal.com/royal/fade");
    expect(intake.logo).toBe("");
    expect(intake.photos).toEqual(["a.jpg", "c.jpg"]);
    expect(intake.brandColour).toBe("");
    expect(intake.palette).toBe("");
  });

  it("asks for a phone and a colour when missing", () => {
    const { problems } = parseIntake({ ...valid, phone: "", palette: "" });
    expect(problems).toContain("Add the public phone number customers call.");
    expect(problems).toContain("Pick a colour combo or give a brand colour.");
    expect(parseIntake({ ...valid, palette: "", brandColour: "#336699" }).problems).toEqual([]);
  });

  it("requires booking link, text consent and sender name for the Booking plan", () => {
    const missing = parseIntake({ ...valid, plan: "booking" }).problems;
    expect(missing).toHaveLength(3);
    const ok = parseIntake({ ...valid, plan: "booking", bookingUrl: "https://cal.com/a/b", smsConsent: true, smsSenderName: "Royal Fades" });
    expect(ok.problems).toEqual([]);
  });

  it("requires a forward number only when after hours should forward (AI plan)", () => {
    const base = { ...valid, plan: "ai", bookingUrl: "https://cal.com/a/b", smsConsent: true, smsSenderName: "RF" };
    expect(parseIntake(base).problems).toEqual([]);
    expect(parseIntake({ ...base, afterHours: "forward" }).problems).toHaveLength(1);
    expect(parseIntake({ ...base, afterHours: "forward", aiForwardNumber: "403 555 0199" }).problems).toEqual([]);
  });

  it("needs DNS consent for an own domain", () => {
    const own = { ...valid, domainPreference: "own", domainName: "royalfades.ca" };
    expect(parseIntake(own).problems).toHaveLength(1);
    expect(parseIntake({ ...own, dnsConsent: true }).problems).toEqual([]);
  });

  it("maps blurbs and roles by lower-case name and keeps valid reviews only", () => {
    const { intake } = parseIntake({
      ...valid,
      serviceBlurbs: { Fade: " Clean and sharp " },
      roles: { Sam: "Owner" },
      reviews: [{ name: "Ann", text: "Great", rating: 9 }, { name: "", text: "x" }],
    });
    expect(intake.serviceBlurbs).toEqual({ fade: "Clean and sharp" });
    expect(intake.roles).toEqual({ sam: "Owner" });
    expect(intake.reviews).toEqual([{ name: "Ann", text: "Great", rating: 5 }]);
  });
});
