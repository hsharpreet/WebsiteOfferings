import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createShortLink, isCode, newCode, resolveShortLink, shortDisplay } from "@/lib/short-links";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("short links", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://bookfront.ca");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("makes short readable codes", () => {
    for (let i = 0; i < 50; i++) {
      const code = newCode();
      expect(code).toMatch(/^[a-hjkmnp-z2-9]{6}$/);
      expect(isCode(code)).toBe(true);
    }
    expect(isCode("../etc")).toBe(false);
  });

  it("shows the link without https://", () => {
    expect(shortDisplay("x7k2p")).toBe("bookfront.ca/b/x7k2p");
  });

  it("stores a link with its expiry and retries on a clash", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ code: "23505" }, 409))
      .mockResolvedValueOnce(json([{ code: "abcdef" }], 201));
    vi.stubGlobal("fetch", fetchMock);
    const code = await createShortLink("https://bookfront.ca/d/tok", new Date("2026-12-01T00:00:00Z"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(code).toMatch(/^[a-z0-9]{6}$/);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string)).toMatchObject({ url: "https://bookfront.ca/d/tok", expires_at: "2026-12-01T00:00:00.000Z" });
  });

  it("resolves a live link and counts the click", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json([{ url: "https://bookfront.ca/d/tok", expires_at: "2026-12-01T00:00:00Z", clicks: 2 }]))
      .mockResolvedValueOnce(json([{}]));
    vi.stubGlobal("fetch", fetchMock);
    expect(await resolveShortLink("x7k2p", new Date("2026-11-24T00:00:00Z"))).toBe("https://bookfront.ca/d/tok");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string).clicks).toBe(3);
  });

  it("returns null when expired, unknown or malformed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json([{ url: "https://bookfront.ca/d/tok", expires_at: "2026-11-01T00:00:00Z", clicks: 0 }])));
    expect(await resolveShortLink("x7k2p", new Date("2026-11-24T00:00:00Z"))).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json([])));
    expect(await resolveShortLink("x7k2p")).toBeNull();
    expect(await resolveShortLink("BAD CODE")).toBeNull();
  });
});
