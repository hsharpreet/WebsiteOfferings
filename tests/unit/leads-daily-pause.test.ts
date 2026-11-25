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
import { leadsDailyCount, readLeadsDailyPause, setLeadsDailyPause } from "@/lib/leads/daily-pause";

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
