import { describe, expect, it } from "vitest";
import {
  DEFAULT_ROOT_DOMAIN,
  RESERVED_SUBDOMAINS,
  extractTenantSubdomain,
  normalizeHost,
  requestHost,
  resolveHostRoute,
} from "@/lib/site/host";

describe("normalizeHost", () => {
  it("handles uppercase, ports, trailing dots and forwarded lists", () => {
    expect(normalizeHost("ROYAL-FADES.Bookfront.CA:443")).toBe("royal-fades.bookfront.ca");
    expect(normalizeHost("bookfront.ca:3000")).toBe("bookfront.ca");
    expect(normalizeHost("royal-fades.bookfront.ca.")).toBe("royal-fades.bookfront.ca");
    expect(normalizeHost("royal-fades.bookfront.ca:443, 10.0.0.1")).toBe("royal-fades.bookfront.ca");
    expect(normalizeHost("https://WWW.Bookfront.ca/path")).toBe("www.bookfront.ca");
    expect(normalizeHost("")).toBe("");
    expect(normalizeHost(null)).toBe("");
    expect(normalizeHost(undefined)).toBe("");
  });

  it("prefers X-Forwarded-Host over Host", () => {
    expect(requestHost("royal-fades.bookfront.ca, internal", "localhost:3000")).toBe("royal-fades.bookfront.ca");
    expect(requestHost(null, "BOOKFRONT.CA:443")).toBe("bookfront.ca");
  });
});

describe("extractTenantSubdomain (WEB-085 step 11)", () => {
  it("extracts a valid single-label tenant slug", () => {
    expect(extractTenantSubdomain("royal-fades.bookfront.ca")).toBe("royal-fades");
    expect(extractTenantSubdomain("ROYAL-FADES.BOOKFRONT.CA:443")).toBe("royal-fades");
    expect(extractTenantSubdomain("northline.bookfront.ca:8080")).toBe("northline");
    expect(extractTenantSubdomain("shop-2.bookfront.ca.")).toBe("shop-2");
  });

  it("leaves apex bookfront.ca untouched", () => {
    expect(extractTenantSubdomain(DEFAULT_ROOT_DOMAIN)).toBeNull();
    expect(extractTenantSubdomain("BOOKFRONT.CA:443")).toBeNull();
  });

  it("ignores reserved subdomains (www, test, bookfront-test)", () => {
    for (const sub of ["www", "test", "bookfront-test"]) {
      expect(RESERVED_SUBDOMAINS.has(sub)).toBe(true);
      expect(extractTenantSubdomain(`${sub}.bookfront.ca`)).toBeNull();
      expect(extractTenantSubdomain(`${sub.toUpperCase()}.BOOKFRONT.CA:443`)).toBeNull();
    }
  });

  it("rejects multi-level subdomains, lookalike hosts, non-bookfront hosts and invalid slugs", () => {
    expect(extractTenantSubdomain("a.b.bookfront.ca")).toBeNull();
    expect(extractTenantSubdomain("bookfront-test.truagenticai.com")).toBeNull();
    expect(extractTenantSubdomain("localhost:3000")).toBeNull();
    expect(extractTenantSubdomain("evil-bookfront.ca")).toBeNull();
    expect(extractTenantSubdomain("royal-fades.bookfront.ca.evil.com")).toBeNull();
    expect(extractTenantSubdomain("-bad.bookfront.ca")).toBeNull();
    expect(extractTenantSubdomain("bad-.bookfront.ca")).toBeNull();
    expect(extractTenantSubdomain("bad_slug.bookfront.ca")).toBeNull();
  });

  it("supports a custom root domain", () => {
    expect(extractTenantSubdomain("my-shop.example.ca:443", "Example.CA")).toBe("my-shop");
    expect(extractTenantSubdomain("www.example.ca", "example.ca")).toBeNull();
  });
});

describe("resolveHostRoute", () => {
  const known = new Set(["royal-fades", "northline"]);

  it("rewrites root of known <slug>.bookfront.ca to /s/<slug>", () => {
    expect(resolveHostRoute({ host: "royal-fades.bookfront.ca", pathname: "/", knownSlugs: known })).toEqual({
      kind: "rewrite",
      slug: "royal-fades",
      pathname: "/s/royal-fades",
    });
    expect(resolveHostRoute({ host: "NORTHLINE.Bookfront.ca:443", pathname: "/", knownSlugs: known })).toEqual({
      kind: "rewrite",
      slug: "northline",
      pathname: "/s/northline",
    });
  });

  it("passes non-root paths on known tenant subdomains (assets, /s/<slug>, /api/*)", () => {
    expect(resolveHostRoute({ host: "royal-fades.bookfront.ca", pathname: "/clients/royal-fades/logo.png", knownSlugs: known })).toEqual({
      kind: "pass",
    });
    expect(resolveHostRoute({ host: "royal-fades.bookfront.ca", pathname: "/s/royal-fades", knownSlugs: known })).toEqual({
      kind: "pass",
    });
    expect(resolveHostRoute({ host: "royal-fades.bookfront.ca", pathname: "/robots.txt", knownSlugs: known })).toEqual({
      kind: "pass",
    });
  });

  it("returns not_found for unknown subdomains so they get the normal 404", () => {
    expect(resolveHostRoute({ host: "no-such-shop.bookfront.ca", pathname: "/", knownSlugs: known })).toEqual({
      kind: "not_found",
      slug: "no-such-shop",
    });
    expect(resolveHostRoute({ host: "UNKNOWN.BOOKFRONT.CA:443", pathname: "/pricing", knownSlugs: known })).toEqual({
      kind: "not_found",
      slug: "unknown",
    });
  });

  it("leaves apex, reserved subdomains and non-live hosts untouched", () => {
    for (const host of [
      "bookfront.ca",
      "www.bookfront.ca",
      "test.bookfront.ca",
      "bookfront-test.bookfront.ca",
      "bookfront-test.truagenticai.com",
      "localhost:3000",
    ]) {
      expect(resolveHostRoute({ host, pathname: "/", knownSlugs: known })).toEqual({ kind: "pass" });
    }
  });
});
