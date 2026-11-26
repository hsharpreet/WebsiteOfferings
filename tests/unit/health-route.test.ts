import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pkg from "@/package.json";

/** WEB-029: /api/health returns { ok: true, version }, leaks no secrets, never writes, and times out in 2 s. */
vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: vi.fn(async () => {}) };
});

import { GET } from "@/app/api/health/route";

const savedEnv = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  anon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  service: process.env.SUPABASE_SERVICE_ROLE_KEY,
};

beforeEach(() => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  if (savedEnv.url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = savedEnv.url;
  if (savedEnv.anon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = savedEnv.anon;
  if (savedEnv.service === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  else process.env.SUPABASE_SERVICE_ROLE_KEY = savedEnv.service;
});

describe("GET /api/health", () => {
  it("returns ok, version, and no-store when Supabase env is unset", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: true, version: pkg.version, db: "skipped" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("performs a read-only GET with the anon key when Supabase is configured", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co/";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-secret-token";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-super-secret";

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    const res = await GET();
    const raw = await res.text();
    const body = JSON.parse(raw);

    expect(res.status).toBe(200);
    expect(body).toEqual({ ok: true, version: pkg.version, db: "ok" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://example.supabase.co/rest/v1/");
    expect(init?.method).toBe("GET");
    expect((init?.headers as Record<string, string>)?.apikey).toBe("anon-secret-token");
    expect(raw).not.toContain("anon-secret-token");
    expect(raw).not.toContain("service-role-super-secret");
    expect(raw).not.toContain("example.supabase.co");
  });

  it("marks db degraded on upstream 5xx without leaking details", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-secret-token";

    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("internal db password error", { status: 503 }));
    const res = await GET();
    const raw = await res.text();

    expect(res.status).toBe(200);
    expect(JSON.parse(raw)).toEqual({ ok: true, version: pkg.version, db: "degraded" });
    expect(raw).not.toContain("password");
    expect(raw).not.toContain("anon-secret-token");
  });

  it("aborts a hanging Supabase read after 2 seconds", async () => {
    vi.useFakeTimers();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-secret-token";

    vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      });
    });

    const pending = GET();
    await vi.advanceTimersByTimeAsync(2_000);
    const res = await pending;

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, version: pkg.version, db: "degraded" });
  });
});
