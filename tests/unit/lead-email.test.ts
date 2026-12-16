import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";

/** WEB-146: the /leads info email. No database and no real email: both are mocked. */
const mocks = vi.hoisted(() => ({
  dbSelect: vi.fn(),
  dbInsert: vi.fn(),
  dbUpdate: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  DbError: class DbError extends Error {
    constructor(
      public status: number,
      public body: string,
    ) {
      super(body);
    }
  },
  dbSelect: mocks.dbSelect,
  dbInsert: mocks.dbInsert,
  dbUpdate: mocks.dbUpdate,
  isDbConfigured: () => true,
}));
vi.mock("@/lib/leads/auth", () => ({
  LEADS_COOKIE: "leads",
  leadsEnabled: () => true,
  isLeadsCookieValid: (value?: string) => value === "ok",
}));
vi.mock("@/lib/rate-limit", () => ({ allowRequest: () => true, clientIp: () => "test" }));

import { GET, POST } from "@/app/api/leads/email/route";
import { DbError } from "@/lib/db";
import { cleanLeadEmail, leadEmailedLabel, leadInfoEmail } from "@/lib/leads/info-email";
import { readLeadEmailsSwitch } from "@/lib/leads/lead-email-switch";

const ID = "11111111-1111-1111-1111-111111111111";
let switchRows: unknown[] = [];
let recent: unknown[] = [];
let status = "new";
const OTHER = "22222222-2222-2222-2222-222222222222";
let history: unknown[] = [];
let stoppedLead = false;
let doubleRows: unknown[] = [];
let todayCount = 0;

