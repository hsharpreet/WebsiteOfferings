import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { smsSegments } from "@/lib/booking/texts";
import type { Lead } from "@/lib/leads/types";

const mocks = vi.hoisted(() => ({
  dbSelect: vi.fn(),
  dbUpdate: vi.fn(),
  dbCount: vi.fn(),
  sendSmsVoipms: vi.fn(),
}));

let textInfoSwitchRow: { value: unknown; updated_at: string | null; updated_by: string | null }[] = [];

vi.mock("@/lib/db", () => ({
  DbError: class DbError extends Error {
    status: number;
    body: string;
    constructor(status: number, body: string) {
      super(`db ${status}`);
      this.status = status;
      this.body = body;
    }
  },
  isDbConfigured: () => true,
  dbSelect: mocks.dbSelect,
  dbUpdate: mocks.dbUpdate,
  dbCount: mocks.dbCount,
}));

vi.mock("@/lib/sms", async () => {
  const actual = await vi.importActual<typeof import("@/lib/sms")>("@/lib/sms");
  return { ...actual, sendSmsVoipms: mocks.sendSmsVoipms };
});

import { POST } from "@/app/api/leads/text-info/route";
import {
  NOT_SMS_MESSAGE,
  SMS_TIMEOUT_MESSAGE,
  TEXTS_OFF_MESSAGE,
  infoTextPartUnits,
  splitInfoText,
} from "@/lib/leads/text-info";
import { cookieForPassword, LEADS_COOKIE } from "@/lib/leads/auth";
import { CANCEL, CHRISTMAS_CAP, money, PRICING } from "@/lib/pricing";

const PASSWORD = "leads-test-password";
const ID = "11111111-1111-4111-8111-111111111111";

function lead(over: Partial<Lead> = {}): Lead {
  return {
    id: ID,
    name: "Ada Cuts",
    category: "Barber",
    phone: "4035550199",
    address: "1 Street",
    city: "Calgary",
    website: "",
    maps_url: "",
    rating: null,
    review_count: null,
    site_verdict: "none",
    site_summary: "",
    site_platform: "",
    site_year: null,
    site_report: {},
    pointers: [],
    opening_line: "",
    score: 1,
    status: "interested",
    notes: "Spoke to Sam.",
    follow_up: null,
    last_called_at: null,
    batch_date: "2026-12-01",
    consent_text_at: null,
    consent_note: null,
    info_text_sent_at: null,
    ...over,
  };
}

function goodCookie(): string {
  const value = cookieForPassword(PASSWORD);
  if (!value) throw new Error("password was not accepted");
  return `${LEADS_COOKIE}=${value}`;
}

