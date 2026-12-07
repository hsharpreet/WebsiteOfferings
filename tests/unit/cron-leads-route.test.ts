import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { LeadsDailyState } from "@/lib/leads/daily-pause";

/** WEB-066: a paused daily job must not call Google or Claude (findLeads / refreshLeads). */
const mocks = vi.hoisted(() => ({
  findLeads: vi.fn(async () => ({ added: 4 })),
  refreshLeads: vi.fn(async () => ({ refreshed: 1 })),
  readLeadsDailyPause: vi.fn(async (): Promise<LeadsDailyState> => ({
    available: true, paused: false, count: 30, updatedAt: null, updatedBy: null,
  })),
  readLeadsDailyCount: vi.fn(async () => ({
    available: true, count: 30, updatedAt: null, updatedBy: null,
  })),
}));

vi.mock("@/lib/leads/run", () => ({ findLeads: mocks.findLeads, refreshLeads: mocks.refreshLeads }));
vi.mock("@/lib/leads/daily-pause", () => ({
  readLeadsDailyPause: mocks.readLeadsDailyPause,
  readLeadsDailyCount: mocks.readLeadsDailyCount,
}));

import { POST } from "@/app/api/cron/leads/route";

const SECRET = "cron-test-secret";

function call(path = "/api/cron/leads", authorization = `Bearer ${SECRET}`) {
  return POST(new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: authorization ? { authorization } : {},
  }));
}

beforeEach(() => {
  process.env.CRON_SECRET = SECRET;
  delete process.env.LEADS_CITY;
  delete process.env.LEADS_DAILY;
  mocks.findLeads.mockClear();
  mocks.refreshLeads.mockClear();
  mocks.readLeadsDailyPause.mockReset();
  mocks.readLeadsDailyPause.mockResolvedValue({
    available: true, paused: false, count: 30, updatedAt: null, updatedBy: null,
  });
  mocks.readLeadsDailyCount.mockReset();
  mocks.readLeadsDailyCount.mockResolvedValue({
    available: true, count: 30, updatedAt: null, updatedBy: null,
  });
});

describe("POST /api/cron/leads pause switch", () => {
  it("does not call findLeads when the job is paused", async () => {
    mocks.readLeadsDailyPause.mockResolvedValue({
      available: true, paused: true, count: 30, updatedAt: "2026-11-25T15:00:00.000Z", updatedBy: "leads dashboard",
    });
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ paused: true, added: 0 });
    expect(mocks.findLeads).not.toHaveBeenCalled();
    expect(mocks.refreshLeads).not.toHaveBeenCalled();
  });

  it("does not refresh when the job is paused", async () => {
    mocks.readLeadsDailyPause.mockResolvedValue({
      available: true, paused: true, count: 30, updatedAt: null, updatedBy: null,
    });
    const res = await call("/api/cron/leads?refresh=5");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ paused: true, added: 0 });
    expect(mocks.refreshLeads).not.toHaveBeenCalled();
    expect(mocks.findLeads).not.toHaveBeenCalled();
  });

  it("still adds the day's businesses when the job is on", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ added: 4 });
    expect(mocks.findLeads).toHaveBeenCalledWith({ city: "Calgary, AB", type: "all", count: 30 });
    expect(mocks.refreshLeads).not.toHaveBeenCalled();
  });

  it("still refreshes when the job is on", async () => {
    process.env.LEADS_DAILY = "12";
    const res = await call("/api/cron/leads?refresh=3");
    expect(res.status).toBe(200);
    expect(mocks.refreshLeads).toHaveBeenCalledWith(3);
    expect(mocks.findLeads).not.toHaveBeenCalled();
  });

  it("rejects a call with no secret and does not look up the flag", async () => {
    const res = await call("/api/cron/leads", "");
    expect(res.status).toBe(401);
    expect(mocks.readLeadsDailyPause).not.toHaveBeenCalled();
    expect(mocks.findLeads).not.toHaveBeenCalled();
  });
});
