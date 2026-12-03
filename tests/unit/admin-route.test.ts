import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-081 + Run 81: /api/admin*, separate ADMIN_PASSWORD/bf_admin, 404 when off, 401 without bf_admin, no cross-cookie. */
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
  readLeadsDailyPause: vi.fn(async () => ({
    available: true,
    paused: false,
    count: 30,
    updatedAt: null,
    updatedBy: null,
  })),
  setLeadsDailyPause: vi.fn(async (paused: boolean, updatedBy = "leads dashboard") => ({
    available: true,
    paused,
    count: 30,
    updatedAt: "2026-11-30T16:00:00.000Z",
    updatedBy,
  })),
  readLeadsTextInfoSwitch: vi.fn(async () => ({
    available: true,
    envEnabled: process.env.LEADS_TEXT_INFO_ENABLED === "1",
    enabled: false,
    active: false,
    updatedAt: null,
    updatedBy: null,
  })),
  setLeadsTextInfoSwitch: vi.fn(async (enabled: boolean, updatedBy = "admin portal") => ({
    available: true,
    envEnabled: process.env.LEADS_TEXT_INFO_ENABLED === "1",
    enabled,
    active: process.env.LEADS_TEXT_INFO_ENABLED === "1" && enabled,
    updatedAt: "2026-12-03T19:00:00.000Z",
    updatedBy,
  })),
}));

vi.mock("@/lib/admin/data", () => ({
  loadAdminOverview: mocks.loadAdminOverview,
  loadAdminCustomerDetail: mocks.loadAdminCustomerDetail,
}));

vi.mock("@/lib/leads/daily-pause", () => ({
  readLeadsDailyPause: mocks.readLeadsDailyPause,
  setLeadsDailyPause: mocks.setLeadsDailyPause,
}));

vi.mock("@/lib/leads/text-info-switch", () => ({
  LEADS_TEXT_INFO_ACTOR: "admin portal",
  readLeadsTextInfoSwitch: mocks.readLeadsTextInfoSwitch,
  setLeadsTextInfoSwitch: mocks.setLeadsTextInfoSwitch,
}));

vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

import { GET as getOverview, POST as postOverview } from "@/app/api/admin/route";
import { GET as getDetail } from "@/app/api/admin/customers/[id]/route";
import { GET as getAdminDaily, POST as postAdminDaily } from "@/app/api/admin/daily/route";
import { GET as getAdminTextInfo, POST as postAdminTextInfo } from "@/app/api/admin/text-info/route";
import { GET as getLeadsDaily } from "@/app/api/leads/daily/route";
import { ADMIN_COOKIE, adminCookieForPassword } from "@/lib/admin/auth";
import { cookieForPassword as leadsCookieForPassword, LEADS_COOKIE } from "@/lib/leads/auth";

const ADMIN_PW = "separate-admin-password-2026";
const LEADS_PW = "separate-leads-password-2026";

function goodAdminCookie(): string {
  const value = adminCookieForPassword(ADMIN_PW);
  if (!value) throw new Error("admin password rejected");
  return `${ADMIN_COOKIE}=${value}`;
}

function goodLeadsCookie(): string {
  const value = leadsCookieForPassword(LEADS_PW);
  if (!value) throw new Error("leads password rejected");
  return `${LEADS_COOKIE}=${value}`;
}

