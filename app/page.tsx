import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";
import { homeJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/");

export default function PortalHome() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <HomeView />
    </>
  );
}
