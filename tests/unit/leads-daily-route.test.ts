import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-066 + WEB-119 (r100): /api/leads/daily is read-only for callers; flipping is admin-only (/api/admin/daily). */
const mocks = vi.hoisted(() => ({
  readLeadsDailyPause: vi.fn(async () => ({
    available: true, paused: false, count: 30, updatedAt: null, updatedBy: null,
  })),
  setLeadsDailyPause: vi.fn(async (paused: boolean) => ({
    available: true, paused, count: 30, updatedAt: "2026-11-25T16:00:00.000Z", updatedBy: "admin portal",
  })),
}));

vi.mock("@/lib/leads/daily-pause", () => ({
  readLeadsDailyPause: mocks.readLeadsDailyPause,
  setLeadsDailyPause: mocks.setLeadsDailyPause,
}));
vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

import { GET, POST } from "@/app/api/leads/daily/route";
import { cookieForPassword, LEADS_COOKIE } from "@/lib/leads/auth";

const PASSWORD = "leads-test-password";

function request(method: "GET" | "POST", opts: { cookie?: string; body?: unknown } = {}) {
  const headers = new Headers();
  if (opts.cookie) headers.set("cookie", opts.cookie);
  if (opts.body !== undefined) headers.set("content-type", "application/json");
  return new NextRequest("http://localhost/api/leads/daily", {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
}

function goodCookie(): string {
  const value = cookieForPassword(PASSWORD);
  if (!value) throw new Error("password was not accepted");
  return `${LEADS_COOKIE}=${value}`;
}

beforeEach(() => {
  process.env.LEADS_PASSWORD = PASSWORD;
  mocks.readLeadsDailyPause.mockClear();
  mocks.setLeadsDailyPause.mockClear();
});

describe("GET/POST /api/leads/daily (WEB-119 locked)", () => {
  it("rejects a read with no cookie", async () => {
    const res = await GET(request("GET"));
    expect(res.status).toBe(401);
    expect(mocks.readLeadsDailyPause).not.toHaveBeenCalled();
  });

  it("rejects a flip with no cookie", async () => {
    const res = await POST(request("POST", { body: { paused: true } }));
    expect(res.status).toBe(401);
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });

  it("rejects a wrong cookie", async () => {
    const res = await POST(request("POST", { cookie: `${LEADS_COOKIE}=not-the-cookie`, body: { paused: true } }));
    expect(res.status).toBe(401);
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });

  it("reads the flag for a signed-in caller", async () => {
    const res = await GET(request("GET", { cookie: goodCookie() }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ available: true, paused: false, count: 30 });
  });

  it("blocks a signed-in leads caller from flipping the daily scraping switch (403 admin_only)", async () => {
    const res = await POST(request("POST", { cookie: goodCookie(), body: { paused: true } }));
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: "admin_only" });
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });
});
