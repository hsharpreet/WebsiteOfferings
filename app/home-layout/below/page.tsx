import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";
import { homeJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

/**
 * Home with the texts strip under the demo (request H1). Prerendered; proxy.ts shows it at "/"
 * when HOME_TEXTS_LAYOUT=below, so the setting works at run time without a rebuild.
 */
export const metadata: Metadata = pageMetadata("/");

export default function HomeTextsBelow() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <HomeView textsLayout="below" />
    </>
  );
}
