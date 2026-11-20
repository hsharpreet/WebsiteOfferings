import { describe, expect, it } from "vitest";
import { clientIp } from "@/lib/rate-limit";

describe("clientIp (WEB-032)", () => {
  it("prefers Cloudflare's CF-Connecting-IP", () => {
    expect(clientIp(new Headers({ "cf-connecting-ip": "198.51.100.7", "x-forwarded-for": "1.1.1.1, 10.0.0.2" }))).toBe("198.51.100.7");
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
