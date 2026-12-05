import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** WEB-130: GET /api/admin/sentry-test is off by default and needs the /admin cookie. Sentry is mocked. */
const mocks = vi.hoisted(() => ({
  getClient: vi.fn(),
  captureException: vi.fn(),
  flush: vi.fn(),
}));

vi.mock("@sentry/nextjs", () => mocks);
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: vi.fn(async () => undefined),
}));

import { GET } from "@/app/api/admin/sentry-test/route";
import { ADMIN_COOKIE, adminCookieForPassword } from "@/lib/admin/auth";

const PASSWORD = "a-long-admin-password";
const EVENT_ID = "abc123";

function request(cookie?: string) {
  return new NextRequest("http://localhost/api/admin/sentry-test", {
    headers: cookie ? { cookie: `${ADMIN_COOKIE}=${cookie}` } : {},
  });
}

const signedIn = () => request(adminCookieForPassword(PASSWORD)!);

/** A fake client whose ingest call answers with `status` when the SDK flushes. */
function fakeClient(status: number | null) {
  let hook: ((event: { event_id: string }, response: { statusCode: number }) => void) | undefined;
  const stop = vi.fn();
  mocks.getClient.mockReturnValue({
    on: vi.fn((_name: string, callback: typeof hook) => {
      hook = callback;
      return stop;
    }),
  });
  mocks.captureException.mockReturnValue(EVENT_ID);
  mocks.flush.mockImplementation(async () => {
    if (status !== null) hook?.({ event_id: EVENT_ID }, { statusCode: status });
    return true;
  });
  return stop;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("SENTRY_TEST_ROUTE", "1");
  vi.stubEnv("ADMIN_PASSWORD", PASSWORD);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/admin/sentry-test", () => {
  it.each([undefined, "", "0", "true"])("is 404 when SENTRY_TEST_ROUTE is %j, even signed in", async (value) => {
    vi.stubEnv("SENTRY_TEST_ROUTE", value);
    const res = await GET(signedIn());
    expect(res.status).toBe(404);
    expect(mocks.captureException).not.toHaveBeenCalled();
  });

  it("is 404 when the admin portal is off", async () => {
    const req = signedIn();
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect((await GET(req)).status).toBe(404);
    expect(mocks.captureException).not.toHaveBeenCalled();
  });

  it.each([undefined, "wrong-cookie"])("is 401 without a valid admin cookie (%j)", async (cookie) => {
    const res = await GET(request(cookie));
    expect(res.status).toBe(401);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(mocks.captureException).not.toHaveBeenCalled();
  });

  it("is 503 when Sentry is off", async () => {
    mocks.getClient.mockReturnValue(undefined);
    const res = await GET(signedIn());
    expect(res.status).toBe(503);
    expect(mocks.captureException).not.toHaveBeenCalled();
  });

  it("sends one test error and logs the ingest 200", async () => {
    const stop = fakeClient(200);
    const res = await GET(signedIn());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ eventId: EVENT_ID, ingestStatus: 200 });
    expect(mocks.captureException).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith(`[sentry-test] event ${EVENT_ID} ingest status 200`);
    expect(stop).toHaveBeenCalled();
  });

  it.each([403, 429, null])("is 502 when ingest answers %j", async (status) => {
    fakeClient(status);
    const res = await GET(signedIn());
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ eventId: EVENT_ID, ingestStatus: status });
  });
});