function makeReq(
  url: string,
  init: { method?: string; cookie?: string; body?: unknown; ip?: string } = {},
) {
  const headers = new Headers();
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.body !== undefined) headers.set("content-type", "application/json");
  if (init.ip) headers.set("x-forwarded-for", init.ip);
  return new NextRequest(url, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

beforeEach(() => {
  process.env.ADMIN_PASSWORD = ADMIN_PW;
  process.env.LEADS_PASSWORD = LEADS_PW;
  process.env.STRIPE_SECRET_KEY = "sk_live_super_secret_do_not_leak";
  mocks.loadAdminOverview.mockClear();
  mocks.loadAdminCustomerDetail.mockClear();
  mocks.readLeadsDailyPause.mockClear();
  mocks.setLeadsDailyPause.mockClear();
  mocks.readLeadsTextInfoSwitch.mockClear();
  mocks.setLeadsTextInfoSwitch.mockClear();
  delete process.env.LEADS_TEXT_INFO_ENABLED;
});

afterEach(() => {
  delete process.env.ADMIN_PASSWORD;
  delete process.env.LEADS_TEXT_INFO_ENABLED;
});

describe("GET/POST /api/admin (WEB-081 + Run 81)", () => {
  it("returns 404 when ADMIN_PASSWORD is unset or too short, never falling back to LEADS_PASSWORD", async () => {
    delete process.env.ADMIN_PASSWORD;
    const res = await getOverview(makeReq("http://localhost/api/admin", { cookie: goodLeadsCookie() }));
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();

    const postRes = await postOverview(
      makeReq("http://localhost/api/admin", { method: "POST", body: { action: "login", password: LEADS_PW } }),
    );
    expect(postRes.status).toBe(404);

    process.env.ADMIN_PASSWORD = "too-short-1"; // 11 chars
    const shortRes = await getOverview(makeReq("http://localhost/api/admin"));
    expect(shortRes.status).toBe(404);
  });

  it("rejects unauthenticated requests and bf_leads cookies with 401", async () => {
    const res = await getOverview(makeReq("http://localhost/api/admin"));
    expect(res.status).toBe(401);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();

    const leadsOnly = await getOverview(makeReq("http://localhost/api/admin", { cookie: goodLeadsCookie() }));
    expect(leadsOnly.status).toBe(401);
    expect(mocks.loadAdminOverview).not.toHaveBeenCalled();

    const bogus = await getOverview(makeReq("http://localhost/api/admin", { cookie: `${ADMIN_COOKIE}=bogus` }));
    expect(bogus.status).toBe(401);
  });

  it("sets bf_admin (HttpOnly, Secure, SameSite=Strict, 8h) on valid ADMIN_PASSWORD and rejects LEADS_PASSWORD / wrong password", async () => {
    const wrong = await postOverview(
      makeReq("http://localhost/api/admin", {
        method: "POST",
        ip: "198.51.100.1",
        body: { action: "login", password: "wrong-password" },
      }),
    );
    expect(wrong.status).toBe(401);

    const leadsPwAttempt = await postOverview(
      makeReq("http://localhost/api/admin", {
        method: "POST",
        ip: "198.51.100.1",
        body: { action: "login", password: LEADS_PW },
      }),
    );
    expect(leadsPwAttempt.status).toBe(401);

    const ok = await postOverview(
      makeReq("http://localhost/api/admin", {
        method: "POST",
        ip: "198.51.100.1",
        body: { action: "login", password: ADMIN_PW },
      }),
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(ok.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const setCookie = ok.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ADMIN_COOKIE}=`);
    expect(setCookie).not.toContain(`${LEADS_COOKIE}=`);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("secure");
    expect(setCookie.toLowerCase()).toContain("samesite=strict");
    expect(setCookie.toLowerCase()).toContain("path=/");
    expect(setCookie.toLowerCase()).toContain("max-age=28800");
  });

  it("rate-limits login attempts per IP", async () => {
    for (let i = 0; i < 6; i++) {
      const r = await postOverview(
        makeReq("http://localhost/api/admin", {
          method: "POST",
          ip: "203.0.113.42",
          body: { action: "login", password: "nope" },
        }),
      );
      expect(r.status).toBe(401);
    }
    const blocked = await postOverview(
      makeReq("http://localhost/api/admin", {
        method: "POST",
        ip: "203.0.113.42",
        body: { action: "login", password: ADMIN_PW },
      }),
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("cache-control")).toBe("no-store");
  });

  it("clears bf_admin on logout", async () => {
    const res = await postOverview(
      makeReq("http://localhost/api/admin", { method: "POST", body: { action: "logout" } }),
    );
    expect(res.status).toBe(200);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ADMIN_COOKIE}=;`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
    expect(setCookie.toLowerCase()).toContain("samesite=strict");
  });

  it("returns overview with no-store and noindex and never leaks Stripe or password secrets", async () => {
    const res = await getOverview(makeReq("http://localhost/api/admin", { cookie: goodAdminCookie() }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const raw = await res.text();
    expect(raw).not.toContain("sk_live_");
    expect(raw).not.toContain(ADMIN_PW);
    expect(raw).not.toContain(LEADS_PW);
    const json = JSON.parse(raw) as { insights: { mrrEstimateCad: number } };
    expect(json.insights.mrrEstimateCad).toBe(180);
  });

  it("does not allow bf_admin to open /api/leads/daily", async () => {
    const res = await getLeadsDaily(makeReq("http://localhost/api/leads/daily", { cookie: goodAdminCookie() }));
    expect(res.status).toBe(401);
    expect(mocks.readLeadsDailyPause).not.toHaveBeenCalled();
  });
});

describe("GET /api/admin/customers/[id] (WEB-081 + Run 81)", () => {
  const id = "11111111-1111-4111-8111-111111111111";

  it("returns 404 when ADMIN_PASSWORD is unset", async () => {
    delete process.env.ADMIN_PASSWORD;
    const res = await getDetail(makeReq(`http://localhost/api/admin/customers/${id}`, { cookie: goodLeadsCookie() }), {
      params: Promise.resolve({ id }),
    });
    expect(res.status).toBe(404);
    expect(mocks.loadAdminCustomerDetail).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated and bf_leads requests with 401", async () => {
    const res = await getDetail(makeReq(`http://localhost/api/admin/customers/${id}`), {
      params: Promise.resolve({ id }),
    });
    expect(res.status).toBe(401);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");

    const leadsOnly = await getDetail(
      makeReq(`http://localhost/api/admin/customers/${id}`, { cookie: goodLeadsCookie() }),
      { params: Promise.resolve({ id }) },
    );
    expect(leadsOnly.status).toBe(401);
    expect(mocks.loadAdminCustomerDetail).not.toHaveBeenCalled();
  });

  it("returns 404 for unknown customer IDs and 200 for known customer with bf_admin", async () => {
    const missing = await getDetail(
      makeReq("http://localhost/api/admin/customers/nope", { cookie: goodAdminCookie() }),
      { params: Promise.resolve({ id: "nope" }) },
    );
    expect(missing.status).toBe(404);

    const ok = await getDetail(
      makeReq(`http://localhost/api/admin/customers/${id}`, { cookie: goodAdminCookie() }),
      { params: Promise.resolve({ id }) },
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(ok.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const json = (await ok.json()) as { customer: { requestNumber: string }; stripeDashboardRefundUrl: string };
    expect(json.customer.requestNumber).toBe("BF-123456");
    expect(json.stripeDashboardRefundUrl).toBe("https://dashboard.stripe.com/payments/pi_123");
  });
});

describe("GET/POST /api/admin/daily (Run 81)", () => {
  it("returns 404 when ADMIN_PASSWORD is unset and 401 for missing or bf_leads cookie", async () => {
    delete process.env.ADMIN_PASSWORD;
    expect((await getAdminDaily(makeReq("http://localhost/api/admin/daily"))).status).toBe(404);

    process.env.ADMIN_PASSWORD = ADMIN_PW;
    expect((await getAdminDaily(makeReq("http://localhost/api/admin/daily"))).status).toBe(401);
    expect(
      (await getAdminDaily(makeReq("http://localhost/api/admin/daily", { cookie: goodLeadsCookie() }))).status,
    ).toBe(401);
    expect(
      (
        await postAdminDaily(
          makeReq("http://localhost/api/admin/daily", {
            method: "POST",
            cookie: goodLeadsCookie(),
            body: { paused: true },
          }),
        )
      ).status,
    ).toBe(401);
    expect(mocks.readLeadsDailyPause).not.toHaveBeenCalled();
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });

  it("reads and flips the switch with bf_admin", async () => {
    const getRes = await getAdminDaily(makeReq("http://localhost/api/admin/daily", { cookie: goodAdminCookie() }));
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("cache-control")).toBe("no-store");
    expect(getRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");

    const postRes = await postAdminDaily(
      makeReq("http://localhost/api/admin/daily", {
        method: "POST",
        cookie: goodAdminCookie(),
        body: { paused: true },
      }),
    );
    expect(postRes.status).toBe(200);
    expect(mocks.setLeadsDailyPause).toHaveBeenCalledWith(true, "admin portal");
  });
});

describe("GET/POST /api/admin/text-info (WEB-119, r100)", () => {
  it("returns 404 when ADMIN_PASSWORD is unset and 401 for missing or bf_leads cookie", async () => {
    delete process.env.ADMIN_PASSWORD;
    expect((await getAdminTextInfo(makeReq("http://localhost/api/admin/text-info"))).status).toBe(404);

    process.env.ADMIN_PASSWORD = ADMIN_PW;
    expect((await getAdminTextInfo(makeReq("http://localhost/api/admin/text-info"))).status).toBe(401);
    expect(
      (await getAdminTextInfo(makeReq("http://localhost/api/admin/text-info", { cookie: goodLeadsCookie() }))).status,
    ).toBe(401);
    expect(
      (
        await postAdminTextInfo(
          makeReq("http://localhost/api/admin/text-info", {
            method: "POST",
            cookie: goodLeadsCookie(),
            body: { enabled: true },
          }),
        )
      ).status,
    ).toBe(401);
    expect(mocks.readLeadsTextInfoSwitch).not.toHaveBeenCalled();
    expect(mocks.setLeadsTextInfoSwitch).not.toHaveBeenCalled();
  });

  it("refuses to flip when LEADS_TEXT_INFO_ENABLED is off on the server (409 locked_off_on_server)", async () => {
    delete process.env.LEADS_TEXT_INFO_ENABLED;
    const res = await postAdminTextInfo(
      makeReq("http://localhost/api/admin/text-info", {
        method: "POST",
        cookie: goodAdminCookie(),
        body: { enabled: true },
      }),
    );
    expect(res.status).toBe(409);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await res.json()).toMatchObject({ error: "locked_off_on_server", envEnabled: false, active: false });
    expect(mocks.setLeadsTextInfoSwitch).not.toHaveBeenCalled();
  });

  it("reads and flips the switch with bf_admin when LEADS_TEXT_INFO_ENABLED=1", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    const getRes = await getAdminTextInfo(makeReq("http://localhost/api/admin/text-info", { cookie: goodAdminCookie() }));
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("cache-control")).toBe("no-store");
    expect(getRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await getRes.json()).toMatchObject({ available: true, envEnabled: true, enabled: false, active: false });

    const bad = await postAdminTextInfo(
      makeReq("http://localhost/api/admin/text-info", {
        method: "POST",
        cookie: goodAdminCookie(),
        body: { enabled: "yes" },
      }),
    );
    expect(bad.status).toBe(400);

    const onRes = await postAdminTextInfo(
      makeReq("http://localhost/api/admin/text-info", {
        method: "POST",
        cookie: goodAdminCookie(),
        body: { enabled: true },
      }),
    );
    expect(onRes.status).toBe(200);
    expect(mocks.setLeadsTextInfoSwitch).toHaveBeenCalledWith(true, "admin portal");
    expect(await onRes.json()).toMatchObject({ enabled: true, active: true, updatedBy: "admin portal" });

    const offRes = await postAdminTextInfo(
      makeReq("http://localhost/api/admin/text-info", {
        method: "POST",
        cookie: goodAdminCookie(),
        body: { enabled: false },
      }),
    );
    expect(offRes.status).toBe(200);
    expect(mocks.setLeadsTextInfoSwitch).toHaveBeenCalledWith(false, "admin portal");
    expect(await offRes.json()).toMatchObject({ enabled: false, active: false, updatedBy: "admin portal" });
  });
});
