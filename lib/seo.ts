/**
 * Public-site SEO (WEB-083).
 *
 * Indexed hosts are bookfront.ca and www.bookfront.ca only. A request host that
 * contains "bookfront-test", or any other host, is noindex and Disallow: /.
 * NEXT_PUBLIC_APP_URL is read at runtime (dynamic lookup, so Docker can set it
 * without a rebuild). When it is missing, the origin is https://bookfront.ca.
 *
 * English, French and Spanish share one URL (localStorage). No hreflang.
 */
import type { Metadata, MetadataRoute } from "next";
import { AI_TILE, CANCEL, PLAN_NAMES, PRICING } from "@/lib/pricing";

export const CANONICAL_ORIGIN = "https://bookfront.ca";

export const PUBLIC_PATHS = [
  "/",
  "/pricing",
  "/pricing/details",
  "/services",
  "/ai-receptionist",
  "/what-you-get",
  "/about",
  "/offer",
  "/demos",
  "/demo-shop",
  "/messaging",
  "/support",
  "/request",
  "/terms",
  "/privacy",
  "/refund",
] as const;

export type PublicPath = (typeof PUBLIC_PATHS)[number];

/** Prefixes left out of the sitemap and disallowed in robots.txt on the live site. */
export const PRIVATE_DISALLOW = ["/admin", "/leads", "/onboarding", "/clients", "/api/", "/b/", "/d/", "/m/", "/s/"] as const;

const PRODUCTION_HOSTS = new Set(["bookfront.ca", "www.bookfront.ca"]);

export const OG_IMAGE_PATH = "/og.png";
const OG_WIDTH = 1024;
const OG_HEIGHT = 1024;
const OG_ALT = "Bookfront";

export type IndexInput = {
  /** Public site URL. Omit to read NEXT_PUBLIC_APP_URL at runtime. Pass null to force the default. */
  envUrl?: string | null;
  /** Host header or X-Forwarded-Host, with or without a port. */
  requestHost?: string | null;
  /** Slugs of paid client sites (`TenantSite.indexable`) that get a sitemap entry and a robots Allow. */
  tenantSlugs?: readonly string[];
};

/** Minimal shape of a tenant site this file needs, so lib/seo.ts does not import the site types. */
export type TenantSeoSite = {
  slug: string;
  name: string;
  indexable?: boolean;
  content: { hero: { subheadline: string } };
};

const TENANT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A paid client site is found on Google only when it is flagged `indexable` AND the host is the live one. */
export function isTenantIndexable(site: Pick<TenantSeoSite, "indexable">, input: IndexInput = {}): boolean {
  return site.indexable === true && isIndexable(input);
}

/** Metadata for /s/<slug>: `index, follow` for a paid live client, `noindex` for previews and test hosts. */
export function tenantMetadata(site: TenantSeoSite, input: IndexInput = {}): Metadata {
  const indexable = isTenantIndexable(site, input);
  const meta: Metadata = {
    title: `${site.name} | Book online`,
    description: site.content.hero.subheadline,
    robots: robotsValue(indexable),
  };
  if (indexable) meta.alternates = { canonical: `${CANONICAL_ORIGIN}/s/${site.slug}` };
  return meta;
}

function liveTenantSlugs(input: IndexInput): string[] {
  return [...new Set(input.tenantSlugs ?? [])].filter((s) => TENANT_SLUG.test(s));
}

