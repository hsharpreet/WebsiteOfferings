import { describe, expect, it } from "vitest";
import { buildDetailsReceivedEmail, buildWelcomeEmail } from "@/lib/customer-emails";
import { buildOnboardingEmail, cleanOnboarding, DEFAULT_HOURS } from "@/lib/onboarding-details";
import { buildSignupEmail, buildSignupRecord, customerSubject, signupLines } from "@/lib/signup-notify";

const record = buildSignupRecord({
  id: "cs_test_abc1234567",
  created: Date.UTC(2026, 10, 14, 20, 0) / 1000,
  livemode: true,
  amount_total: 11960,
  currency: "cad",
  customer_details: { email: "jordan@example.com" },
  metadata: { business_name: "Fade Co", owner_name: "Jordan Smith", plan: "website", delivery: "standard", trial_days: "45" },
});

describe("welcome email picks its text from what was ordered", () => {
  const url = "https://bookfront.ca";
  const withOrdered = (ordered: string) => buildWelcomeEmail({ ...record, ordered }, url).text;

  it("new-name website order gets the website email with the details link", () => {
    const text = withOrdered("Custom Website + Booking");
    expect(text).toContain("/onboarding?session_id=cs_test_abc1234567");
    expect(text).toContain("We build your website");
    expect(text).not.toContain("send you a number to test");
  });

  it.each(["Business website", "Business website with online booking", "Business Website + Text Reminders", "Sitio web de negocio"])(
    "old-name website order (%s) still gets the website email",
    (ordered) => {
      const text = withOrdered(ordered);
      expect(text).toContain("/onboarding?session_id=cs_test_abc1234567");
      expect(text).toContain("We build your website");
    },
  );

  it("AI-only order gets the AI text and no details link", () => {
    const text = withOrdered("Custom AI Receptionist");
    expect(text).toContain("We set up your Custom AI Receptionist");
    expect(text).not.toContain("/onboarding?session_id=");
    expect(text).toContain("Included AI minutes");
  });
});

describe("customer emails", () => {
  it("welcomes the customer with what they ordered and the details link", () => {
    const { subject, text } = buildWelcomeEmail(record, "https://bookfront.ca");
    expect(subject).toBe("Welcome to Bookfront: we have your order");
    expect(text).toContain("Hi Jordan,");
    expect(text).toContain("You ordered: Custom Website");
    expect(text).toContain("Paid today: 119.60 CAD");
    expect(text).toContain("https://bookfront.ca/onboarding?session_id=cs_test_abc1234567");
    expect(text).toContain("You accepted our Terms of Service on 2026-11-14: https://bookfront.ca/terms");
    expect(text).toContain("Refund and cancellation policy: https://bookfront.ca/refund");
    expect(text).toContain("What you get and when: https://bookfront.ca/what-you-get");
    expect(text).not.toMatch(/\n\n\n/);
  });

  it("places the Terms acceptance date, Refund policy and What you get and when links before the sign-off (WEB-065)", () => {
    const { text } = buildWelcomeEmail(record, "https://bookfront.ca");
    const termsIdx = text.indexOf("You accepted our Terms of Service on 2026-11-14: https://bookfront.ca/terms");
    const refundIdx = text.indexOf("Refund and cancellation policy: https://bookfront.ca/refund");
    const wygIdx = text.indexOf("What you get and when: https://bookfront.ca/what-you-get");
    const signOffIdx = text.indexOf("Questions? Reply to this email");
    expect(termsIdx).toBeGreaterThan(-1);
    expect(refundIdx).toBeGreaterThan(termsIdx);
    expect(wygIdx).toBeGreaterThan(refundIdx);
    expect(signOffIdx).toBeGreaterThan(wygIdx);
  });

  it("does not send an AI-only customer to the website details form, and lists 200 minutes without CHRISTMAS", () => {
    const ai = buildSignupRecord({ id: "cs_1", created: 1, livemode: false, amount_total: 1, currency: "cad", metadata: { plan: "ai_only" } });
    const { subject, text } = buildWelcomeEmail(ai, "https://bookfront.ca");
    expect(subject.startsWith("[TEST] ")).toBe(true);
    expect(text).not.toContain("/onboarding");
    expect(text).toContain("Hi there,");
    expect(text).toContain("Included AI minutes: 200 minutes a month.");
    expect(text).not.toContain("bonus minutes");
  });

  it("lists 200 + 100 bonus AI minutes (300) when ordered with CHRISTMAS, CHRISTMAS50, or CHRISTMAS60", () => {
    const aiXmas = buildSignupRecord({
      id: "cs_2",
      created: 1,
      livemode: true,
      amount_total: 296000,
      currency: "cad",
      metadata: { plan: "ai_only", christmas: "yes", prepaid_months: "12" },
    });
    const { text } = buildWelcomeEmail(aiXmas, "https://bookfront.ca");
    expect(text).toContain("Included AI minutes: 200 minutes a month + 100 bonus minutes with CHRISTMAS (300 minutes a month).");

    const ai50 = buildSignupRecord({
      id: "cs_50",
      created: 1,
      livemode: true,
      amount_total: 122500,
      currency: "cad",
      metadata: { plan: "ai_only", christmas: "yes", promo_code: "CHRISTMAS50", billing_mode: "monthly", prepaid_months: "0", first_monthly_charge: "2027-01-02" },
    });
    const { text: text50 } = buildWelcomeEmail(ai50, "https://bookfront.ca");
    expect(text50).toContain("Included AI minutes: 200 minutes a month + 100 bonus minutes with CHRISTMAS50 (300 minutes a month).");
    expect(text50).toContain("50% off your setup and your first month (CHRISTMAS50)");
    expect(text50).toContain("cancel anytime");

    const ai60 = buildSignupRecord({
      id: "cs_60",
      created: 1,
      livemode: true,
      amount_total: 296000,
      currency: "cad",
      metadata: { plan: "ai_only", christmas: "yes", promo_code: "CHRISTMAS60", billing_mode: "prepaid_year", prepaid_months: "12", first_monthly_charge: "2027-12-02" },
    });
    const { text: text60 } = buildWelcomeEmail(ai60, "https://bookfront.ca");
    expect(text60).toContain("CHRISTMAS60 prepaid year, 60% off");
  });

  it("confirms the details arrived", () => {
    const { subject, text } = buildDetailsReceivedEmail("Fade Co", 1);
    expect(subject).toBe("We have your details, Fade Co");
    expect(text).toContain("1 team member,");
  });
});

describe("one conversation per customer", () => {
  it("uses the same subject for the paid email and the matched details email, and repeats the order", () => {
    const paid = buildSignupEmail(record);
    const details = cleanOnboarding({
      businessName: "Fade Co",
      email: "jordan@example.com",
      team: [{ name: "Jordan", hours: DEFAULT_HOURS, services: [{ name: "Cut", durationMin: 30, priceCad: 35 }] }],
    });
    const full = buildOnboardingEmail(details, { stripeSession: record.stripe_session, signupLines: signupLines(record), subject: customerSubject(record) });
    expect(full.subject).toBe(paid.subject);
    expect(full.subject).toBe("New customer: Fade Co");
    expect(full.text).toContain("Team member 1: Jordan");
    expect(full.text).toContain("Paid today: 119.60 CAD");
  });
});
