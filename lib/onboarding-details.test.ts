import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOURS,
  buildOnboardingEmail,
  cleanOnboarding,
  copyHours,
  onboardingProblems,
} from "@/lib/onboarding-details";

const member = (name: string, services = [{ name: "Haircut", durationMin: 30, priceCad: 35 }]) => ({
  name,
  hours: copyHours(DEFAULT_HOURS),
  services,
});

describe("copyHours", () => {
  it("makes an independent copy, so editing one tile leaves the other alone", () => {
    const copy = copyHours(DEFAULT_HOURS);
    copy.mon.start = "11:00";
    expect(DEFAULT_HOURS.mon.start).toBe("09:00");
  });
});

describe("cleanOnboarding", () => {
  it("survives junk input", () => {
    expect(cleanOnboarding(null).team).toEqual([]);
    expect(cleanOnboarding("x").businessName).toBe("");
    expect(cleanOnboarding({ team: "no" }).team).toEqual([]);
  });

  it("drops unnamed members and services, and repairs bad times and numbers", () => {
    const d = cleanOnboarding({
      businessName: "  Fade Co  ",
      email: "a@b.ca",
      team: [
        { name: " Sam ", hours: { mon: { open: true, start: "25:00", end: "18:00" } }, services: [{ name: "Cut", durationMin: "45", priceCad: -5 }, { name: "" }] },
        { name: "", services: [{ name: "Ghost" }] },
      ],
    });
    expect(d.businessName).toBe("Fade Co");
    expect(d.team).toHaveLength(1);
    expect(d.team[0].name).toBe("Sam");
    expect(d.team[0].hours.mon).toEqual({ open: true, start: "09:00", end: "18:00" });
    expect(d.team[0].hours.tue.open).toBe(false);
    expect(d.team[0].services).toEqual([{ name: "Cut", durationMin: 45, priceCad: 0 }]);
  });

  it("caps the team size", () => {
    const d = cleanOnboarding({ team: Array.from({ length: 40 }, (_, i) => member(`P${i}`)) });
    expect(d.team).toHaveLength(12);
  });

  it("normalises business details moved from /request (WEB-053)", () => {
    const d = cleanOnboarding({
      businessName: "Fade Co",
      email: "a@b.ca",
      businessType: "barbershop",
      city: "  Calgary, AB  ",
      address: "  123 Main St SW  ",
      instagram: " @fadeco ",
      taxInfo: " 123456789 RT0001 ",
      languages: ["English", "French", "English", "", "Punjabi", "Spanish", "German"],
      domainPreference: "managed",
      domainName: " fadeco.ca ",
      referrer: " Northline ",
      team: [member("Sam")],
    });
    expect(d.city).toBe("Calgary, AB");
    expect(d.address).toBe("123 Main St SW");
    expect(d.instagram).toBe("@fadeco");
    expect(d.taxInfo).toBe("123456789 RT0001");
    expect(d.languages).toEqual(["English", "French", "Punjabi", "Spanish"]);
    expect(d.domainPreference).toBe("managed");
    expect(d.domainName).toBe("fadeco.ca");
    expect(d.referrer).toBe("Northline");
    expect(cleanOnboarding({ domainPreference: "invalid", domainName: "x.ca" }).domainPreference).toBe("");
    expect(cleanOnboarding({ domainPreference: "subdomain", domainName: "ignored.ca" }).domainName).toBe("");
  });
});

describe("onboardingProblems", () => {
  const good = cleanOnboarding({ businessName: "Fade Co", email: "a@b.ca", team: [member("Sam")] });

  it("is empty for complete details", () => {
    expect(onboardingProblems(good)).toEqual([]);
  });

  it("names what is missing", () => {
    expect(onboardingProblems(cleanOnboarding({}))).toHaveLength(3);
    const noServices = cleanOnboarding({ businessName: "F", email: "a@b.ca", team: [member("Sam", [])] });
    expect(onboardingProblems(noServices)).toEqual(["Add at least one service for Sam."]);
    const backwards = cleanOnboarding({ businessName: "F", email: "a@b.ca", team: [member("Sam")] });
    backwards.team[0].hours.mon = { open: true, start: "18:00", end: "09:00" };
    expect(onboardingProblems(backwards)).toEqual(["Sam: Monday closes before it opens."]);
  });
});