/** Runtime read. A direct process.env.NEXT_PUBLIC_* lookup is frozen at build, which the image does not have. */
function runtimeAppUrl(): string | undefined {
  const bag = process.env;
  const value = bag["NEXT_PUBLIC_APP_URL"];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function hostnameOf(value: string | null | undefined): string {
  if (!value) return "";
  const raw = value.trim().toLowerCase();
  if (!raw) return "";
  try {
    const withScheme = raw.includes("://") ? raw : `http://${raw}`;
    return new URL(withScheme).hostname;
  } catch {
    return "";
  }
}

/** First host in a forwarded header. "a, b" → hostname of a. */
export function requestHostname(forwardedHost: string | null | undefined, host: string | null | undefined): string {
  const raw = (forwardedHost || host || "").split(",")[0]?.trim() ?? "";
  return hostnameOf(raw);
}

export function isTestHost(host: string | null | undefined): boolean {
  return hostnameOf(host).includes("bookfront-test");
}

export function isProductionHost(host: string | null | undefined): boolean {
  return PRODUCTION_HOSTS.has(hostnameOf(host));
}

function envUrlOf(input: IndexInput): string | undefined {
  if (input.envUrl === undefined) return runtimeAppUrl();
  const trimmed = input.envUrl?.trim();
  return trimmed ? trimmed : undefined;
}

/** True only for the live site. The test host never qualifies, even if the env still says bookfront.ca. */
export function isIndexable(input: IndexInput = {}): boolean {
  const envHost = hostnameOf(envUrlOf(input) ?? CANONICAL_ORIGIN);
  const requestHost = input.requestHost ? hostnameOf(input.requestHost) : "";
  if (isTestHost(envHost) || isTestHost(requestHost)) return false;
  if (requestHost && !isProductionHost(requestHost)) return false;
  return isProductionHost(envHost);
}

/** Origin used in canonicals, the sitemap and robots. The live site always uses the apex. */
export function siteOrigin(input: IndexInput = {}): string {
  if (isIndexable(input)) return CANONICAL_ORIGIN;
  const requestHost = input.requestHost ? hostnameOf(input.requestHost) : "";
  if (requestHost) return `https://${requestHost}`;
  const envUrl = envUrlOf(input);
  if (!envUrl) return CANONICAL_ORIGIN;
  try {
    return new URL(envUrl.includes("://") ? envUrl : `https://${envUrl}`).origin;
  } catch {
    return CANONICAL_ORIGIN;
  }
}

export function pageUrl(path: PublicPath, origin = CANONICAL_ORIGIN): string {
  return path === "/" ? origin : `${origin}${path}`;
}

function robotsValue(indexable: boolean): Metadata["robots"] {
  return indexable ? { index: true, follow: true } : { index: false, follow: false };
}

function ogImage(origin: string): NonNullable<Metadata["openGraph"]>["images"] {
  return [{ url: `${origin}${OG_IMAGE_PATH}`, width: OG_WIDTH, height: OG_HEIGHT, alt: OG_ALT }];
}

type PageCopy = { title: string; description: string };

function pageCopy(path: PublicPath): PageCopy {
  switch (path) {
    case "/":
      return {
        title: "Bookfront — Websites, booking and reminders for Alberta shops",
        description:
          "Custom websites with online booking, email reminders and an optional Custom AI Receptionist, built for barbers, salons and appointment businesses in Alberta and across Canada.",
      };
    case "/pricing":
      return {
        title: "Pricing — Bookfront",
        description: `Canadian-dollar prices for Alberta barbers, salons and appointment businesses: a custom website, online booking, and a Custom AI Receptionist. Setup fee, then a monthly fee. ${CANCEL.days}-day full refund.`,
      };
    case "/pricing/details":
      return {
        title: "Add-on packs & how pricing works — Bookfront",
        description: `Full Bookfront plan comparison, flat-price text and AI minute packs, optional extras, year-by-year pricing rules and ${CANCEL.days}-day refund details in CAD.`,
      };
    case "/services":
      return {
        title: "Services — Bookfront",
        description:
          "What a Bookfront website includes for a barber, salon or appointment business in Alberta: a custom site, Google Maps, online booking, reminders, hosting and security.",
      };
    case "/ai-receptionist":
      return {
        title: "Custom AI Receptionist — Bookfront",
        description:
          "A Custom AI Receptionist for Alberta shops. It answers on the hours you choose, books the appointment and answers questions, with or without a Bookfront website.",
      };
    case "/what-you-get":
      return {
        title: "What you get and when — Bookfront",
        description:
          "What each Bookfront plan includes, when your Alberta shop's website or Custom AI Receptionist goes live, when you are charged, and how the refund and cancel-anytime rules work.",
      };
    case "/about":
      return {
        title: "About and contact — Bookfront",
        description:
          "Bookfront is a service of Tru Agentic AI Inc., a federally incorporated Canadian corporation. We build booking websites for barbers, salons and local appointment businesses in Alberta.",
      };
    case "/offer":
      return {
        title: "Christmas offer terms — Bookfront",
        description: "Who can use CHRISTMAS50 (50% off monthly) and CHRISTMAS60 (60% off prepaid year), what they cover, how to apply them, and when the offer ends.",
      };
    case "/demos":
      return {
        title: "Demos — Bookfront",
        description:
          "Live demo sites for barbershops, salons, nail studios, dental clinics and auto detailers. Try booking an appointment the way an Alberta client would.",
      };
    case "/demo-shop":
      return {
        title: "Live demo: book a call, get the texts — Bookfront",
        description:
          "Try Bookfront booking yourself. Book a free 15-minute call and get the confirmation and reminder texts a barber or salon would send.",
      };
    case "/messaging":
      return {
        title: "Messaging terms — Bookfront",
        description:
          "Bookfront sign-up text messages, sent by Tru Agentic AI Inc. in Canada: how to opt in, what we send, how often, and how to stop.",
      };
    case "/support":
      return {
        title: "Support — Bookfront",
        description:
          "Help with your Bookfront website, billing, Custom AI Receptionist or texts. Email hello@bookfront.ca. We reply within one business day, Alberta time, Monday to Friday.",
      };
    case "/request":
      return {
        title: "Request your website — Bookfront",
        description: `Order a Bookfront website for your Alberta barber, salon or appointment business. Pay securely by Stripe. Full refund within ${CANCEL.days} days.`,
      };
    case "/terms":
      return {
        title: "Terms — Bookfront",
        description:
          "Bookfront terms for Canadian shops: prices, the prepaid year, delivery times, texts, the Custom AI Receptionist, and how to cancel.",
      };
    case "/privacy":
      return {
        title: "Privacy — Bookfront",
        description:
          "What Bookfront collects from shop owners and their clients in Canada, why we collect it, and how to reach Tru Agentic AI Inc.",
      };
    case "/refund":
      return {
        title: "Refund policy — Bookfront",
        description: `Cancel a Bookfront plan within ${CANCEL.days} days for a full refund. After that, cancel anytime: unused prepaid time is refunded and the setup fee is kept.`,
      };
    default: {
      const never: never = path;
      return never;
    }
  }
}

export function publicPageCopy(): Record<PublicPath, PageCopy> {
  return Object.fromEntries(PUBLIC_PATHS.map((path) => [path, pageCopy(path)])) as Record<PublicPath, PageCopy>;
}

export function pageMetadata(path: PublicPath, input: IndexInput = {}): Metadata {
  const copy = pageCopy(path);
  const origin = isIndexable(input) ? CANONICAL_ORIGIN : siteOrigin(input);
  const url = pageUrl(path, origin);
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: url },
    robots: robotsValue(isIndexable(input)),
    openGraph: {
      type: "website",
      url,
      siteName: "Bookfront",
      title: copy.title,
      description: copy.description,
      locale: "en_CA",
      images: ogImage(origin),
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [`${origin}${OG_IMAGE_PATH}`],
    },
  };
}

