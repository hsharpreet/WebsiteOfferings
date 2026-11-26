import type { Metadata } from "next";
import { PricingView } from "@/components/portal/PricingView";
import { jsonLdScript, pageMetadata, pricingJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/pricing");

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(pricingJsonLd()) }} />
      <PricingView />
    </>
  );
}
