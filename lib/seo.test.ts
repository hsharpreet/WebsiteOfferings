import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AI_TILE, PLAN_NAMES, PRICING } from "@/lib/pricing";
import {
  CANONICAL_ORIGIN,
  OG_IMAGE_PATH,
  PRIVATE_DISALLOW,
  PUBLIC_PATHS,
  buildRobots,
  buildSitemap,
  homeJsonLd,
  isIndexable,
  jsonLdScript,
  pageMetadata,
  pageUrl,
  pricingJsonLd,
  publicPageCopy,
  requestHostname,
  tenantMetadata,
} from "@/lib/seo";

const LIVE = { envUrl: "https://bookfront.ca" };
const TEST_ENV = { envUrl: "https://bookfront-test.truagenticai.com" };
const TEST_HOST = { envUrl: "https://bookfront.ca", requestHost: "bookfront-test.truagenticai.com" };

describe("SEO index decision (WEB-083)", () => {
  it("indexes only bookfront.ca and www.bookfront.ca", () => {
    expect(isIndexable(LIVE)).toBe(true);
    expect(isIndexable({ envUrl: "https://www.bookfront.ca" })).toBe(true);
    expect(isIndexable({ envUrl: null })).toBe(true);
    expect(isIndexable(TEST_ENV)).toBe(false);
    expect(isIndexable(TEST_HOST)).toBe(false);
    expect(isIndexable({ envUrl: "https://bookfront.ca", requestHost: "localhost:3000" })).toBe(false);
    expect(isIndexable({ requestHost: "Bookfront-Test.truagenticai.com:443" })).toBe(false);
  });

  it("reads the first forwarded host", () => {
    expect(requestHostname("bookfront-test.truagenticai.com, bookfront.ca", "bookfront.ca")).toBe(
      "bookfront-test.truagenticai.com",
    );
    expect(requestHostname(null, "bookfront.ca:443")).toBe("bookfront.ca");
  });
});

describe("paid client sites (WEB-085 step 7)", () => {
  const paid = { slug: "sample-salon", name: "Sample Salon", indexable: true, content: { hero: { subheadline: "Hair in Calgary." } } };
  const preview = { ...paid, slug: "preview-salon", indexable: undefined };
  const NOINDEX = { index: false, follow: false };

  it("gives a paid site on the live host index, follow and a canonical", () => {
    const meta = tenantMetadata(paid, LIVE);
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.alternates?.canonical).toBe(`${CANONICAL_ORIGIN}/s/sample-salon`);
  });

  it("keeps a preview site (not flagged indexable) noindex even on the live host", () => {
    expect(tenantMetadata(preview, LIVE).robots).toEqual(NOINDEX);
    expect(tenantMetadata({ ...paid, indexable: false }, LIVE).robots).toEqual(NOINDEX);
  });

  it("keeps a paid site noindex on the test host and any non-live host", () => {
    expect(tenantMetadata(paid, TEST_ENV).robots).toEqual(NOINDEX);
    expect(tenantMetadata(paid, TEST_HOST).robots).toEqual(NOINDEX);
    expect(tenantMetadata(paid, { envUrl: "https://bookfront.ca", requestHost: "localhost:3000" }).robots).toEqual(NOINDEX);
  });

  it("adds paid sites to the sitemap on the live host only", () => {
    const urls = buildSitemap({ ...LIVE, tenantSlugs: ["sample-salon"] }).map((e) => e.url);
    expect(urls).toContain(`${CANONICAL_ORIGIN}/s/sample-salon`);
    expect(urls).toHaveLength(PUBLIC_PATHS.length + 1);
    expect(buildSitemap({ ...TEST_HOST, tenantSlugs: ["sample-salon"] })).toEqual([]);
    expect(buildSitemap({ ...TEST_ENV, tenantSlugs: ["sample-salon"] })).toEqual([]);
  });

  it("ignores slugs that are not clean path segments", () => {
    const urls = buildSitemap({ ...LIVE, tenantSlugs: ["../admin", "a b", "ok-one"] }).map((e) => e.url);
    expect(urls.filter((u) => u.includes("/s/"))).toEqual([`${CANONICAL_ORIGIN}/s/ok-one`]);
  });

  it("allows only the paid client path under the disallowed /s/ prefix", () => {
    const robots = buildRobots({ ...LIVE, tenantSlugs: ["sample-salon"] });
    expect(robots.rules).toMatchObject({ allow: ["/", "/s/sample-salon"], disallow: [...PRIVATE_DISALLOW] });
    expect(buildRobots(LIVE).rules).toMatchObject({ allow: "/" });
  });

  it("disallows everything on the test host even with paid sites", () => {
    expect(buildRobots({ ...TEST_HOST, tenantSlugs: ["sample-salon"] }).rules).toEqual({ userAgent: "*", disallow: "/" });
  });
});

