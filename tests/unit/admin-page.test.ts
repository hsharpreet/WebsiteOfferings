import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminOverviewResponse } from "@/lib/admin/types";

/** Run 81: /admin checks bf_admin on the server; nothing visible before login; bf_leads rejected; off when unset. */
const SAMPLE_OVERVIEW: AdminOverviewResponse = {
  insights: {
    signupsThisWeek: 3,
    signupsThisMonth: 7,
    signupsTotal: 14,
    testSignupsTotal: 0,
    mrrEstimateCad: 910,
    activeCustomers: 7,
    textsSentThisMonth: 120,
    textsIncludedThisMonth: 3500,
    demoBookingsThisMonth: 5,
    demoBookingsUpcoming: 2,
    demoBookingsTotal: 19,
    leadsCalled: 44,
    leadsTotal: 100,
    callAttemptsTotal: 51,
    stripeConfigured: true,
    stripeMode: "live",
  },
  customers: [
    {
      id: "11111111-1111-4111-8111-111111111111",
      requestNumber: "BF-123456",
      mode: "live",
      businessName: "Northline Barbers",
      ownerName: "Sam Lee",
      email: "sam@northline.ca",
      phone: "(403) 555-0142",
      smsOptIn: true,
      smsOptedOut: false,
      signupDate: "2026-11-24T17:00:00.000Z",
      createdAt: "2026-11-24T17:00:00.000Z",
      prepaidMonths: 1,
      billingMode: "monthly",
      onboardingReceived: true,
      planDisplay: "Custom Website + Booking",
      code: "",
      paidTodayCad: 1130,
      monthlyEstimateCad: 130,
      includedTextsMonthly: 500,
      includedMinutesMonthly: 0,
      status: "Active",
      statusTone: "active",
      stripe: {
        available: true,
        source: "stripe",
        subscriptionStatus: "active",
        lastPaymentDate: "2026-11-24T17:00:05.000Z",
        lastPaymentAmountCad: 1130,
        lastPaymentId: "pi_Live1",
        nextChargeDate: "2026-12-24T17:00:00.000Z",
        nextChargeAmountCad: 130,
        recurringMonthlyCad: 130,
        dashboardCustomerUrl: "https://dashboard.stripe.com/customers/cus_Live1",
        dashboardPaymentUrl: "https://dashboard.stripe.com/payments/pi_Live1",
        payments: [],
      },
    },
  ],
  generatedAt: "2026-11-30T16:00:00.000Z",
};

const mocks = vi.hoisted(() => {
  const cookieJar = new Map<string, string>();
  class NotFoundError extends Error {
    constructor() {
      super("NEXT_HTTP_ERROR_FALLBACK;404");
    }
  }
  return {
    cookieJar,
    NotFoundError,
    notFound: vi.fn(() => {
      throw new NotFoundError();
    }),
    loadAdminOverview: vi.fn(async () => SAMPLE_OVERVIEW),
  };
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = mocks.cookieJar.get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

vi.mock("@/lib/admin/data", () => ({
  loadAdminOverview: mocks.loadAdminOverview,
}));

import { AdminGate, metadata } from "@/app/admin/page";
import { ADMIN_COOKIE, adminCookieForPassword } from "@/lib/admin/auth";
import { cookieForPassword as leadsCookieForPassword, LEADS_COOKIE } from "@/lib/leads/auth";

const ADMIN_PW = "admin-page-secret-2026";
const LEADS_PW = "leads-page-secret-2026";

beforeEach(() => {
  process.env.ADMIN_PASSWORD = ADMIN_PW;
  process.env.LEADS_PASSWORD = LEADS_PW;
  mocks.cookieJar.clear();
  mocks.notFound.mockClear();
  mocks.loadAdminOverview.mockClear();
});

afterEach(() => {
  delete process.env.ADMIN_PASSWORD;
  delete process.env.LEADS_PASSWORD;
});

describe("/admin server component gate (Run 81)", () => {
  it("sets noindex, nofollow metadata", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("is OFF (calls notFound) when ADMIN_PASSWORD is unset, even if LEADS_PASSWORD is set", async () => {
    delete process.env.ADMIN_PASSWORD;
    mocks.cookieJar.set(LEADS_COOKIE, leadsCookieForPassword(LEADS_PW)!);

    await expect(AdminGate()).rejects.toBeInstanceOf(mocks.NotFoundError);
    expect(mocks.notFound).toHaveBeenCalledTimes(1);
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();
  });

  it("renders ONLY the password form (no data markup, no dashboard) when there is no cookie", async () => {
    const element = await AdminGate();
    const html = renderToStaticMarkup(element);

    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();
    expect(html).toContain("<form");
    expect(html).toContain('type="password"');
    expect(html).toContain("Sign in");
    expect(html).not.toContain("Northline Barbers");
    expect(html).not.toContain("Sam Lee");
    expect(html).not.toContain("BF-123456");
    expect(html).not.toContain("MRR estimate");
    expect(html).not.toContain("Sign-ups (live)");
    expect(html).not.toContain("Refund calculator");
    expect(html).not.toContain("Controls");
    expect(html).not.toContain("Daily new businesses");
    expect(html).not.toContain("Text them the info");
    expect(html).not.toContain("$910");
  });

  it("still renders ONLY the password form when only a valid bf_leads cookie is present", async () => {
    const leadsToken = leadsCookieForPassword(LEADS_PW)!;
    mocks.cookieJar.set(LEADS_COOKIE, leadsToken);

    const element = await AdminGate();
    const html = renderToStaticMarkup(element);

    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();
    expect(html).toContain("<form");
    expect(html).toContain('type="password"');
    expect(html).not.toContain("Northline Barbers");
    expect(html).not.toContain("MRR estimate");
    expect(html).not.toContain("Refund calculator");

    // Even if someone copies the bf_leads token into bf_admin, it must still be rejected.
    mocks.cookieJar.set(ADMIN_COOKIE, leadsToken);
    const spoofHtml = renderToStaticMarkup(await AdminGate());
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();
    expect(spoofHtml).toContain("<form");
    expect(spoofHtml).not.toContain("Northline Barbers");
  });

  it("loads and renders the dashboard when a valid bf_admin cookie is present", async () => {
    mocks.cookieJar.set(ADMIN_COOKIE, adminCookieForPassword(ADMIN_PW)!);

    const element = await AdminGate();
    const html = renderToStaticMarkup(element);

    expect(mocks.loadAdminOverview).toHaveBeenCalledTimes(1);
    expect(html).not.toContain('id="admin-pw"');
    expect(html).toContain("Northline Barbers");
    expect(html).toContain("BF-123456");
    expect(html).toContain("MRR estimate");
    expect(html).toContain("$910");
    expect(html).toContain("Refund calculator");
    expect(html).toContain("Controls");
    expect(html).toContain("Daily new businesses");
    expect(html).toContain("Text them the info");
  });

  it("keeps AdminLoginForm isolated with no dashboard imports or mount data fetches", () => {
    const src = readFileSync(join(process.cwd(), "components/admin/AdminLoginForm.tsx"), "utf8");
    expect(src).not.toContain("AdminView");
    expect(src).not.toContain("AdminControls");
    expect(src).not.toContain("RefundCalculator");
    expect(src).not.toContain("DailyPauseSwitch");
    expect(src).not.toContain("useEffect");
    expect(src).not.toContain("loadAdminOverview");
  });
});
