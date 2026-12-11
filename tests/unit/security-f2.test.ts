import { inspect } from "node:util";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { GET } from "@/app/api/m/[token]/route";
import { createSupabaseRepo } from "@/lib/booking/repo-supabase";
import { createMemoryRepo } from "@/lib/booking/save";
import { pruneCapRows } from "@/lib/booking/sms-cap";
import { DbError } from "@/lib/db";
import { sendEmail } from "@/lib/email";

/** F2: security review of 2026-12-11, M4, L4, L5 and the cap-row cleanup. */
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("M4: logs hold no personal details", () => {
  it("a database error shows status and code only", () => {
    const body = '{"code":"23514","details":"Failing row contains (Sam, +14035550123, sam@shop.ca, tok123)"}';
    const err = new DbError(400, body);
    expect(err.message).toBe("db 400 23514");
    expect(inspect(err)).not.toMatch(/Sam,|4035550123|sam@shop|tok123/);
    expect(err.body).toBe(body);
  });

  it("a Resend error does not log the address", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubGlobal("fetch", async () =>
      new Response('{"name":"validation_error","message":"bad address sam@shop.ca"}', { status: 422 }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail({ to: ["sam@shop.ca"], subject: "s", text: "t" })).toBe(false);
    expect(log).toHaveBeenCalledWith("[email] resend failed", 422, "validation_error");
  });
});

describe("L4: viewing a booking is rate limited", () => {
  it("answers 429 after 20 views in an hour", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    const view = () =>
      GET(new NextRequest("http://localhost/api/m/nope", { headers: { "cf-connecting-ip": "203.0.113.77" } }), {
        params: Promise.resolve({ token: "nope" }),
      });
    for (let i = 0; i < 20; i += 1) expect((await view()).status).not.toBe(429);
    expect((await view()).status).toBe(429);
  });
});

describe("L5: the reminder run loads recent bookings only", () => {
  it("asks the database for bookings from a date onward", async () => {
    const select = vi.fn().mockResolvedValue([]);
    const repo = createSupabaseRepo({
      timezoneFor: async () => "America/Edmonton",
      db: { select, insert: vi.fn(), update: vi.fn() },
    });
    await repo.listActive("2026-12-09");
    expect(select.mock.calls[0][1]).toContain("booking_date=gte.2026-12-09");
  });

  it("the memory repo takes the same argument", async () => {
    expect(await createMemoryRepo().listActive("2026-12-09")).toEqual([]);
  });
});

describe("cap rows cleanup", () => {
  it("deletes only cap rows older than 2 days", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const calls: [string, RequestInit][] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push([url, init]);
      return new Response(null, { status: 204 });
    });
    await pruneCapRows(new Date("2026-12-11T12:00:00.000Z"));
    expect(calls[0][0]).toBe(
      "https://db.example/rest/v1/app_settings?key=like.cap_*&updated_by=eq.sms-cap&updated_at=lt.2026-12-09T12:00:00.000Z",
    );
    expect(calls[0][1].method).toBe("DELETE");
  });
});
