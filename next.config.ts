import type { NextConfig } from "next";

/**
 * PREVIEW_EXPORT=1 (pnpm preview:export) builds a static copy of the demo pages into out/
 * so a design preview can be shared without a server. Production runs as a normal server.
 */
const previewExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  cacheComponents: !previewExport,
  partialPrefetching: !previewExport,
  ...(previewExport ? { output: "export" as const, images: { unoptimized: true } } : {}),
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
