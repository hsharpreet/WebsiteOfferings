import { beforeEach, describe, expect, it, vi } from "vitest";

/** WEB-066: the pause flag. A missing table is not a pause. */
const mocks = vi.hoisted(() => ({
  dbSelect: vi.fn(),
  dbUpdate: vi.fn(),
  dbInsert: vi.fn(),
  isDbConfigured: vi.fn(() => true),
}));

vi.mock("@/lib/db", () => {
  class DbError extends Error {
    status: number;
    body: string;
    constructor(status: number, body: string) {
      super(`db ${status}`);
      this.status = status;
      this.body = body;
    }
  }
  return {
    DbError,
    dbSelect: mocks.dbSelect,
    dbUpdate: mocks.dbUpdate,
    dbInsert: mocks.dbInsert,
    isDbConfigured: mocks.isDbConfigured,
  };
});

import { DbError } from "@/lib/db";
import {
  clampLeadsCount,
  LEADS_DAILY_COUNT_KEY,
  leadsDailyCount,
  readLeadsDailyCount,
  readLeadsDailyPause,
  setLeadsDailyCount,
  setLeadsDailyPause,
} from "@/lib/leads/daily-pause";

beforeEach(() => {
  mocks.dbSelect.mockReset();
  mocks.dbUpdate.mockReset();
  mocks.dbInsert.mockReset();
  mocks.isDbConfigured.mockReturnValue(true);
  delete process.env.LEADS_DAILY;
});

describe("leads daily pause flag", () => {
  it("reads the count from LEADS_DAILY and defaults to 30", () => {
    expect(leadsDailyCount()).toBe(30);
    process.env.LEADS_DAILY = "12";
    expect(leadsDailyCount()).toBe(12);
    process.env.LEADS_DAILY = "0";
    expect(leadsDailyCount()).toBe(30);
  });

  it("is not paused when the database is not configured", async () => {
    mocks.isDbConfigured.mockReturnValue(false);
    const state = await readLeadsDailyPause();
    expect(state).toMatchObject({ available: false, paused: false, count: 30 });
    expect(mocks.dbSelect).not.toHaveBeenCalled();
  });

  it("is not paused when the table is missing", async () => {
    mocks.dbSelect.mockRejectedValue(new DbError(404, '{"code":"PGRST205","message":"Could not find the table"}'));
    const state = await readLeadsDailyPause();
    expect(state).toMatchObject({ available: false, paused: false });
  });

  it("reads a paused row", async () => {
    mocks.dbSelect.mockResolvedValue([{ value: true, updated_at: "2026-11-25T15:00:00.000Z", updated_by: "leads dashboard" }]);
    const state = await readLeadsDailyPause();
    expect(state).toEqual({
      available: true,
      paused: true,
      count: 30,
      updatedAt: "2026-11-25T15:00:00.000Z",
      updatedBy: "leads dashboard",
    });
  });

  it("treats a missing row as on", async () => {
    mocks.dbSelect.mockResolvedValue([]);
    expect(await readLeadsDailyPause()).toMatchObject({ available: true, paused: false });
  });

  it("writes the flag and names the dashboard", async () => {
    mocks.dbUpdate.mockResolvedValue([{ value: true, updated_at: "2026-11-25T16:00:00.000Z", updated_by: "leads dashboard" }]);
    const state = await setLeadsDailyPause(true);
    expect(state.paused).toBe(true);
    expect(mocks.dbUpdate.mock.calls[0][2]).toMatchObject({ value: true, updated_by: "leads dashboard" });
    expect(mocks.dbInsert).not.toHaveBeenCalled();
  });

  it("inserts the row when the seed is missing", async () => {
    mocks.dbUpdate.mockResolvedValue([]);
    mocks.dbInsert.mockResolvedValue({ value: false, updated_at: "2026-11-25T16:00:00.000Z", updated_by: "leads dashboard" });
    const state = await setLeadsDailyPause(false);
    expect(state).toMatchObject({ available: true, paused: false });
    expect(mocks.dbInsert.mock.calls[0][1]).toMatchObject({ key: "leads_daily_paused", value: false });
  });

  it("cannot flip the switch when the table is missing", async () => {
    mocks.dbUpdate.mockRejectedValue(new DbError(404, "PGRST205"));
    expect(await setLeadsDailyPause(true)).toMatchObject({ available: false, paused: false });
  });
});

describe("leads daily count (app_settings.leads_daily_count, r111)", () => {
  it("clamps a count to 1–50 and falls back to the env default for non-finite values", () => {
    expect(clampLeadsCount(12)).toBe(12);
    expect(clampLeadsCount(0)).toBe(1);
    expect(clampLeadsCount(60)).toBe(50);
    expect(clampLeadsCount(1.5)).toBe(1);
    expect(clampLeadsCount("abc")).toBe(30);
    expect(clampLeadsCount(undefined)).toBe(30);
  });

  it("reads the stored count and falls back to the default when the row is missing", async () => {
    delete process.env.LEADS_DAILY;
    mocks.dbSelect.mockResolvedValue([
      { value: 25, updated_at: "2026-12-07T18:00:00.000Z", updated_by: "HQ dashboard" },
    ]);
    expect(await readLeadsDailyCount()).toEqual({
      available: true,
      count: 25,
      updatedAt: "2026-12-07T18:00:00.000Z",
      updatedBy: "HQ dashboard",
    });

    mocks.dbSelect.mockResolvedValue([]);
    expect(await readLeadsDailyCount()).toMatchObject({ available: true, count: 30 });
  });

  it("returns unavailable when the database is off", async () => {
    mocks.isDbConfigured.mockReturnValue(false);
    expect(await readLeadsDailyCount()).toMatchObject({ available: false, count: 30 });
    expect(mocks.dbSelect).not.toHaveBeenCalled();
  });

  it("writes the count and names the actor", async () => {
    mocks.dbUpdate.mockResolvedValue([
      { value: 25, updated_at: "2026-12-07T19:00:00.000Z", updated_by: "HQ dashboard" },
    ]);
    const state = await setLeadsDailyCount(25, "HQ dashboard");
    expect(state).toMatchObject({ available: true, count: 25, updatedBy: "HQ dashboard" });
    expect(mocks.dbUpdate.mock.calls[0][2]).toMatchObject({ value: 25, updated_by: "HQ dashboard" });
    expect(mocks.dbInsert).not.toHaveBeenCalled();
  });

  it("inserts the count row when missing", async () => {
    mocks.dbUpdate.mockResolvedValue([]);
    mocks.dbInsert.mockResolvedValue({
      value: 10,
      updated_at: "2026-12-07T19:00:00.000Z",
      updated_by: "HQ dashboard",
    });
    const state = await setLeadsDailyCount(10, "HQ dashboard");
    expect(state).toMatchObject({ available: true, count: 10 });
    expect(mocks.dbInsert.mock.calls[0][1]).toMatchObject({ key: LEADS_DAILY_COUNT_KEY, value: 10 });
  });
});
