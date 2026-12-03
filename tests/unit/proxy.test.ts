import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

function makeReq(url: string, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(url, { headers });
}

describe("proxy hostname routing and noindex (WEB-085 step 11)", () => {
  it("rewrites a known tenant subdomain to /s/<slug> and preserves query params", () => {
    const res = proxy(makeReq("https://royal-fades.bookfront.ca/?utm_source=ig", { host: "ROYAL-FADES.Bookfront.ca:443" }));
    const rewrite = res.headers.get("x-middleware-rewrite");
    expect(rewrite).toBeTruthy();
    const target = new URL(rewrite!);
    expect(target.pathname).toBe("/s/royal-fades");
    expect(target.search).toBe("?utm_source=ig");
    // royal-fades is not flagged indexable yet, so it stays noindex.
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("rewrites an unknown subdomain to /not-found (normal 404) with noindex", () => {
    const res = proxy(makeReq("https://unknown-shop.bookfront.ca/", { host: "unknown-shop.bookfront.ca" }));
    const rewrite = res.headers.get("x-middleware-rewrite");
    expect(rewrite).toBeTruthy();
    expect(new URL(rewrite!).pathname).toBe("/not-found");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("leaves apex bookfront.ca and www.bookfront.ca untouched and indexable", () => {
    for (const host of ["bookfront.ca", "www.bookfront.ca", "BOOKFRONT.CA:443"]) {
      const res = proxy(makeReq(`https://${host.toLowerCase().split(":")[0]}/`, { host }));
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
      expect(res.headers.get("X-Robots-Tag")).toBeNull();
    }
  });

  it("leaves reserved and test hosts untouched and marks them noindex", () => {
    for (const host of [
      "test.bookfront.ca",
      "bookfront-test.bookfront.ca",
      "bookfront-test.truagenticai.com",
      "localhost:3000",
    ]) {
      const res = proxy(makeReq("https://bookfront.ca/", { "x-forwarded-host": host }));
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    }
  });

  it("keeps noindex on every host when NEXT_PUBLIC_APP_URL is a test host", () => {
    const prev = process.env.NEXT_PUBLIC_APP_URL;
    process.env.NEXT_PUBLIC_APP_URL = "https://bookfront-test.truagenticai.com";
    try {
      const res = proxy(makeReq("https://bookfront.ca/", { host: "bookfront.ca" }));
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    } finally {
      if (prev === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
      else process.env.NEXT_PUBLIC_APP_URL = prev;
    }
  });

  it("forces noindex, nofollow and Cache-Control: no-store on /admin and /api/admin* even on live bookfront.ca", () => {
    for (const path of ["/admin", "/admin/details", "/api/admin", "/api/admin/customers/123", "/api/admin/daily", "/api/admin/text-info"]) {
      const res = proxy(makeReq(`https://bookfront.ca${path}`, { host: "bookfront.ca" }));
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(res.headers.get("Cache-Control")).toBe("no-store");
    }
  });
});