function request(body: unknown, cookie = goodCookie()) {
  const headers = new Headers({ "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  return new NextRequest("http://localhost/api/leads/text-info", { method: "POST", headers, body: JSON.stringify(body) });
}

beforeEach(() => {
  process.env.LEADS_PASSWORD = PASSWORD;
  process.env.LEADS_TEXT_INFO_ENABLED = "1";
  process.env.VOIPMS_API_USER = "owner@example.com";
  process.env.VOIPMS_API_PASSWORD = "api-secret";
  process.env.VOIPMS_DID = "4035550100";
  mocks.dbSelect.mockReset();
  mocks.dbUpdate.mockReset();
  mocks.dbCount.mockReset();
  mocks.sendSmsVoipms.mockReset();
  textInfoSwitchRow = [{ value: true, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" }];
  mocks.dbSelect.mockImplementation(async (table: string) => {
    if (table === "app_settings") return textInfoSwitchRow;
    return [lead()];
  });
  mocks.dbCount.mockResolvedValue(0);
  mocks.sendSmsVoipms.mockResolvedValue({ ok: true, sid: "55" });
  mocks.dbUpdate.mockImplementation(async (_table: string, _query: string, patch: Record<string, unknown>) => [{ ...lead(), ...patch }]);
});

afterEach(() => {
  delete process.env.LEADS_TEXT_INFO_ENABLED;
  delete process.env.VOIPMS_API_USER;
  delete process.env.VOIPMS_API_PASSWORD;
  delete process.env.VOIPMS_DID;
});

describe("POST /api/leads/text-info", () => {
  it("rejects a caller who is not signed in and sends nothing", async () => {
    const res = await POST(request({ id: ID, consent: true }, ""));
    expect(res.status).toBe(401);
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });

  it("requires a verbal yes and does not send without it", async () => {
    const res = await POST(request({ id: ID, consent: false }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "no_consent" });
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbSelect).not.toHaveBeenCalled();
  });

  it("sends nothing when the env flag is off even if the admin switch is on", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "";
    textInfoSwitchRow = [{ value: true, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" }];
    const res = await POST(request({ id: ID, consent: true }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "texts_off", message: TEXTS_OFF_MESSAGE });
    expect(TEXTS_OFF_MESSAGE).toBe("Texts are off. The owner can turn them on in the Admin portal.");
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbSelect).not.toHaveBeenCalled();
  });

  it("sends nothing when the env flag is on but the admin switch is off or missing", async () => {
    process.env.LEADS_TEXT_INFO_ENABLED = "1";
    textInfoSwitchRow = [{ value: false, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" }];
    const resOff = await POST(request({ id: ID, consent: true }));
    expect(resOff.status).toBe(503);
    expect(await resOff.json()).toEqual({ error: "texts_off", message: TEXTS_OFF_MESSAGE });
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbSelect.mock.calls.some(([table]) => table === "call_list")).toBe(false);

    mocks.dbSelect.mockClear();
    textInfoSwitchRow = [];
    const resMissing = await POST(request({ id: ID, consent: true }));
    expect(resMissing.status).toBe(503);
    expect(await resMissing.json()).toEqual({ error: "texts_off", message: TEXTS_OFF_MESSAGE });
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbSelect.mock.calls.some(([table]) => table === "call_list")).toBe(false);
  });

  it("sends nothing when the VoIP.ms keys are missing", async () => {
    delete process.env.VOIPMS_API_PASSWORD;
    const res = await POST(request({ id: ID, consent: true }));
    expect(res.status).toBe(503);
    expect((await res.json()).message).toBe(TEXTS_OFF_MESSAGE);
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
  });

  it("refuses a second text inside 24 hours", async () => {
    mocks.dbSelect.mockImplementation(async (table: string) =>
      table === "app_settings" ? textInfoSwitchRow : [lead({ info_text_sent_at: new Date().toISOString() })],
    );
    const res = await POST(request({ id: ID, consent: true }));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("too_soon");
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });

  it("does not mark a landline as sent", async () => {
    mocks.sendSmsVoipms.mockResolvedValue({ ok: false, error: "sms_failed" });
    const res = await POST(request({ id: ID, consent: true }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      error: "not_sms",
      message: NOT_SMS_MESSAGE,
      results: [
        {
          to: "+14035550199",
          display: "(403) 555-0199",
          status: "sms_failed",
          error: "sms_failed",
          partsSent: 0,
          partsTotal: 4,
          failedPart: 1,
        },
      ],
    });
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(1);
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });

  it("returns sms_timeout (not not_sms/sms_failed), logs it, never retries, and leaves the 24h lock unset on timeout or unreachable", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    try {
      for (const providerError of ["sms_timeout", "unreachable"] as const) {
        mocks.sendSmsVoipms.mockClear();
        mocks.dbUpdate.mockClear();
        warnSpy.mockClear();
        mocks.sendSmsVoipms.mockResolvedValue({ ok: false, error: providerError });

        const res = await POST(request({ id: ID, consent: true, to: ["(514) 562-2150"] }));
        expect(res.status).toBe(504);
        expect(await res.json()).toEqual({
          error: "sms_timeout",
          message: SMS_TIMEOUT_MESSAGE,
          partsTotal: 4,
          failedPart: 1,
          results: [
            {
              to: "+15145622150",
              display: "(514) 562-2150",
              status: "sms_timeout",
              error: "sms_timeout",
              partsSent: 0,
              partsTotal: 4,
              failedPart: 1,
            },
          ],
        });
        expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(1);
        expect(mocks.dbUpdate).not.toHaveBeenCalled();
        expect(warnSpy).toHaveBeenCalledWith(
          "[leads] text-info timeout",
          ID,
          "all",
          "en",
          providerError,
          "part 1/4",
          "***2150",
        );
      }

      // Because no 24-hour lock was set on timeout, a manual retry works cleanly.
      mocks.sendSmsVoipms.mockReset();
      mocks.sendSmsVoipms.mockResolvedValue({ ok: true, sid: "retry-1" });
      const retry = await POST(request({ id: ID, consent: true, to: ["(514) 562-2150"] }));
      expect(retry.status).toBe(200);
      expect(mocks.dbUpdate).toHaveBeenCalledTimes(1);
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("sends split labeled parts sequentially from VoIP.ms to default lead number with caller name and constants from lib/pricing.ts", async () => {
    const res = await POST(request({ id: ID, consent: true, locale: "en", caller: "Ada", notes: "Spoke to Sam." }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      sid: string;
      parts: string[];
      sentMessage: string;
      results: { to: string; status: string; partsSent?: number; partsTotal?: number }[];
    };
    expect(body.parts).toEqual(splitInfoText(body.sentMessage).parts);
    expect(body.parts).toHaveLength(4);
    expect(body.results).toEqual([
      {
        to: "+14035550199",
        display: "(403) 555-0199",
        status: "sent",
        sid: "55,55,55,55",
        partsSent: 4,
        partsTotal: 4,
      },
    ]);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(4);
    const sentParts = mocks.sendSmsVoipms.mock.calls.map((c) => c[1] as string);
    expect(mocks.sendSmsVoipms.mock.calls.every((c) => c[0] === "+14035550199")).toBe(true);
    expect(sentParts).toEqual(body.parts);
    sentParts.forEach((part, idx) => {
      expect(part.startsWith(`(${idx + 1}/4) `)).toBe(true);
      expect(infoTextPartUnits(part, "gsm7")).toBeLessThanOrEqual(160);
    });
    expect(sentParts[sentParts.length - 1]).toContain("Reply STOP to opt out.");
    const message = body.sentMessage;
    expect(message).toContain("Hi, it's Ada from Bookfront.");
    expect(message).not.toContain("Kimmi");
    expect(message).not.toContain("1)");
    expect(message).toContain("24x7");
    expect(message).toContain(`first ${CHRISTMAS_CAP} businesses`);
    expect(message).toContain(`from ${money(PRICING.basicMonthlyLaunch)}/mo`);
    expect(message).toContain("CHRISTMAS60");
    expect(message).toContain("CHRISTMAS50");
    expect(message).toContain(`${CANCEL.days}-day full refund`);
    expect(message).toContain("/pricing");
    expect(message).toContain("/demos");
    expect(message).toContain(PRICING.contactPhoneDisplay);
    expect(message).toContain("Reply STOP to opt out.");
    expect(smsSegments(message).segments).toBeLessThanOrEqual(4);
    const patch = mocks.dbUpdate.mock.calls[0][2] as { consent_note: string; notes: string; info_text_sent_at: string; consent_text_at: string };
    expect(patch.consent_note).toBe("verbal yes on call by Ada");
    expect(patch.consent_text_at).toBe(patch.info_text_sent_at);
    expect(patch.notes).toContain("Spoke to Sam.");
    expect(patch.notes).toContain("Info text sent: all to (403) 555-0199 (verbal yes, Ada)");
    expect(mocks.dbCount).toHaveBeenCalled();
  });

  it("defaults the SMS greeting to Kimmi when caller is omitted", async () => {
    const res = await POST(request({ id: ID, consent: true, locale: "en" }));
    expect(res.status).toBe(200);
    const [, firstPart] = mocks.sendSmsVoipms.mock.calls[0] as [string, string];
    expect(firstPart).toContain("Hi, it's Kimmi from Bookfront.");
  });

  it("rejects an invalid interest with 400 without reading the DB or sending", async () => {
    for (const bad of ["invalid", "", 123, null]) {
      const res = await POST(request({ id: ID, consent: true, interest: bad }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "bad_interest" });
    }
    expect(mocks.dbSelect).not.toHaveBeenCalled();
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });

  it("sends a <=2-segment tailored EN text per interest split into 3 clean labeled parts and records it on the notes line", async () => {
    const fromPrice = `from ${money(PRICING.basicMonthlyLaunch)}/mo`;
    const cases = [
      { interest: "website", hasFromPrice: true, phrase: "custom website" },
      { interest: "booking", hasFromPrice: true, phrase: "online booking and text confirmations" },
      { interest: "ai", hasFromPrice: false, phrase: "AI receptionist" },
    ] as const;

    for (const c of cases) {
      mocks.sendSmsVoipms.mockClear();
      mocks.dbUpdate.mockClear();
      const res = await POST(request({ id: ID, consent: true, locale: "en", interest: c.interest, caller: "Ada", notes: "Spoke to Sam." }));
      expect(res.status).toBe(200);
      const body = (await res.json()) as { sentMessage: string; parts: string[] };
      const message = body.sentMessage;
      const seg = smsSegments(message);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments, `${c.interest}: ${message}`).toBeLessThanOrEqual(2);
      expect(body.parts).toHaveLength(3);
      expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(3);
      body.parts.forEach((part, idx) => {
        expect(part.startsWith(`(${idx + 1}/3) `)).toBe(true);
        expect(infoTextPartUnits(part, "gsm7")).toBeLessThanOrEqual(160);
      });
      expect(body.parts[2]).toContain("Reply STOP to opt out.");
      expect(message).toContain("Hi, it's Ada from Bookfront.");
      expect(message).toContain(c.phrase);
      if (c.hasFromPrice) {
        expect(message).toContain(fromPrice);
      } else {
        expect(message).not.toContain(money(PRICING.basicMonthlyLaunch));
      }
      expect(message).toContain("CHRISTMAS60");
      expect(message).toContain("CHRISTMAS50");
      expect(message).toContain(`${CANCEL.days}-day full refund`);
      expect(message).toContain("/pricing");
      expect(message).toContain(PRICING.contactPhoneDisplay);
      expect(message).toContain("Reply STOP to opt out.");
      const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
      expect(patch.notes).toContain(`Info text sent: ${c.interest}`);
    }
  });

  it("does not text a number that has opted out or a do-not-call lead", async () => {
    mocks.dbCount.mockResolvedValue(1);
    const opted = await POST(request({ id: ID, consent: true }));
    expect(opted.status).toBe(409);
    expect((await opted.json()).error).toBe("opted_out");

    mocks.dbCount.mockResolvedValue(0);
    mocks.dbSelect.mockImplementation(async (table: string) =>
      table === "app_settings" ? textInfoSwitchRow : [lead({ status: "do_not_call" })],
    );
    const blocked = await POST(request({ id: ID, consent: true }));
    expect(blocked.status).toBe(409);
    expect((await blocked.json()).error).toBe("no_call");
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
  });

  it("replaces the lead phone when a single alternate number is passed in to[]", async () => {
    const res = await POST(
      request({ id: ID, consent: true, to: ["(587) 555-0144"], interest: "website", caller: "Kimmi" }),
    );
    expect(res.status).toBe(200);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(3);
    expect(mocks.sendSmsVoipms.mock.calls.every((c) => c[0] === "+15875550144")).toBe(true);
    const body = (await res.json()) as { results: { to: string; status: string }[] };
    expect(body.results).toEqual([
      {
        to: "+15875550144",
        display: "(587) 555-0144",
        status: "sent",
        sid: "55,55,55",
        partsSent: 3,
        partsTotal: 3,
      },
    ]);
    const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
    expect(patch.notes).toContain("Info text sent: website to (587) 555-0144 (verbal yes, Kimmi)");
  });

  it("sends to two numbers in one click and records both in notes", async () => {
    let seq = 0;
    mocks.sendSmsVoipms.mockImplementation(async () => ({ ok: true, sid: `s${(seq += 1)}` }));
    const res = await POST(
      request({
        id: ID,
        consent: true,
        to: ["403-555-0199", "+1 587 555 0144"],
        interest: "booking",
        caller: "Kimmi",
      }),
    );
    expect(res.status).toBe(200);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(6);
    expect(mocks.sendSmsVoipms.mock.calls.map((c) => c[0])).toEqual([
      "+14035550199",
      "+14035550199",
      "+14035550199",
      "+15875550144",
      "+15875550144",
      "+15875550144",
    ]);
    const body = (await res.json()) as { sid: string; results: { to: string; status: string }[] };
    expect(body.sid).toBe("s1,s2,s3,s4,s5,s6");
    expect(body.results).toEqual([
      { to: "+14035550199", display: "(403) 555-0199", status: "sent", sid: "s1,s2,s3", partsSent: 3, partsTotal: 3 },
      { to: "+15875550144", display: "(587) 555-0144", status: "sent", sid: "s4,s5,s6", partsSent: 3, partsTotal: 3 },
    ]);
    const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
    expect(patch.notes).toContain("Info text sent: booking to (403) 555-0199, (587) 555-0144 (verbal yes, Kimmi)");
  });

  it("returns bad_number when all recipients are invalid and skips invalid entries when another succeeds", async () => {
    const allBad = await POST(request({ id: ID, consent: true, to: ["1234"] }));
    expect(allBad.status).toBe(400);
    expect(await allBad.json()).toEqual({
      error: "bad_number",
      results: [{ to: "1234", display: "1234", status: "bad_number" }],
    });
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbUpdate).not.toHaveBeenCalled();

    const mixed = await POST(request({ id: ID, consent: true, to: ["403-555-0199", "not-a-phone"], caller: "Kimmi" }));
    expect(mixed.status).toBe(200);
    const body = (await mixed.json()) as { results: { to: string; status: string }[] };
    expect(body.results).toEqual([
      { to: "+14035550199", display: "(403) 555-0199", status: "sent", sid: "55,55,55,55", partsSent: 4, partsTotal: 4 },
      { to: "not-a-phone", display: "not-a-phone", status: "bad_number" },
    ]);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(4);
    expect(mocks.dbUpdate).toHaveBeenCalledTimes(1);
  });

  it("skips any number in sms_optouts while still texting the other valid number", async () => {
    mocks.dbCount.mockImplementation(async (_table: string, query: string) =>
      query.includes(encodeURIComponent("+14035550199")) ? 1 : 0,
    );
    const res = await POST(
      request({ id: ID, consent: true, to: ["403-555-0199", "587-555-0144"], caller: "Kimmi" }),
    );
    expect(res.status).toBe(200);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(4);
    expect(mocks.sendSmsVoipms.mock.calls.every((c) => c[0] === "+15875550144")).toBe(true);
    const body = (await res.json()) as { results: { to: string; status: string }[] };
    expect(body.results).toEqual([
      { to: "+14035550199", display: "(403) 555-0199", status: "opted_out" },
      { to: "+15875550144", display: "(587) 555-0144", status: "sent", sid: "55,55,55,55", partsSent: 4, partsTotal: 4 },
    ]);
    const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
    expect(patch.notes).toContain("Info text sent: all to (587) 555-0144 (verbal yes, Kimmi)");
    expect(patch.notes).not.toContain("(403) 555-0199");
  });

  it("marks lead sent on partial failure when one number fails and another succeeds", async () => {
    mocks.sendSmsVoipms
      .mockResolvedValueOnce({ ok: false, error: "sms_failed" })
      .mockResolvedValueOnce({ ok: true, sid: "ok-1" })
      .mockResolvedValueOnce({ ok: true, sid: "ok-2" })
      .mockResolvedValueOnce({ ok: true, sid: "ok-3" });
    const res = await POST(
      request({ id: ID, consent: true, to: ["403-555-0199", "587-555-0144"], interest: "ai", caller: "Kimmi" }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { results: { to: string; status: string; error?: string; sid?: string }[] };
    expect(body.results).toEqual([
      {
        to: "+14035550199",
        display: "(403) 555-0199",
        status: "sms_failed",
        error: "sms_failed",
        partsSent: 0,
        partsTotal: 3,
        failedPart: 1,
      },
      {
        to: "+15875550144",
        display: "(587) 555-0144",
        status: "sent",
        sid: "ok-1,ok-2,ok-3",
        partsSent: 3,
        partsTotal: 3,
      },
    ]);
    expect(mocks.dbUpdate).toHaveBeenCalledTimes(1);
    const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
    expect(patch.notes).toContain("Info text sent: ai to (587) 555-0144 (verbal yes, Kimmi)");
    expect(patch.notes).not.toContain("(403) 555-0199");
  });

  it("allows up to 3 numbers and rejects 4 or more with 400 without touching the DB", async () => {
    const tooMany = await POST(
      request({
        id: ID,
        consent: true,
        to: ["403-555-0101", "403-555-0102", "403-555-0103", "403-555-0104"],
      }),
    );
    expect(tooMany.status).toBe(400);
    expect(await tooMany.json()).toEqual({ error: "too_many_numbers", max: 3 });
    expect(mocks.dbSelect).not.toHaveBeenCalled();
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();

    const three = await POST(
      request({
        id: ID,
        consent: true,
        to: ["403-555-0101", "403-555-0102", "403-555-0103"],
        caller: "Kimmi",
      }),
    );
    expect(three.status).toBe(200);
    expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(12);
  });

  it("stops remaining parts for a number on mid-way failure or timeout, reports failedPart, never auto-retries, and leaves 24h lock unset", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    try {
      // Mid-way provider failure on part 2 of 3 (website text): part 1 sent, part 2 fails, part 3 never called.
      mocks.sendSmsVoipms
        .mockResolvedValueOnce({ ok: true, sid: "p1" })
        .mockResolvedValueOnce({ ok: false, error: "sms_failed" });

      const failedMid = await POST(
        request({ id: ID, consent: true, interest: "website", caller: "Kimmi" }),
      );
      expect(failedMid.status).toBe(502);
      expect(await failedMid.json()).toEqual({
        error: "text_failed",
        partsTotal: 3,
        failedPart: 2,
        results: [
          {
            to: "+14035550199",
            display: "(403) 555-0199",
            status: "sms_failed",
            sid: "p1",
            error: "sms_failed",
            partsSent: 1,
            partsTotal: 3,
            failedPart: 2,
          },
        ],
      });
      expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(2);
      expect(mocks.dbUpdate).not.toHaveBeenCalled();

      // Mid-way timeout on part 2 of 3: stops immediately, returns 504 sms_timeout with failedPart: 2.
      mocks.sendSmsVoipms.mockReset();
      mocks.sendSmsVoipms
        .mockResolvedValueOnce({ ok: true, sid: "p1" })
        .mockResolvedValueOnce({ ok: false, error: "sms_timeout" });

      const timedOutMid = await POST(
        request({ id: ID, consent: true, interest: "website", caller: "Kimmi" }),
      );
      expect(timedOutMid.status).toBe(504);
      expect(await timedOutMid.json()).toEqual({
        error: "sms_timeout",
        message: SMS_TIMEOUT_MESSAGE,
        partsTotal: 3,
        failedPart: 2,
        results: [
          {
            to: "+14035550199",
            display: "(403) 555-0199",
            status: "sms_timeout",
            sid: "p1",
            error: "sms_timeout",
            partsSent: 1,
            partsTotal: 3,
            failedPart: 2,
          },
        ],
      });
      expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(2);
      expect(mocks.dbUpdate).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("awaits each part strictly in order and splits Unicode edited messages at <=70 chars per part", async () => {
    const order: string[] = [];
    mocks.sendSmsVoipms.mockImplementation(async (_to: string, part: string) => {
      order.push(`start:${part.slice(0, 5)}`);
      await Promise.resolve();
      order.push(`end:${part.slice(0, 5)}`);
      return { ok: true, sid: `u-${order.length}` };
    });

    const unicodeDraft =
      "Hi 👋 it's Kimmi from Bookfront. Custom website + booking from $20/mo. Call 403-713-1007. Reply STOP to opt out.";
    const res = await POST(request({ id: ID, consent: true, message: unicodeDraft }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { parts: string[] };
    expect(body.parts.length).toBe(3);
    for (const part of body.parts) {
      expect(part.length).toBeLessThanOrEqual(70);
    }
    expect(body.parts[body.parts.length - 1]).toContain("Reply STOP to opt out.");
    // Strictly sequential: each part finishes before the next part starts.
    expect(order).toEqual([
      "start:(1/3)",
      "end:(1/3)",
      "start:(2/3)",
      "end:(2/3)",
      "start:(3/3)",
      "end:(3/3)",
    ]);
  });

  it("sends edited message as-is when STOP line is present, logs edit, and records edited text in lead notes", async () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    try {
      const custom = "  Hi Sam, great chatting! Here is our site: bookfront.ca/demos Reply STOP to opt out.  ";
      const res = await POST(
        request({
          id: ID,
          consent: true,
          locale: "en",
          interest: "website",
          caller: "Kimmi",
          notes: "Spoke to Sam.",
          message: custom,
        }),
      );
      expect(res.status).toBe(200);
      const body = (await res.json()) as { edited: boolean; sentMessage: string; results: { status: string }[] };
      expect(body.edited).toBe(true);
      expect(body.sentMessage).toBe("Hi Sam, great chatting! Here is our site: bookfront.ca/demos Reply STOP to opt out.");
      expect(mocks.sendSmsVoipms).toHaveBeenCalledTimes(1);
      expect(mocks.sendSmsVoipms.mock.calls[0][1]).toBe(body.sentMessage);

      expect(infoSpy).toHaveBeenCalledWith(
        "[leads] text-info edited",
        ID,
        "website",
        "en",
        expect.objectContaining({ encoding: "gsm7", segments: 1, stopAppended: false }),
      );

      const patch = mocks.dbUpdate.mock.calls[0][2] as { notes: string };
      expect(patch.notes).toContain("Spoke to Sam.");
      expect(patch.notes).toContain("Info text sent (edited): website to (403) 555-0199 (verbal yes, Kimmi) [en].");
      expect(patch.notes).toContain("Text: Hi Sam, great chatting! Here is our site: bookfront.ca/demos Reply STOP to opt out.");
    } finally {
      infoSpy.mockRestore();
    }
  });

  it("appends the localized STOP opt-out line server-side if an edited message removed it", async () => {
    const cases = [
      { locale: "en", draft: "Hi Sam, check out bookfront.ca/demos", expectedEnd: "Reply STOP to opt out." },
      { locale: "fr", draft: "Bonjour Sam, voici bookfront.ca/demos", expectedEnd: "Repondez STOP pour vous desabonner." },
      { locale: "es", draft: "Hola Sam, mira bookfront.ca/demos", expectedEnd: "Responda STOP para cancelar." },
    ] as const;

    for (const c of cases) {
      mocks.sendSmsVoipms.mockClear();
      mocks.dbUpdate.mockClear();
      const res = await POST(
        request({
          id: ID,
          consent: true,
          locale: c.locale,
          caller: "Kimmi",
          message: c.draft,
        }),
      );
      expect(res.status).toBe(200);
      const body = (await res.json()) as { edited: boolean; sentMessage: string };
      expect(body.edited).toBe(true);
      expect(body.sentMessage).toBe(`${c.draft} ${c.expectedEnd}`);
      expect(mocks.sendSmsVoipms.mock.calls[0][1]).toBe(`${c.draft} ${c.expectedEnd}`);
    }
  });

  it("rejects empty, >600 char, and >4 segment edited messages with 400 without touching the DB or sending", async () => {
    const empty = await POST(request({ id: ID, consent: true, message: "   " }));
    expect(empty.status).toBe(400);
    expect(await empty.json()).toEqual({ error: "bad_message" });

    const nonString = await POST(request({ id: ID, consent: true, message: 12345 }));
    expect(nonString.status).toBe(400);
    expect(await nonString.json()).toEqual({ error: "bad_message" });

    const tooLong = await POST(request({ id: ID, consent: true, message: `${"a".repeat(590)} Reply STOP to opt out.` }));
    expect(tooLong.status).toBe(400);
    expect(await tooLong.json()).toMatchObject({ error: "message_too_long", maxChars: 600 });

    const tooLongAfterStop = await POST(request({ id: ID, consent: true, message: "a".repeat(585) }));
    expect(tooLongAfterStop.status).toBe(400);
    expect(await tooLongAfterStop.json()).toMatchObject({ error: "message_too_long", maxChars: 600 });

    // Unicode message <= 600 chars but 5 UCS-2 segments (> 4) is rejected.
    const tooManyUnicodeSegs = await POST(
      request({ id: ID, consent: true, message: `Hi 👋 ${"a".repeat(250)} Reply STOP to opt out.` }),
    );
    expect(tooManyUnicodeSegs.status).toBe(400);
    expect(await tooManyUnicodeSegs.json()).toMatchObject({
      error: "message_too_many_segments",
      maxSegments: 4,
      encoding: "ucs2",
    });

    expect(mocks.dbSelect).not.toHaveBeenCalled();
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });

  it("keeps every existing guard active when sending an edited message", async () => {
    const custom = "Hi Sam, check bookfront.ca/demos Reply STOP to opt out.";

    // Admin switch off blocks edited message too.
    textInfoSwitchRow = [{ value: false, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" }];
    const blockedSwitch = await POST(request({ id: ID, consent: true, message: custom }));
    expect(blockedSwitch.status).toBe(503);
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();

    // Restore switch; do-not-call still blocks edited message.
    textInfoSwitchRow = [{ value: true, updated_at: "2026-12-03T18:00:00.000Z", updated_by: "admin portal" }];
    mocks.dbSelect.mockImplementation(async (table: string) =>
      table === "app_settings" ? textInfoSwitchRow : [lead({ status: "do_not_call" })],
    );
    const blockedDnc = await POST(request({ id: ID, consent: true, message: custom }));
    expect(blockedDnc.status).toBe(409);
    expect((await blockedDnc.json()).error).toBe("no_call");

    // 24-hour lock still blocks edited message.
    mocks.dbSelect.mockImplementation(async (table: string) =>
      table === "app_settings" ? textInfoSwitchRow : [lead({ info_text_sent_at: new Date().toISOString() })],
    );
    const blocked24h = await POST(request({ id: ID, consent: true, message: custom }));
    expect(blocked24h.status).toBe(409);
    expect((await blocked24h.json()).error).toBe("too_soon");
    expect(mocks.sendSmsVoipms).not.toHaveBeenCalled();
  });
});
