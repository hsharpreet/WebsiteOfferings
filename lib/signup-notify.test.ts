import { describe, expect, it } from "vitest";
import {
  buildSignupEmail,
  buildSignupRecord,
  paidTeamExtrasFromMetadata,
  paidTeamTotalFromMetadata,
  type PaidSession,
} from "@/lib/signup-notify";

const session: PaidSession = {
  id: "cs_test_123",
  created: Date.UTC(2026, 10, 14, 3, 30) / 1000, // 13 Nov 2026, 8:30 PM in Alberta (UTC-7 has ended; UTC-6)
  livemode: false,
  amount_total: 23920,
  currency: "cad",
  customer: "cus_1",
  subscription: { id: "sub_1" },
  customer_details: { email: "jordan@example.com" },
  metadata: {
    business_name: "Northline Barber Co.",
    business_type: "barbershop",
    owner_name: "Jordan Smith",
    phone: "4035550123",
    sms_opt_in: "yes",
    city: "Calgary, AB",
    plan: "website",
    addons: "ai_receptionist,ai_premium",
    delivery: "priority",
    domain: "managed",
    wanted_domain: "northlinebarber.ca",
    languages: "English,French",
    christmas: "yes",
    trial_days: "35",
    notes: "Please use our red.",
    notes_2: " And the old logo.",
  },
};

describe("buildSignupRecord", () => {
  const record = buildSignupRecord(session);

  it("lists everything that was ordered in plain words", () => {
    expect(record.ordered).toBe("Business website with online booking + Custom AI Receptionist + Premium AI model + Priority delivery + Managed .ca domain");
    expect(record.domain).toBe("Register for them: northlinebarber.ca");
  });

  it("next monthly charge is one month after the order when there is no trial", () => {
    const r = buildSignupRecord({ ...session, metadata: { ...session.metadata, trial_days: "" } });
    expect(r.first_monthly_charge).toBe("2026-12-13");
  });

  it("uses Alberta dates and works out the first monthly charge", () => {
    expect(record.date).toBe("2026-11-13");
    expect(record.first_monthly_charge).toBe("2026-12-18");
  });

  it("carries the money, the code, the joined notes and the Stripe ids", () => {
    expect(record.paid_today).toBe("239.20 CAD");
    expect(record.code).toBe("CHRISTMAS");
    expect(record.notes).toBe("Please use our red. And the old logo.");
    expect(record.stripe_customer).toBe("cus_1");
    expect(record.stripe_subscription).toBe("sub_1");
    expect(record.mode).toBe("test");
  });

  it("describes an AI-only order without website details", () => {
    const ai = buildSignupRecord({ ...session, metadata: { plan: "ai_only", addons: "", business_name: "Lumen Dental" } });
    expect(ai.ordered).toBe("Custom AI Receptionist");
    expect(ai.domain).toBe("");
  });
});

describe("buildSignupEmail", () => {
  it("marks test payments, includes AI minutes with CHRISTMAS, and leaves out empty fields", () => {
    const { subject, text } = buildSignupEmail(buildSignupRecord(session));
    expect(subject).toContain("[TEST] New customer: Northline Barber Co.");
    expect(text).toContain("Phone: (403) 555-0123");
    expect(text).toContain("AI minutes: 200 + 100 bonus with CHRISTMAS (300 min/mo)");
    expect(text).not.toContain("Instagram:");
  });

  it("lists 200 min/mo for AI orders without CHRISTMAS", () => {
    const noCode = buildSignupRecord({ ...session, metadata: { ...session.metadata, christmas: "no" } });
    const { text } = buildSignupEmail(noCode);
    expect(text).toContain("AI minutes: 200 min/mo");
    expect(text).not.toContain("bonus with CHRISTMAS");
  });
});

describe("buildSignupRecord: CHRISTMAS prepaid year (ADR 0021)", () => {
  it("uses the recorded month-13 charge date and lists the prepaid year and team members", () => {
    const r = buildSignupRecord({
      ...session,
      metadata: { ...session.metadata, trial_days: "", addons: "", delivery: "standard", domain: "subdomain", team_members: "2", prepaid_months: "12", first_monthly_charge: "2027-11-13" },
    });
    expect(r.first_monthly_charge).toBe("2027-11-13");
    expect(r.ordered).toBe("Business website with online booking + 2 extra team members + 12 months prepaid");
  });
  it("lists the Phone bookings add-on on the AI alone", () => {
    const r = buildSignupRecord({ ...session, metadata: { ...session.metadata, plan: "ai_only", addons: "ai_booking", delivery: "", domain: "" } });
    expect(r.ordered).toBe("Custom AI Receptionist + Phone bookings with text confirmations");
  });
});

describe("buildSignupRecord: Premium AI only with the AI receptionist (WEB-032)", () => {
  it("does not list Premium on a website order without the AI", () => {
    const r = buildSignupRecord({ ...session, metadata: { ...session.metadata, addons: "ai_premium", delivery: "standard", domain: "subdomain" } });
    expect(r.ordered).toBe("Business website with online booking");
  });
  it("lists Premium on the AI alone", () => {
    const r = buildSignupRecord({ ...session, metadata: { ...session.metadata, plan: "ai_only", addons: "ai_premium", delivery: "", domain: "" } });
    expect(r.ordered).toBe("Custom AI Receptionist + Premium AI model");
  });
});

describe("paidTeamExtrasFromMetadata / paidTeamTotalFromMetadata (WEB-065)", () => {
  it("reads paid extras and computes total (1 included + extras) for booking plans", () => {
    expect(paidTeamExtrasFromMetadata({ plan: "website", team_members: "2" })).toBe(2);
    expect(paidTeamTotalFromMetadata({ plan: "website", team_members: "2" })).toBe(3);
    expect(paidTeamExtrasFromMetadata({ plan: "website", team_members: "0" })).toBe(0);
    expect(paidTeamTotalFromMetadata({ plan: "website", team_members: "0" })).toBe(1);
    expect(paidTeamExtrasFromMetadata({ plan: "website", team_members: "999" })).toBe(20);
    expect(paidTeamExtrasFromMetadata({ plan: "website", team_members: "bad" })).toBe(0);
  });

  it("returns undefined for plans without per-member billing or missing metadata", () => {
    expect(paidTeamExtrasFromMetadata(null)).toBeUndefined();
    expect(paidTeamTotalFromMetadata(undefined)).toBeUndefined();
    expect(paidTeamExtrasFromMetadata({ plan: "website_basic", team_members: "2" })).toBeUndefined();
    expect(paidTeamExtrasFromMetadata({ plan: "ai_only", team_members: "2" })).toBeUndefined();
  });
});
