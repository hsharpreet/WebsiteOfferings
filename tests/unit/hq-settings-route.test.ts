import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** r111 (WEB-136): GET/POST /api/hq/settings for the HQ dashboard's Settings → Bookfront switches. */
const mocks = vi.hoisted(() => ({
  readLeadsTextInfoSwitch: vi.fn(),
  setLeadsTextInfoSwitch: vi.fn(),
  readLeadsDailyPause: vi.fn(),
  setLeadsDailyPause: vi.fn(),
  readLeadsDailyCount: vi.fn(),
  setLeadsDailyCount: vi.fn(),
  readLeadEmailsSwitch: vi.fn(),
  setLeadEmailsSwitch: vi.fn(),
}));

vi.mock("@/lib/leads/lead-email-switch", () => ({
  readLeadEmailsSwitch: mocks.readLeadEmailsSwitch,
  setLeadEmailsSwitch: mocks.setLeadEmailsSwitch,
}));

vi.mock("@/lib/leads/text-info", () => ({
  leadsTextInfoEnabled: () => process.env.LEADS_TEXT_INFO_ENABLED === "1",
}));

vi.mock("@/lib/leads/text-info-switch", () => ({
  readLeadsTextInfoSwitch: mocks.readLeadsTextInfoSwitch,
  setLeadsTextInfoSwitch: mocks.setLeadsTextInfoSwitch,
}));

vi.mock("@/lib/leads/daily-pause", () => ({
  LEADS_DAILY_COUNT_MIN: 1,
  LEADS_DAILY_COUNT_MAX: 50,
  readLeadsDailyPause: mocks.readLeadsDailyPause,
  setLeadsDailyPause: mocks.setLeadsDailyPause,
  readLeadsDailyCount: mocks.readLeadsDailyCount,
  setLeadsDailyCount: mocks.setLeadsDailyCount,
}));

vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

import { GET, POST } from "@/app/api/hq/settings/route";

const SECRET = "hq-settings-secret-2026";

let textInfoState = {
  available: true,
  envEnabled: false,
  enabled: false,
  active: false,
  updatedAt: null as string | null,
  updatedBy: null as string | null,
};
let pauseState = {
  available: true,
  paused: false,
  count: 30,
  updatedAt: null as string | null,
  updatedBy: null as string | null,
};
let countState = {
  available: true,
  count: 30,
  updatedAt: null as string | null,
  updatedBy: null as string | null,
};

