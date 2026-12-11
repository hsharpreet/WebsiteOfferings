import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** E3: the lead email wording is editable from HQ (app_settings key lead_email_template). */
const store = vi.hoisted(() => ({ row: null as null | { value: unknown; updated_at: string; updated_by: string } }));

vi.mock("@/lib/db", () => ({
  dbSelect: async () => (store.row ? [store.row] : []),
  dbUpdate: async (_t: string, _q: string, patch: Record<string, unknown>) => {
    if (!store.row) return [];
    store.row = { ...store.row, ...(patch as typeof store.row) };
    return [store.row];
  },
  dbInsert: async (_t: string, row: Record<string, unknown>) => {
    store.row = row as unknown as typeof store.row;
    return store.row;
  },
  isDbConfigured: () => true,
}));
vi.mock("@/lib/rate-limit", () => ({ allowRequest: () => true, clientIp: () => "test" }));
vi.mock("@/lib/leads/text-info", () => ({ leadsTextInfoEnabled: () => false }));
vi.mock("@/lib/leads/text-info-switch", () => ({
  readLeadsTextInfoSwitch: async () => ({ available: true, envEnabled: false, enabled: false, updatedAt: null, updatedBy: null }),
  setLeadsTextInfoSwitch: vi.fn(),
}));
vi.mock("@/lib/leads/lead-email-switch", () => ({
  readLeadEmailsSwitch: async () => ({ available: true, enabled: true, updatedAt: null, updatedBy: null }),
  setLeadEmailsSwitch: vi.fn(),
}));
vi.mock("@/lib/leads/daily-pause", () => ({
  LEADS_DAILY_COUNT_MIN: 1,
  LEADS_DAILY_COUNT_MAX: 50,
  isMissingSettingsTable: () => false,
  readLeadsDailyPause: async () => ({ available: true, paused: false, updatedAt: null, updatedBy: null }),
  readLeadsDailyCount: async () => ({ available: true, count: 30, updatedAt: null, updatedBy: null }),
  setLeadsDailyPause: vi.fn(),
  setLeadsDailyCount: vi.fn(),
}));
vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: async () => undefined };
});

import { GET, POST } from "@/app/api/hq/settings/route";
import { leadInfoEmail } from "@/lib/leads/info-email";
import { DEFAULT_LEAD_EMAIL_TEMPLATE, validateLeadEmailTemplate } from "@/lib/leads/lead-email-template";
import { leadEmailTemplateForSend } from "@/lib/leads/lead-email-template-store";

const SECRET = "hq-settings-secret-2026";
const req = (method: "GET" | "POST", body?: unknown) =>
  new NextRequest("http://localhost/api/hq/settings", {
    method,
    headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const edited = { ...DEFAULT_LEAD_EMAIL_TEMPLATE, closing: "Thanks,\nHarry", subjectAi: "Never lose a call at {business}" };

beforeEach(() => {
  process.env.HQ_SETTINGS_SECRET = SECRET;
  store.row = null;
});

describe("validateLeadEmailTemplate", () => {
  it("accepts the defaults", () => {
    expect(validateLeadEmailTemplate(DEFAULT_LEAD_EMAIL_TEMPLATE).ok).toBe(true);
  });
  it.each(["day or night", "24/7", "24x7", "Always on", "every call", "Never miss"])("refuses %s", (phrase) => {
    const r = validateLeadEmailTemplate({ ...DEFAULT_LEAD_EMAIL_TEMPLATE, aiBlock: `We answer ${phrase}.` });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain(phrase.toLowerCase());
  });
  it("limits length, subject line breaks, placeholders and markup", () => {
    const bad = (patch: object) => validateLeadEmailTemplate({ ...DEFAULT_LEAD_EMAIL_TEMPLATE, ...patch }).ok;
    expect(bad({ subjectAi: "x".repeat(121) })).toBe(false);
    expect(bad({ intro: "x".repeat(601) })).toBe(false);
    expect(bad({ subjectBoth: "Line one\nLine two" })).toBe(false);
    expect(bad({ closing: "Hi {name}" })).toBe(false);
    expect(bad({ closing: "<b>Hi</b>" })).toBe(false);
    expect(bad({ closing: "" })).toBe(false);
    expect(bad({ closing: "Hi {business}" })).toBe(true);
  });
});

describe("leadInfoEmail with a template", () => {
  it("default output is unchanged", () => {
    const { subject, text } = leadInfoEmail("Joe's Barbers", ["website", "ai"]);
    expect(subject).toBe("A website and AI receptionist for Joe's Barbers");
    expect(text).toContain("We called Joe's Barbers");
    expect(text).toContain("Thank you,\nThe Bookfront team");
    expect(text).toContain("https://bookfront.ca/pricing");
    expect(text).toContain("Reply STOP or unsubscribe");
  });
  it("uses edited wording but keeps the fixed lines", () => {
    const { subject, text } = leadInfoEmail("Joe's Barbers", ["ai"], edited);
    expect(subject).toBe("Never lose a call at Joe's Barbers");
    expect(text).toContain("Thanks,\nHarry");
    expect(text).toContain("https://bookfront.ca/pricing");
    expect(text).toContain("Reply STOP or unsubscribe");
  });
});

describe("/api/hq/settings leadEmailTemplate", () => {
  it("GET returns the default when nothing is saved", async () => {
    const body = await (await GET(req("GET"))).json();
    expect(body.leadEmailTemplate).toEqual({
      fields: DEFAULT_LEAD_EMAIL_TEMPLATE,
      updatedAt: null,
      updatedBy: null,
      isDefault: true,
    });
  });
  it("POST saves, the send path reads it at once, and reset goes back to default", async () => {
    const res = await POST(req("POST", { leadEmailTemplate: edited }));
    expect(res.status).toBe(200);
    const saved = (await res.json()).leadEmailTemplate;
    expect(saved.isDefault).toBe(false);
    expect(saved.fields.closing).toBe("Thanks,\nHarry");
    expect(saved.updatedBy).toBeTruthy();
    expect((await leadEmailTemplateForSend()).closing).toBe("Thanks,\nHarry");

    const reset = await (await POST(req("POST", { leadEmailTemplateReset: true }))).json();
    expect(reset.leadEmailTemplate.isDefault).toBe(true);
    expect(await leadEmailTemplateForSend()).toEqual(DEFAULT_LEAD_EMAIL_TEMPLATE);
  });
  it("POST refuses overclaims with a clear 400 and writes nothing", async () => {
    const res = await POST(req("POST", { leadEmailTemplate: { ...edited, aiBlock: "We answer 24/7." } }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("bad_template");
    expect(body.message).toContain("24/7");
    expect(body.field).toBe("aiBlock");
    expect(store.row).toBeNull();
  });
  it("a broken stored value falls back to the defaults", async () => {
    store.row = { value: { subjectAi: 5 }, updated_at: "2026-12-11T00:00:00Z", updated_by: "x" };
    expect(await leadEmailTemplateForSend()).toEqual(DEFAULT_LEAD_EMAIL_TEMPLATE);
  });
});
