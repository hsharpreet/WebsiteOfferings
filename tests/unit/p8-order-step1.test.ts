import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { intakeCopy } from "@/lib/i18n/intake";
import { needsTeamPick } from "@/components/intake/IntakeForm";

const form = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
const css = readFileSync(join(process.cwd(), "app/styles/after-hours/base.css"), "utf8");

describe("P8 offer bar stays on one line", () => {
  it("is nowrap with ellipsis at every width", () => {
    expect(css).toMatch(/\.ah-offer-line \{[^}]*white-space: nowrap/);
    expect(css).toMatch(/\.ah-offer-line a \{[^}]*text-overflow: ellipsis/);
  });
});

describe("P8 step 1: code, bundle, team size", () => {
  it("pre-applies CHRISTMAS50 while the promo is live and offers the 60 switch on step 1", () => {
    expect(form).toContain("christmasPromoVisible() ? PROMO_CODES.monthly");
    expect(form).toContain("data.promoCode = liveCode()");
    expect(form).toContain("data-code-applied");
    expect(form).toContain("t.switchTo60(PROMO_CODES.prepaid");
    expect(form).toContain("t.switchTo50(PROMO_CODES.monthly");
  });

  it("step 3 is a summary: no code field and no code buttons", () => {
    const step3 = form.slice(form.indexOf("function StepReviewPay"), form.indexOf("{/* Quote */}"));
    expect(step3).not.toContain("intake-avail");
    expect(step3).not.toContain('id="promo"');
    expect(step3).toContain("data-applied-code");
  });

  it("the applied code still goes to checkout", () => {
    expect(form).toContain("code: data.promoCode");
  });

  it("shows a separate teal bundle line and a one-line note", () => {
    expect(form).toContain("cfg-bundle-line");
    expect(form).toContain("t.bundleWhy(");
    expect(css).toBeTruthy();
    const en = intakeCopy.en.s2;
    expect(en.bundleLine(2, 10, "$40", "$4.50")).toBe("Bundle: 2 products, extra 10% off −$40 setup, −$4.50/mo");
    expect(en.bundleWhy(10, 2)).toBe("Extra 10% off because you picked 2 products");
  });

  it("Booking needs a team size before Continue", () => {
    expect(needsTeamPick({ plan: "booking_only" })).toBe(true);
    expect(needsTeamPick({ plan: "website" })).toBe(true);
    expect(needsTeamPick({ plan: "website_basic" })).toBe(false);
    expect(needsTeamPick({ plan: "ai_only" })).toBe(false);
    expect(form).toContain("!needsTeamPick(data) || data.teamPicked");
    expect(intakeCopy.en.s2.teamPickHint).toBe("Pick your team size to continue");
    expect(intakeCopy.en.s2.teamAsk).toBe("How many team members take bookings?");
  });

  it("has French and Spanish for every new line", () => {
    for (const lang of ["fr", "es"] as const) {
      const s = intakeCopy[lang].s2;
      expect(s.teamAsk).toBeTruthy();
      expect(s.teamPickHint).toBeTruthy();
      expect(s.code50Applied("CHRISTMAS50", 50, 12)).toContain("CHRISTMAS50");
      expect(s.bundleLine(2, 10, "$40", "$4")).toContain("$40");
    }
  });
});
