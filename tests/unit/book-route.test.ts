import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/book/route";

const req = (body: unknown, ip = "9.9.9.9") =>
  new NextRequest("http://localhost/api/book", {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": ip },
    body: JSON.stringify(body),
  });

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/book", () => {
  it("is off by default: 503 disabled, nothing saved", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "");
    const res = await POST(req({ slug: "royal-fades" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "disabled" });
  });

  it("stays off in a production build with the flag on but no Supabase env", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    const res = await POST(req({ slug: "royal-fades" }));
    expect(res.status).toBe(503);
  });

  it("with the flag on (dev), bad input is a 400 that names the fields", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    const res = await POST(req({ slug: "royal-fades", name: "x" }, "1.1.1.1"));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid");
    expect(json.fields).toContain("name");
  });

  it("rate limits one address", async () => {
    vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
    let last = 0;
    for (let i = 0; i < 11; i++) last = (await POST(req({}, "2.2.2.2"))).status;
    expect(last).toBe(429);
  });
});