const req = (body?: unknown, cookie = "ok") =>
  new NextRequest("http://localhost/api/leads/email", {
    method: body === undefined ? "GET" : "POST",
    headers: { cookie: `leads=${cookie}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const good = { id: ID, email: " Owner@Shop.ca ", interests: ["website", "ai"] };
const off = [{ value: false, updated_at: null, updated_by: null }];

beforeEach(() => {
  switchRows = [];
  recent = [];
  status = "new";
  history = [];
  stoppedLead = false;
  doubleRows = [];
  todayCount = 0;
  mocks.dbSelect.mockReset().mockImplementation(async (table: string, query: string) => {
    if (table === "app_settings") return switchRows;
    if (table === "call_list") {
      if (query.includes("status=eq.do_not_call")) return stoppedLead ? [{ id: OTHER }] : [];
      return [{ id: ID, name: "Joe's Barbers", status }];
    }
    if (query.includes("select=lead_id&")) return history;
    if (query.startsWith("lead_id=eq.")) return doubleRows;
    if (query.startsWith("result=in.")) return Array.from({ length: todayCount }, () => ({}));
    return recent;
  });
  mocks.dbInsert.mockReset().mockResolvedValue({ id: "row-1" });
  mocks.dbUpdate.mockReset().mockResolvedValue([]);
  mocks.fetch.mockReset().mockImplementation(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("LEAD_EMAIL_FROM", "");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("lead info email template", () => {
  it("includes only the ticked parts and the unsubscribe line", () => {
    const web = leadInfoEmail("Joe's Barbers", ["website"]).text;
    expect(web).toContain("Website or booking system");
    expect(web).not.toContain("Custom AI receptionist");
    expect(web).toContain("Reply STOP or unsubscribe");
    const ai = leadInfoEmail("Joe's Barbers", ["ai"]).text;
    expect(ai).toContain("Custom AI receptionist");
    expect(ai).not.toContain("Website or booking system");
  });

  it("claims only what is true about the AI receptionist (WEB-125, D-025)", () => {
    expect(leadInfoEmail("Joe's Barbers", ["ai"]).text).toContain(
      "It takes up to 2 calls at once, answers common questions, books appointments or takes a message.",
    );
    expect(leadInfoEmail("Joe's Barbers", ["ai"]).text).toContain("in the hours you choose");
    for (const interests of [["website"], ["ai"], ["website", "ai"]] as const) {
      const { subject, text } = leadInfoEmail("Joe's Barbers", [...interests]);
      expect(`${subject}\n${text}`).not.toMatch(/day or night|24\/7|always on|every call/i);
    }
  });

  it("accepts one address only", () => {
    expect(cleanLeadEmail(" A@B.ca ")).toBe("a@b.ca");
    for (const bad of ["", "a@b", "a@b.ca, c@d.ca", "Joe <a@b.ca>", 5]) expect(cleanLeadEmail(bad)).toBeNull();
  });

  it("labels the lead row in Alberta time", () => {
    expect(leadEmailedLabel("2026-12-11T02:00:00.000Z", ["website", "ai"])).toBe("Emailed 10 Dec · Website + AI");
  });
});

describe("lead emails switch", () => {
  it("is on with no row and off only when false is stored", async () => {
    expect((await readLeadEmailsSwitch()).enabled).toBe(true);
    switchRows = off;
    expect((await readLeadEmailsSwitch()).enabled).toBe(false);
  });
});

describe("/api/leads/email", () => {
  it("needs the leads password", async () => {
    expect((await POST(req(good, "no"))).status).toBe(401);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("sends from hello@ with Reply-To, BCC and the mailing address, and records it", async () => {
    expect((await POST(req(good))).status).toBe(200);
    const sent = JSON.parse(mocks.fetch.mock.calls[0][1].body as string);
    expect(sent).toMatchObject({
      from: "Bookfront <hello@bookfront.ca>",
      to: ["owner@shop.ca"],
      bcc: ["hello@bookfront.ca"],
      reply_to: "hello@bookfront.ca",
    });
    expect(sent.text).toContain("Contact details: https://bookfront.ca/about#contact");
    expect(sent.text).not.toContain("Laval");
    expect(sent.text).not.toContain("Edimbourg");
    expect(mocks.dbInsert).toHaveBeenCalledWith(
      "lead_emails",
      expect.objectContaining({ lead_id: ID, email: "owner@shop.ca", interests: ["website", "ai"], result: "sending" }),
    );
    expect(mocks.dbUpdate).toHaveBeenCalledWith("lead_emails", "id=eq.row-1", { result: "sent" });
  });

  it("records a failed send", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.fetch.mockImplementation(async () => new Response("no", { status: 500 }));
    expect((await POST(req(good))).status).toBe(502);
    expect(mocks.dbUpdate).toHaveBeenCalledWith("lead_emails", "id=eq.row-1", { result: "failed" });
  });

  it("blocks a second send within 7 days unless confirmed", async () => {
    recent = [{ sent_at: "2026-12-09T00:00:00.000Z" }];
    const res = await POST(req(good));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("too_soon");
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect((await POST(req({ ...good, confirm: true }))).status).toBe(200);
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when switched off, do-not-call, or badly filled in", async () => {
    expect((await POST(req({ ...good, email: "nope" }))).status).toBe(400);
    expect((await POST(req({ ...good, interests: [] }))).status).toBe(400);
    status = "do_not_call";
    expect((await POST(req(good))).status).toBe(409);
    status = "new";
    switchRows = off;
    expect((await POST(req(good))).status).toBe(503);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.dbInsert).not.toHaveBeenCalled();
  });

  it("never emails an address tied to a do-not-call lead, even with confirm", async () => {
    history = [{ lead_id: OTHER }];
    stoppedLead = true;
    for (const confirm of [false, true]) {
      const res = await POST(req({ ...good, confirm }));
      expect(res.status).toBe(409);
      expect((await res.json()).error).toBe("address_no_contact");
    }
    expect(mocks.fetch).not.toHaveBeenCalled();
    stoppedLead = false;
    expect((await POST(req(good))).status).toBe(200);
  });

  it("blocks a repeat within 60 seconds, even with confirm", async () => {
    doubleRows = [{ id: "row-0" }];
    const res = await POST(req({ ...good, confirm: true }));
    expect((await res.json()).error).toBe("just_sent");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("sends once when two clicks arrive together", async () => {
    const both = await Promise.all([POST(req(good)), POST(req(good))]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
  });

  it("stops at 100 emails a day", async () => {
    todayCount = 99;
    expect((await POST(req(good))).status).toBe(200);
    todayCount = 100;
    const res = await POST(req({ ...good, confirm: true }));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("daily_cap");
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
  });

  it("sends nothing before migration 0016 is applied", async () => {
    mocks.dbInsert.mockRejectedValue(new DbError(404, "PGRST205"));
    const res = await POST(req(good));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("not_ready");
    expect(mocks.fetch).not.toHaveBeenCalled();

    mocks.dbSelect.mockImplementation(async (table: string) => {
      if (table === "lead_emails") throw new DbError(404, "PGRST205");
      return [];
    });
    expect(await (await GET(req())).json()).toEqual({ on: true, ready: false, sent: [] });
  });

  it("migration 0016 turns RLS on and adds no policy", () => {
    const sql = readFileSync("supabase/migrations/0016_lead_emails.sql", "utf8");
    expect(sql).toContain("alter table lead_emails enable row level security");
    expect(sql).not.toContain("create policy");
  });
});