export function rootMetadata(input: IndexInput = {}): Metadata {
  const home = pageCopy("/");
  const origin = isIndexable(input) ? CANONICAL_ORIGIN : siteOrigin(input);
  return {
    metadataBase: new URL(origin),
    title: home.title,
    description: home.description,
    robots: robotsValue(isIndexable(input)),
    openGraph: {
      type: "website",
      siteName: "Bookfront",
      locale: "en_CA",
      images: ogImage(origin),
    },
    twitter: {
      card: "summary_large_image",
      images: [`${origin}${OG_IMAGE_PATH}`],
    },
  };
}

export const PRIVATE_ROBOTS: Metadata["robots"] = { index: false, follow: false };

export function buildSitemap(input: IndexInput = {}): MetadataRoute.Sitemap {
  if (!isIndexable(input)) return [];
  const origin = siteOrigin(input);
  const pages: MetadataRoute.Sitemap = PUBLIC_PATHS.map((path) => ({
    url: pageUrl(path, origin),
    changeFrequency: path === "/" || path === "/pricing" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/pricing" || path === "/request" ? 0.8 : 0.6,
  }));
  const clients: MetadataRoute.Sitemap = liveTenantSlugs(input).map((slug) => ({
    url: `${origin}/s/${slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...pages, ...clients];
}

export function buildRobots(input: IndexInput = {}): MetadataRoute.Robots {
  const origin = siteOrigin(input);
  if (!isIndexable(input)) {
    return {
      rules: { userAgent: "*", disallow: "/" },
      sitemap: `${origin}/sitemap.xml`,
    };
  }
  // /s/ stays disallowed for previews; a paid client's own path is allowed (the longer rule wins).
  const clientAllows = liveTenantSlugs(input).map((slug) => `/s/${slug}`);
  return {
    rules: {
      userAgent: "*",
      allow: clientAllows.length > 0 ? ["/", ...clientAllows] : "/",
      disallow: [...PRIVATE_DISALLOW],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function organizationId(origin: string): string {
  return `${origin}/#organization`;
}

export function homeJsonLd(input: IndexInput = {}) {
  const origin = isIndexable(input) ? CANONICAL_ORIGIN : siteOrigin(input);
  const orgId = organizationId(origin);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Bookfront",
        legalName: PRICING.legalName,
        url: origin,
        logo: `${origin}${OG_IMAGE_PATH}`,
        email: PRICING.email,
        telephone: PRICING.phoneHref.replace(/^tel:/, ""),
        areaServed: [
          { "@type": "AdministrativeArea", name: "Alberta" },
          { "@type": "Country", name: "Canada" },
        ],
        address: {
          "@type": "PostalAddress",
          addressRegion: "AB",
          addressCountry: "CA",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: "Bookfront",
        url: origin,
        inLanguage: "en-CA",
        publisher: { "@id": orgId },
      },
    ],
  };
}

function cadOffer(origin: string, name: string, price: number, monthly: boolean) {
  return {
    "@type": "Offer",
    name,
    price,
    priceCurrency: "CAD",
    availability: "https://schema.org/InStock",
    url: `${origin}/pricing`,
    ...(monthly
      ? {
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price,
            priceCurrency: "CAD",
            unitText: "MONTH",
          },
        }
      : {}),
  };
}

