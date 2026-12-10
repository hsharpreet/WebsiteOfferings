import { describe, expect, it } from "vitest";
import { buildClient } from "./build-client";
import { parseIntake } from "./intake";
import { cleanGoogleReviewUrl } from "./review-url";

const link = "https://g.page/r/CdEfGhIjKlMnEBM/review";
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
const problem = "Fix the Google review link: it must be a full https:// address.";

describe("cleanGoogleReviewUrl", () => {
  it("keeps an https link and trims it", () => {
    expect(cleanGoogleReviewUrl(`  ${link}\n`)).toBe(link);
  });

  it.each([
    "",
    "   ",
    "http://g.page/r/x/review",
    "g.page/r/x/review",
    "javascript:alert(1)",
    "https:g.page/r/x",
    "https://",
    "https://localhost/review",
    "https://user:pass@g.page/r/x",
    "https://g.page/r/x review",
    `https://g.page/${"a".repeat(300)}`,
  ])("rejects %j", (bad) => {
    expect(cleanGoogleReviewUrl(bad)).toBe("");
  });

  it("rejects non-strings", () => {
    for (const bad of [undefined, null, 42, {}]) expect(cleanGoogleReviewUrl(bad)).toBe("");
  });
});

describe("googleReviewUrl from intake to site", () => {
  it("is carried onto the site", () => {
    const { intake, problems } = parseIntake({ ...valid, googleReviewUrl: ` ${link} ` });
    expect(problems).toEqual([]);
    expect(buildClient(intake).site.googleReviewUrl).toBe(link);
  });

  it("is optional: empty adds no problem and no site field", () => {
    for (const googleReviewUrl of [undefined, "", "  "]) {
      const { intake, problems } = parseIntake({ ...valid, googleReviewUrl });
      expect(problems).toEqual([]);
      expect(buildClient(intake).site).not.toHaveProperty("googleReviewUrl");
    }
  });

  it("flags a bad link and leaves it off the site", () => {
    const { intake, problems } = parseIntake({ ...valid, googleReviewUrl: "http://g.page/r/x" });
    expect(problems).toEqual([problem]);
    expect(buildClient(intake).site).not.toHaveProperty("googleReviewUrl");
  });
});