describe("buildOnboardingEmail", () => {
  it("lists every member with their own hours and services", () => {
    const d = cleanOnboarding({
      businessName: "Fade Co",
      email: "a@b.ca",
      notes: "Closed on stat holidays",
      team: [member("Sam"), member("Priya", [{ name: "Facial", durationMin: 60, priceCad: 90 }])],
    });
    const { subject, text } = buildOnboardingEmail(d, { test: true });
    expect(subject).toBe("[TEST] Build details: Fade Co (2 team members)");
    expect(text).toContain("--- Team member 1: Sam ---");
    expect(text).toContain("--- Team member 2: Priya ---");
    expect(text).toContain("Monday     9:00 am to 5:00 pm");
    expect(text).toContain("Saturday   closed");
    expect(text).toContain("Facial: 60 min, $90.00");
    expect(text).toContain("Closed on stat holidays");
    expect(text).toContain("Not matched to a payment automatically");
  });

  it("says which paid sign-up it belongs to when Stripe confirms it", () => {
    const d = cleanOnboarding({ businessName: "Fade Co", email: "a@b.ca", team: [member("Sam")] });
    const { text } = buildOnboardingEmail(d, { stripeSession: "cs_1", paidBusinessName: "Fade Co", paidEmail: "a@b.ca" });
    expect(text).toContain("Matched to the paid sign-up: Fade Co <a@b.ca> (Stripe session cs_1)");
  });

  it("compares paid vs sent team members and flags follow up only when sent exceeds paid (WEB-065)", () => {
    const two = cleanOnboarding({ businessName: "Fade Co", email: "a@b.ca", team: [member("Sam"), member("Priya")] });
    const exact = buildOnboardingEmail(two, { stripeSession: "cs_1", paidTeamCount: 2 });
    expect(exact.text).toContain("Team members: paid for 2, sent 2");
    expect(exact.text).not.toContain("⚠️ follow up");

    const under = buildOnboardingEmail(two, { stripeSession: "cs_1", paidTeamCount: 3 });
    expect(under.text).toContain("Team members: paid for 3, sent 2");
    expect(under.text).not.toContain("⚠️ follow up");

    const four = cleanOnboarding({
      businessName: "Fade Co",
      email: "a@b.ca",
      team: [member("Sam"), member("Priya"), member("Alex"), member("Kai")],
    });
    const over = buildOnboardingEmail(four, { stripeSession: "cs_1", paidTeamCount: 3 });
    expect(over.text).toContain("Team members: paid for 3, sent 4 ⚠️ follow up");
  });

  it("includes moved business details in the build email and omits empty ones (WEB-053)", () => {
    const d = cleanOnboarding({
      businessName: "Fade Co",
      email: "a@b.ca",
      businessType: "barbershop",
      city: "Calgary, AB",
      address: "123 Main St SW",
      instagram: "@fadeco",
      taxInfo: "123456789 RT0001",
      languages: ["English", "French"],
      domainPreference: "managed",
      domainName: "fadeco.ca",
      referrer: "Northline",
      team: [member("Sam")],
    });
    const { text } = buildOnboardingEmail(d);
    expect(text).toContain("Type: barbershop");
    expect(text).toContain("City: Calgary, AB");
    expect(text).toContain("Address: 123 Main St SW");
    expect(text).toContain("Instagram: @fadeco");
    expect(text).toContain("Tax / GST number: 123456789 RT0001");
    expect(text).toContain("Languages: English, French");
    expect(text).toContain("Web address: Register .ca domain — fadeco.ca");
    expect(text).toContain("Referred by: Northline");

    const bare = buildOnboardingEmail(cleanOnboarding({ businessName: "Fade Co", email: "a@b.ca", team: [member("Sam")] }));
    expect(bare.text).not.toContain("City:");
    expect(bare.text).not.toContain("Address:");
    expect(bare.text).not.toContain("Languages:");
    expect(bare.text).not.toContain("Web address:");
  });
});
