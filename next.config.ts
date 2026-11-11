import type { NextConfig } from "next";

/**
 * PREVIEW_EXPORT=1 (pnpm preview:export) builds a static copy of the demo pages into out/
 * so a design preview can be shared without a server. Production runs as a normal server.
 */
const previewExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  cacheComponents: !previewExport,
  partialPrefetching: !previewExport,
  // Normal production build emits a standalone server (small Docker image); preview exports static HTML.
  ...(previewExport ? { output: "export" as const, images: { unoptimized: true } } : { output: "standalone" as const }),
  // The SMS opt-in now lives on the first screen of /request (one sign-up form, docs/19).
  // Keep old links (and anything already sent to Twilio) working.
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

export default nextConfig;