describe("sitemap and robots (WEB-083)", () => {
  it("lists every public page on the live origin and no private path", () => {
    const urls = buildSitemap(LIVE).map((entry) => entry.url);
    expect(urls).toEqual(PUBLIC_PATHS.map((p) => pageUrl(p, CANONICAL_ORIGIN)));
    for (const prefix of PRIVATE_DISALLOW) {
      const blocked = urls.some((url) => {
        const urlPath = url.slice(CANONICAL_ORIGIN.length) || "/";
        return urlPath === prefix || urlPath.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`);
      });
      expect(blocked, prefix).toBe(false);
    }
    expect(urls.join(" ")).not.toMatch(/\/admin|\/leads|\/onboarding|\/clients|\/api\/|\/b\/|\/d\/|\/s\//);
    expect(urls).not.toContain(`${CANONICAL_ORIGIN}/request/success`);
  });

  it("returns an empty sitemap on the test host", () => {
    expect(buildSitemap(TEST_ENV)).toEqual([]);
    expect(buildSitemap(TEST_HOST)).toEqual([]);
  });

  it("allows the live site and disallows private prefixes", () => {
    const robots = buildRobots(LIVE);
    expect(robots.sitemap).toBe(`${CANONICAL_ORIGIN}/sitemap.xml`);
    expect(robots.rules).toMatchObject({ userAgent: "*", allow: "/", disallow: [...PRIVATE_DISALLOW] });
  });

  it("disallows everything on the test host, even when the env still says bookfront.ca", () => {
    for (const input of [TEST_ENV, TEST_HOST]) {
      expect(buildRobots(input).rules).toEqual({ userAgent: "*", disallow: "/" });
    }
    expect(buildRobots(TEST_HOST).sitemap).toBe("https://bookfront-test.truagenticai.com/sitemap.xml");
  });

  it("matches a real page file for every public path", () => {
    for (const publicPath of PUBLIC_PATHS) {
      const file = publicPath === "/" ? "app/page.tsx" : `app${publicPath}/page.tsx`;
      expect(fs.existsSync(path.join(process.cwd(), file)), file).toBe(true);
    }
  });
});

describe("public metadata (WEB-083)", () => {
  it("gives each public page a unique title, description and canonical", () => {
    const copy = publicPageCopy();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const publicPath of PUBLIC_PATHS) {
      const meta = pageMetadata(publicPath, LIVE);
      const title = copy[publicPath].title;
      const description = copy[publicPath].description;
      expect(title.length).toBeGreaterThan(10);
      expect(description.length).toBeGreaterThan(40);
      expect(titles.has(title)).toBe(false);
      expect(descriptions.has(description)).toBe(false);
      titles.add(title);
      descriptions.add(description);
      expect(meta.title).toBe(title);
      expect(meta.description).toBe(description);
      expect(meta.alternates?.canonical).toBe(pageUrl(publicPath));
      expect(meta.robots).toEqual({ index: true, follow: true });
      expect(meta.openGraph).toMatchObject({ url: pageUrl(publicPath), locale: "en_CA", siteName: "Bookfront" });
      expect(meta.twitter).toMatchObject({ card: "summary_large_image", title });
    }
    expect(titles.size).toBe(PUBLIC_PATHS.length);
  });

  it("marks public pages noindex on the test host", () => {
    expect(pageMetadata("/", TEST_HOST).robots).toEqual({ index: false, follow: false });
    expect(pageMetadata("/pricing", TEST_ENV).alternates?.canonical).toBe("https://bookfront-test.truagenticai.com/pricing");
  });
});

describe("JSON-LD (WEB-083)", () => {
  it("describes Bookfront and the website on the home page, with no reviews", () => {
    const data = homeJsonLd(LIVE);
    const graph = data["@graph"];
    expect(data["@context"]).toBe("https://schema.org");
    expect(graph.map((node) => node["@type"])).toEqual(["Organization", "WebSite"]);
    expect(graph[0]).toMatchObject({
      name: "Bookfront",
      legalName: PRICING.legalName,
      url: CANONICAL_ORIGIN,
      email: PRICING.email,
      telephone: "+18557722650",
      logo: `${CANONICAL_ORIGIN}${OG_IMAGE_PATH}`,
    });
    expect(graph[1]).toMatchObject({ name: "Bookfront", inLanguage: "en-CA", url: CANONICAL_ORIGIN });
    const raw = jsonLdScript(data);
    expect(raw).not.toMatch(/aggregateRating|reviewCount|ratingValue|<script/i);
    expect(raw.includes("<")).toBe(false);
  });

  it("lists the three plans at the regular CAD prices from lib/pricing.ts", () => {
    const graph = pricingJsonLd(LIVE)["@graph"];
    expect(graph.map((node) => node.name)).toEqual([PLAN_NAMES.basic, PLAN_NAMES.booking, PLAN_NAMES.ai]);
    const prices = graph.map((node) => node.offers.map((offer) => offer.price));
    expect(prices).toEqual([
      [PRICING.basicSetupRegular, PRICING.basicMonthlyRegular],
      [PRICING.setupRegular, PRICING.monthlyRegular],
      [AI_TILE.setup, AI_TILE.monthly],
    ]);
    for (const node of graph) {
      for (const offer of node.offers) {
        expect(offer.priceCurrency).toBe("CAD");
        expect(offer["@type"]).toBe("Offer");
      }
      expect(node.offers[1]?.priceSpecification).toMatchObject({ unitText: "MONTH", priceCurrency: "CAD" });
    }
    expect(jsonLdScript(pricingJsonLd(LIVE))).not.toMatch(/aggregateRating|reviewCount|ratingValue/i);
  });
});
