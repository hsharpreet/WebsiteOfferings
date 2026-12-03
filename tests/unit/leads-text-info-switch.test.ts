import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** WEB-119 (r100): app_settings.leads_text_info_on switch (default Off; active only with env flag + switch). */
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
  LEADS_TEXT_INFO_ACTOR,
  LEADS_TEXT_INFO_KEY,
  readLeadsTextInfoSwitch,
  setLeadsTextInfoSwitch,
} from "@/lib/leads/text-info-switch";

beforeEach(() => {
  mocks.dbSelect.mockReset();
  mocks.dbUpdate.mockReset();
  mocks.dbInsert.mockReset();
  mocks.isDbConfigured.mockReturnValue(true);
  delete process.env.LEADS_TEXT_INFO_ENABLED;
});

afterEach(() => {
  delete process.env.LEADS_TEXT_INFO_ENABLED;
});

describe("leads text-info admin switch (app_settings.leads_text_info_on)", () => {
  it("defaults to off when the row is missing even if LEADS_TEXT_INFO_ENABLED=1", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    mocks.dbSelect.mockResolvedValue([]);
    expect(await readLeadsTextInfoSwitch()).toEqual({
      available: true,
      envEnabled: true,
      enabled: false,
      active: false,
      updatedAt: null,
      updatedBy: null,
    });
  });

  it("stays inactive when env flag is off even if DB row is true", async () => {
    delete process.env.LEADS_TEXT_INFO_ENABLED;
    mocks.dbSelect.mockResolvedValue([
      { value: true, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" },
    ]);
    expect(await readLeadsTextInfoSwitch()).toEqual({
      available: true,
      envEnabled: false,
      enabled: true,
      active: false,
      updatedAt: "2026-12-03T18:00:00.000Z",
      updatedBy: "admin portal",
    });
  });

  it("is active only when both LEADS_TEXT_INFO_ENABLED=1 and DB row is true", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    mocks.dbSelect.mockResolvedValue([
      { value: true, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" },
    ]);
    expect(await readLeadsTextInfoSwitch()).toEqual({
      available: true,
      envEnabled: true,
      enabled: true,
      active: true,
      updatedAt: "2026-12-03T18:00:00.000Z",
      updatedBy: "admin portal",
    });
  });

  it("returns unavailable when DB is off or app_settings table is missing", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    mocks.isDbConfigured.mockReturnValue(false);
    expect(await readLeadsTextInfoSwitch()).toMatchObject({ available: false, envEnabled: true, enabled: false, active: false });
    expect(mocks.dbSelect).not.toHaveBeenCalled();

    mocks.isDbConfigured.mockReturnValue(true);
    mocks.dbSelect.mockRejectedValue(new DbError(404, '{"code":"PGRST205","message":"Could not find the table"}'));
    expect(await readLeadsTextInfoSwitch()).toMatchObject({ available: false, envEnabled: true, enabled: false, active: false });
  });

  it("updates an existing row or inserts a new row with actor 'admin portal'", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    mocks.dbUpdate.mockResolvedValue([
      { value: true, updated_at: "2026-12-03T19:00:00.000Z", updated_by: LEADS_TEXT_INFO_ACTOR },
    ]);
    const on = await setLeadsTextInfoSwitch(true);
    expect(on).toMatchObject({ available: true, envEnabled: true, enabled: true, active: true, updatedBy: "admin portal" });
    expect(mocks.dbUpdate.mock.calls[0][2]).toMatchObject({ value: true, updated_by: "admin portal" });
    expect(mocks.dbInsert).not.toHaveBeenCalled();

    mocks.dbUpdate.mockResolvedValue([]);
    mocks.dbInsert.mockResolvedValue({
      value: false,
      updated_at: "2026-12-03T19:05:00.000Z",
      updated_by: "admin portal",
    });
    const off = await setLeadsTextInfoSwitch(false);
    expect(off).toMatchObject({ available: true, envEnabled: true, enabled: false, active: false, updatedBy: "admin portal" });
    expect(mocks.dbInsert.mock.calls[0][1]).toMatchObject({
      key: LEADS_TEXT_INFO_KEY,
      value: false,
      updated_by: "admin portal",
    });
  });
});
