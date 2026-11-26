import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-081: /api/admin and /api/admin/customers/[id] auth, no-store, no secret leakage. */
const mocks = vi.hoisted(() => ({
  loadAdminOverview: vi.fn(async () => ({
    insights: {
      signupsThisWeek: 1,
      signupsThisMonth: 2,
      signupsTotal: 2,
      testSignupsTotal: 0,
      mrrEstimateCad: 180,
      activeCustomers: 2,
      textsSentThisMonth: 12,
      textsIncludedThisMonth: 500,
      demoBookingsThisMonth: 3,
      demoBookingsUpcoming: 1,
      demoBookingsTotal: 4,
      leadsCalled: 9,
      leadsTotal: 30,
      callAttemptsTotal: 11,
      stripeConfigured: true,
      stripeMode: "live" as const,
    },
    customers: [],
    generatedAt: "2026-11-26T16:00:00.000Z",
  })),
  loadAdminCustomerDetail: vi.fn(async (id: string) =>
    id === "11111111-1111-4111-8111-111111111111"
      ? {
          customer: { id, requestNumber: "BF-123456", businessName: "Northline Barbers" },
          record: { business_name: "Northline Barbers" },
          refundDefaults: {
            orderDate: "2026-11-20",
            cancelDate: "2026-11-26",
            setupPaid: 1000,
            prepaidPaid: 130,
            prepaidMonths: 1,
          },
          textsSentThisMonth: 4,
          timeline: [],
          stripeDashboardRefundUrl: "https://dashboard.stripe.com/payments/pi_123",
        }
      : null,
  ),
}));

vi.mock("@/lib/admin/data", () => ({
  loadAdminOverview: mocks.loadAdminOverview,
  loadAdminCustomerDetail: mocks.loadAdminCustomerDetail,
}));

vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

import { GET as getOverview, POST as postOverview } from "@/app/api/admin/route";
import { GET as getDetail } from "@/app/api/admin/customers/[id]/route";
import { cookieForPassword, LEADS_COOKIE } from "@/lib/leads/auth";

const PASSWORD = "admin-test-password";

function goodCookie(): string {
  const value = cookieForPassword(PASSWORD);
  if (!value) throw new Error("password rejected");
  return `${LEADS_COOKIE}=${value}`;
}

function makeReq(url: string, init: { method?: string; cookie?: string; body?: unknown } = {}) {
  const headers = new Headers();
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.body !== undefined) headers.set("content-type", "application/json");
  return new NextRequest(url, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

beforeEach(() => {
  process.env.LEADS_PASSWORD = PASSWORD;
  process.env.STRIPE_SECRET_KEY = "sk_live_super_secret_do_not_leak";
  mocks.loadAdminOverview.mockClear();
  mocks.loadAdminCustomerDetail.mockClear();
});

describe("GET/POST /api/admin (WEB-081)", () => {
  it("returns 501 when LEADS_PASSWORD is unset", async () => {
    delete process.env.LEADS_PASSWORD;
    const res = await getOverview(makeReq("http://localhost/api/admin"));
    expect(res.status).toBe(501);
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await getOverview(makeReq("http://localhost/api/admin"));
    expect(res.status).toBe(401);
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();

    const bad = await getOverview(makeReq("http://localhost/api/admin", { cookie: `${LEADS_COOKIE}=bogus` }));
    expect(bad.status).toBe(401);
  });

  it("sets the shared bf_leads cookie on valid login and rejects wrong passwords", async () => {
    const wrong = await postOverview(
      makeReq("http://localhost/api/admin", { method: "POST", body: { action: "login", password: "wrong" } }),
    );
    expect(wrong.status).toBe(401);

    const ok = await postOverview(
      makeReq("http://localhost/api/admin", { method: "POST", body: { action: "login", password: PASSWORD } }),
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get("set-cookie")).toContain(`${LEADS_COOKIE}=`);
  });

  it("returns overview with no-store and never leaks Stripe or password secrets", async () => {
    const res = await getOverview(makeReq("http://localhost/api/admin", { cookie: goodCookie() }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const raw = await res.text();
    expect(raw).not.toContain("sk_live_");
    expect(raw).not.toContain(PASSWORD);
    const json = JSON.parse(raw) as { insights: { mrrEstimateCad: number } };
    expect(json.insights.mrrEstimateCad).toBe(180);
  });
});

describe("GET /api/admin/customers/[id] (WEB-081)", () => {
  const id = "11111111-1111-4111-8111-111111111111";

  it("rejects unauthenticated requests with 401", async () => {
    const res = await getDetail(makeReq(`http://localhost/api/admin/customers/${id}`), {
      params: Promise.resolve({ id }),
    });
    expect(res.status).toBe(401);
    expect(mocks.loadAdminCustomerDetail).not.toHaveBeenCalled();
  });

  it("returns 404 for unknown customer IDs and 200 for known customer", async () => {
    const missing = await getDetail(makeReq("http://localhost/api/admin/customers/nope", { cookie: goodCookie() }), {
      params: Promise.resolve({ id: "nope" }),
    });
    expect(missing.status).toBe(404);

    const ok = await getDetail(makeReq(`http://localhost/api/admin/customers/${id}`, { cookie: goodCookie() }), {
      params: Promise.resolve({ id }),
    });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    const json = (await ok.json()) as { customer: { requestNumber: string }; stripeDashboardRefundUrl: string };
    expect(json.customer.requestNumber).toBe("BF-123456");
    expect(json.stripeDashboardRefundUrl).toBe("https://dashboard.stripe.com/payments/pi_123");
  });
});
