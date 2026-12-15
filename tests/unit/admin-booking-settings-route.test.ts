import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, PUT } from "@/app/api/admin/booking/[shop]/settings/route";
import { ADMIN_COOKIE, adminCookieForPassword } from "@/lib/admin/auth";
import { resetMemorySettings } from "@/lib/booking/settings-store";

vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => {},
}));

const PASSWORD = "test-admin-password";
const ctx = (shop = "royal-fades") => ({ params: Promise.resolve({ shop }) });

function request(method: "GET" | "PUT", { signedIn = true, body }: { signedIn?: boolean; body?: unknown } = {}) {
  const headers: Record<string, string> = {};
  if (signedIn) headers.cookie = `${ADMIN_COOKIE}=${adminCookieForPassword(PASSWORD)}`;
  return new NextRequest("http://localhost/api/admin/booking/royal-fades/settings", {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

beforeEach(() => {
  vi.stubEnv("ADMIN_PASSWORD", PASSWORD);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  resetMemorySettings();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/admin/booking/[shop]/settings", () => {
  it("answers 401 without the owner cookie", async () => {
    expect((await GET(request("GET", { signedIn: false }), ctx())).status).toBe(401);
    expect((await PUT(request("PUT", { signedIn: false, body: {} }), ctx())).status).toBe(401);
  });

  it("answers 404 for an unknown shop", async () => {
    expect((await GET(request("GET"), ctx("nope"))).status).toBe(404);
  });

  it("answers 400 with field errors and saves nothing", async () => {
    const { settings } = await (await GET(request("GET"), ctx())).json();
    const res = await PUT(request("PUT", { body: { ...settings, accent: "red" } }), ctx());
    expect(res.status).toBe(400);
    expect((await res.json()).fields.accent).toBeTruthy();
    expect((await (await GET(request("GET"), ctx())).json()).source).toBe("default");
  });

  it("round-trips a save", async () => {
    const { settings, source } = await (await GET(request("GET"), ctx())).json();
    expect(source).toBe("default");
    const changed = { ...settings, slotStepMin: 30, accent: "#112233" };
    const res = await PUT(request("PUT", { body: changed }), ctx());
    expect(res.status).toBe(200);
    expect(await (await GET(request("GET"), ctx())).json()).toEqual({ shop: "royal-fades", source: "saved", settings: changed });
  });

  it("says so when the table is not there yet, instead of claiming a save", async () => {
    const { settings } = await (await GET(request("GET"), ctx())).json();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "key");
    vi.stubGlobal("fetch", async () => new Response('{"code":"PGRST205"}', { status: 404 }));
    expect((await (await GET(request("GET"), ctx())).json()).source).toBe("default");
    const res = await PUT(request("PUT", { body: settings }), ctx());
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("storage_not_set_up");
  });
});
