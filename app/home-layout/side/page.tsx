import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";
import { homeJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

/**
 * Home with the demo and texts side by side (request H1). Prerendered; proxy.ts shows it at "/"
 * when HOME_TEXTS_LAYOUT=side, so the setting works at run time without a rebuild.
 */
export const metadata: Metadata = pageMetadata("/");

export default function HomeTextsSide() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <HomeView textsLayout="side" />
    </>
  );
}
