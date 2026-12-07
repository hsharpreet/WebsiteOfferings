import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { embedHeaderRules } from "./lib/booking/embed-frames";

/**
 * PREVIEW_EXPORT=1 (pnpm preview:export) builds a static copy of the demo pages into out/
 * so a design preview can be shared without a server. Production runs as a normal server.
 */
const previewExport = process.env.PREVIEW_EXPORT === "1";

/** Sent with every page (security review, 15 Nov 2026). Our pages are never shown inside another site's frame. */
const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
const securityHeaders = [...baseHeaders, { key: "X-Frame-Options", value: "SAMEORIGIN" }];
const adminNoStoreHeaders = [
  { key: "Cache-Control", value: "no-store" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];
/**
 * /book/<shop> is the one page a shop frames on its own website (WEB-089). It has no X-Frame-Options;
 * `Content-Security-Policy: frame-ancestors` limits who may frame it (per-shop list in lib/booking/embed-frames.ts).
 */
const embedRules = embedHeaderRules(baseHeaders);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: !previewExport,
  partialPrefetching: !previewExport,
  experimental: {
    // Lets Next.js upgrade tooling apply security patch releases (Next 16.4.6 upgrade, 18 Nov 2026).
    agentUpgrade: "security",
  },
  // Normal production build emits a standalone server (small Docker image); preview exports static HTML.
  ...(previewExport ? { output: "export" as const, images: { unoptimized: true } } : { output: "standalone" as const }),
  // The SMS opt-in lives on step 2 (Contact) of /request (docs/19).
  // Keep old links (and anything already sent to Twilio) working.
  ...(previewExport
    ? {}
    : {
        async headers() {
          return [
            { source: "/((?!book/).*)", headers: securityHeaders },
            ...embedRules,
            { source: "/admin", headers: adminNoStoreHeaders },
            { source: "/admin/:path*", headers: adminNoStoreHeaders },
            { source: "/api/admin", headers: adminNoStoreHeaders },
            { source: "/api/admin/:path*", headers: adminNoStoreHeaders },
            { source: "/api/hq", headers: adminNoStoreHeaders },
            { source: "/api/hq/:path*", headers: adminNoStoreHeaders },
            {
              source: "/demo/scroll-film/:path*",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
            {
              source: "/demo/follows-you/:path*",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
          ];
        },
      }),
  async redirects() {
    return [{ source: "/sms-updates/:path*", destination: "/request", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/**
 * Sentry's build wrapper (WEB-130). Errors only for now: no source-map upload (it needs an auth token),
 * no build telemetry. The static preview export is left unwrapped.
 */
export default previewExport
  ? nextConfig
  : withSentryConfig(nextConfig, { silent: true, telemetry: false, sourcemaps: { disable: true } });