function makeReq(method: "GET" | "POST", opts: { auth?: string; body?: unknown } = {}) {
  const headers = new Headers();
  if (opts.auth !== undefined) headers.set("authorization", opts.auth);
  if (opts.body !== undefined) headers.set("content-type", "application/json");
  return new NextRequest("http://localhost/api/hq/settings", {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
}

beforeEach(() => {
  process.env.HQ_SETTINGS_SECRET = SECRET;
  let emails = { available: true, enabled: true, updatedAt: null as string | null, updatedBy: null as string | null };
  mocks.readLeadEmailsSwitch.mockReset().mockImplementation(async () => emails);
  mocks.setLeadEmailsSwitch.mockReset().mockImplementation(async (enabled: boolean, updatedBy: string) => {
    emails = { available: true, enabled, updatedAt: "2026-12-07T20:00:00.000Z", updatedBy };
    return emails;
  });
  delete process.env.LEADS_TEXT_INFO_ENABLED;

  textInfoState = {
    available: true,
    envEnabled: false,
    enabled: false,
    active: false,
    updatedAt: null,
    updatedBy: null,
  };
  pauseState = { available: true, paused: false, count: 30, updatedAt: null, updatedBy: null };
  countState = { available: true, count: 30, updatedAt: null, updatedBy: null };

  mocks.readLeadsTextInfoSwitch.mockReset().mockImplementation(async () => ({
    ...textInfoState,
    envEnabled: process.env.LEADS_TEXT_INFO_ENABLED === "1",
  }));
  mocks.setLeadsTextInfoSwitch.mockReset().mockImplementation(async (enabled: boolean, updatedBy = "admin portal") => {
    const envEnabled = process.env.LEADS_TEXT_INFO_ENABLED === "1";
    textInfoState = {
      available: true,
      envEnabled,
      enabled,
      active: envEnabled && enabled,
      updatedAt: "2026-12-07T20:00:00.000Z",
      updatedBy,
    };
    return textInfoState;
  });
  mocks.readLeadsDailyPause.mockReset().mockImplementation(async () => pauseState);
  mocks.setLeadsDailyPause.mockReset().mockImplementation(async (paused: boolean, updatedBy = "leads dashboard") => {
    pauseState = { available: true, paused, count: 30, updatedAt: "2026-12-07T20:00:00.000Z", updatedBy };
    return pauseState;
  });
  mocks.readLeadsDailyCount.mockReset().mockImplementation(async () => countState);
  mocks.setLeadsDailyCount.mockReset().mockImplementation(async (count: number, updatedBy = "leads dashboard") => {
    countState = { available: true, count, updatedAt: "2026-12-07T20:00:00.000Z", updatedBy };
    return countState;
  });
});

afterEach(() => {
  delete process.env.HQ_SETTINGS_SECRET;
  delete process.env.LEADS_TEXT_INFO_ENABLED;
});

describe("GET/POST /api/hq/settings (r111)", () => {
  it("returns 404 when HQ_SETTINGS_SECRET is unset and reads nothing", async () => {
    delete process.env.HQ_SETTINGS_SECRET;
    const getRes = await GET(makeReq("GET", { auth: `Bearer ${SECRET}` }));
    expect(getRes.status).toBe(404);
    expect(getRes.headers.get("cache-control")).toBe("no-store");

    const postRes = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadsDaily: true } }));
    expect(postRes.status).toBe(404);
    expect(mocks.readLeadsDailyPause).not.toHaveBeenCalled();
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });

  it("rejects missing, wrong, and non-Bearer secrets with 401", async () => {
    const noAuth = await GET(makeReq("GET"));
    expect(noAuth.status).toBe(401);

    const wrong = await GET(makeReq("GET", { auth: "Bearer wrong-secret" }));
    expect(wrong.status).toBe(401);

    const bare = await GET(makeReq("GET", { auth: SECRET }));
    expect(bare.status).toBe(401);

    expect(mocks.readLeadsTextInfoSwitch).not.toHaveBeenCalled();
  });

  it("GET returns both switches in the HQ shape and never leaks the secret", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    textInfoState = {
      available: true,
      envEnabled: true,
      enabled: true,
      active: true,
      updatedAt: "2026-12-07T18:00:00.000Z",
      updatedBy: "admin portal",
    };
    pauseState = {
      available: true,
      paused: true,
      count: 30,
      updatedAt: "2026-12-07T19:00:00.000Z",
      updatedBy: "leads dashboard",
    };
    countState = {
      available: true,
      count: 12,
      updatedAt: "2026-12-07T19:30:00.000Z",
      updatedBy: "HQ dashboard",
    };

    const res = await GET(makeReq("GET", { auth: `Bearer ${SECRET}` }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await res.json()).toEqual({
      textInfo: { on: true, locked: false, updatedAt: "2026-12-07T18:00:00.000Z", updatedBy: "admin portal" },
      leadsDaily: { on: false, count: 12, updatedAt: "2026-12-07T19:30:00.000Z", updatedBy: "HQ dashboard" },
      leadEmails: { on: true, locked: false, updatedAt: null, updatedBy: null },
      leadEmailTemplate: { fields: expect.any(Object), updatedAt: null, updatedBy: null, isDefault: true },
    });

    const raw = await GET(makeReq("GET", { auth: `Bearer ${SECRET}` })).then((r) => r.text());
    expect(raw).not.toContain(SECRET);
  });

  it("marks textInfo.locked when LEADS_TEXT_INFO_ENABLED is off and refuses to flip it (409)", async () => {
    delete process.env.LEADS_TEXT_INFO_ENABLED;
    const getRes = await GET(makeReq("GET", { auth: `Bearer ${SECRET}` }));
    expect(await getRes.json()).toMatchObject({ textInfo: { locked: true } });

    const postRes = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { textInfo: true } }));
    expect(postRes.status).toBe(409);
    expect(await postRes.json()).toMatchObject({ error: "locked_off_on_server", textInfo: { locked: true } });
    expect(mocks.setLeadsTextInfoSwitch).not.toHaveBeenCalled();
  });

  it("round-trips both switches with the 'HQ dashboard' actor", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    const res = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { textInfo: true, leadsDaily: true } }));
    expect(res.status).toBe(200);
    expect(mocks.setLeadsTextInfoSwitch).toHaveBeenCalledWith(true, "HQ dashboard");
    expect(mocks.setLeadsDailyPause).toHaveBeenCalledWith(false, "HQ dashboard");
    const json = await res.json();
    expect(json.textInfo.on).toBe(true);
    expect(json.textInfo.locked).toBe(false);
    expect(json.leadsDaily.on).toBe(true);
    expect(json.textInfo.updatedBy).toBe("HQ dashboard");
    expect(json.leadsDaily.updatedBy).toBe("HQ dashboard");
  });

  it("rejects leadsCount outside 1–50 or non-integer without writing", async () => {
    for (const bad of [0, 51, -1, 100, 1.5]) {
      const res = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadsCount: bad } }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "bad_count", min: 1, max: 50 });
    }
    const str = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadsCount: "25" } }));
    expect(str.status).toBe(400);
    expect(mocks.setLeadsDailyCount).not.toHaveBeenCalled();
  });

  it("sets a valid leadsCount and returns it", async () => {
    const res = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadsCount: 25 } }));
    expect(res.status).toBe(200);
    expect(mocks.setLeadsDailyCount).toHaveBeenCalledWith(25, "HQ dashboard");
    expect((await res.json()).leadsDaily).toMatchObject({ count: 25, updatedBy: "HQ dashboard" });
  });

  it("turns leadEmails off with the HQ actor and refuses a non-boolean", async () => {
    const res = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadEmails: false } }));
    expect(res.status).toBe(200);
    expect(mocks.setLeadEmailsSwitch).toHaveBeenCalledWith(false, "HQ dashboard");
    expect((await res.json()).leadEmails).toMatchObject({ on: false, updatedBy: "HQ dashboard" });

    const bad = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadEmails: "no" } }));
    expect(bad.status).toBe(400);
    expect(mocks.setLeadEmailsSwitch).toHaveBeenCalledTimes(1);
  });

  it("rejects non-boolean textInfo and leadsDaily with 400", async () => {
    const badText = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { textInfo: "yes" } }));
    expect(badText.status).toBe(400);
    const badDaily = await POST(makeReq("POST", { auth: `Bearer ${SECRET}`, body: { leadsDaily: 1 } }));
    expect(badDaily.status).toBe(400);
    expect(mocks.setLeadsTextInfoSwitch).not.toHaveBeenCalled();
    expect(mocks.setLeadsDailyPause).not.toHaveBeenCalled();
  });
});