/** Three plans, regular CAD prices (not the time-limited code). No reviews. */
export function pricingJsonLd(input: IndexInput = {}) {
  const origin = isIndexable(input) ? CANONICAL_ORIGIN : siteOrigin(input);
  const provider = { "@id": organizationId(origin) };
  const areaServed = { "@type": "AdministrativeArea", name: "Alberta" };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: PLAN_NAMES.basic,
        serviceType: "Custom website for a local appointment business",
        url: `${origin}/pricing`,
        provider,
        areaServed,
        offers: [
          cadOffer(origin, "One-time setup", PRICING.basicSetupRegular, false),
          cadOffer(origin, "Monthly fee", PRICING.basicMonthlyRegular, true),
        ],
      },
      {
        "@type": "Service",
        name: PLAN_NAMES.booking,
        serviceType: "Custom website with online booking and reminders",
        url: `${origin}/pricing`,
        provider,
        areaServed,
        offers: [
          cadOffer(origin, "One-time setup", PRICING.setupRegular, false),
          cadOffer(origin, "Monthly fee", PRICING.monthlyRegular, true),
        ],
      },
      {
        "@type": "Service",
        name: PLAN_NAMES.ai,
        serviceType: "Phone receptionist that books appointments",
        url: `${origin}/pricing`,
        provider,
        areaServed,
        offers: [
          cadOffer(origin, "One-time setup", AI_TILE.setup, false),
          cadOffer(origin, "Monthly fee", AI_TILE.monthly, true),
        ],
      },
    ],
  };
}
