import { describe, expect, it } from "vitest";
import config from "../../next.config";
import { embedHeaderRules, frameAncestorsValue } from "@/lib/booking/embed-frames";

type Rule = { source: string; headers: { key: string; value: string }[] };
const base = [{ key: "X-Content-Type-Options", value: "nosniff" }];

describe("frame-ancestors on /book/*", () => {
  it("empty or missing list means *", () => {
    expect(frameAncestorsValue(undefined)).toBe("frame-ancestors *");
    expect(frameAncestorsValue([])).toBe("frame-ancestors *");
  });

  it("lists the shop's own sites and drops anything that is not an origin", () => {
    expect(frameAncestorsValue(["https://royalfades.ca", "https://www.royalfades.ca"])).toBe(
      "frame-ancestors https://royalfades.ca https://www.royalfades.ca",
    );
    expect(frameAncestorsValue(["https://a.ca; script-src *", "javascript:alert(1)"])).toBe("frame-ancestors *");
  });

  it("a shop with a list gets its own rule and the default skips it", () => {
    const rules = embedHeaderRules(base, { "royal-fades": ["https://royalfades.ca"], "empty-shop": [] });
    expect(rules).toHaveLength(2);
    expect(rules[0].source).toBe("/book/royal-fades");
    expect(rules[0].headers.find((h) => h.key === "Content-Security-Policy")?.value).toBe("frame-ancestors https://royalfades.ca");
    expect(rules[1].source).toContain("royal-fades");
    expect(rules[1].source).not.toContain("empty-shop");
  });
});

describe("next.config headers", () => {
  it("/book/* has frame-ancestors and no X-Frame-Options; every other page keeps SAMEORIGIN", async () => {
    const rules = (await config.headers!()) as Rule[];
    const book = rules.filter((r) => r.source.startsWith("/book/"));
    expect(book.length).toBeGreaterThan(0);
    for (const r of book) {
      expect(r.headers.some((h) => h.key === "X-Frame-Options")).toBe(false);
      expect(r.headers.find((h) => h.key === "Content-Security-Policy")?.value).toMatch(/^frame-ancestors /);
    }
    const rest = rules.find((r) => !r.source.startsWith("/book/"))!;
    expect(rest.headers).toContainEqual({ key: "X-Frame-Options", value: "SAMEORIGIN" });
    expect(rest.headers.some((h) => h.key === "Content-Security-Policy")).toBe(false);

    for (const source of ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"]) {
      const rule = rules.find((r) => r.source === source);
      expect(rule, `header rule for ${source}`).toBeDefined();
      expect(rule!.headers).toContainEqual({ key: "Cache-Control", value: "no-store" });
      expect(rule!.headers).toContainEqual({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }
  });
});
