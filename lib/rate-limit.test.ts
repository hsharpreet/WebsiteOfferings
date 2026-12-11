import { describe, expect, it } from "vitest";
import { allowRequest, clientIp, MAX_KEYS } from "@/lib/rate-limit";

describe("clientIp (WEB-032, WEB-151)", () => {
  it.each(["172.64.1.2", "104.16.0.9", "2606:4700::1111"])("uses CF-Connecting-IP when Cloudflare (%s) connected", (edge) => {
    expect(clientIp(new Headers({ "cf-connecting-ip": "198.51.100.7", "x-forwarded-for": edge }))).toBe("198.51.100.7");
    expect(clientIp(new Headers({ "cf-connecting-ip": "198.51.100.7", "x-real-ip": edge }))).toBe("198.51.100.7");
  });

  it("ignores a typed CF-Connecting-IP when the request did not come through Cloudflare", () => {
    const spoofed = { "cf-connecting-ip": "198.51.100.7", "x-forwarded-for": "172.64.1.2, 203.0.113.5" };
    expect(clientIp(new Headers(spoofed))).toBe("203.0.113.5");
    expect(clientIp(new Headers({ "cf-connecting-ip": "198.51.100.7" }))).toBe("unknown");
  });

  it("else takes the LAST X-Forwarded-For entry (added by our proxy), not the client-supplied first one", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 198.51.100.8" }))).toBe("198.51.100.8");
    expect(clientIp(new Headers({ "x-forwarded-for": "198.51.100.9" }))).toBe("198.51.100.9");
  });

  it("falls back to X-Real-IP, then a fixed key", () => {
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.10" }))).toBe("198.51.100.10");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("allowRequest when the key list is full", () => {
  it("drops the oldest key and keeps the other limits", () => {
    const hit = (key: string) => allowRequest(key, 1, 60_000, 1000);
    expect(hit("oldest")).toBe(true);
    expect(hit("blocked")).toBe(true);
    for (let i = 0; i < MAX_KEYS - 2; i++) hit(`fill-${i}`);
    expect(hit("blocked")).toBe(false); // still counted, and now the most recently used
    hit("one-more");
    expect(hit("blocked")).toBe(false);
    expect(hit("oldest")).toBe(true); // it was dropped, so it starts again
  });
});
