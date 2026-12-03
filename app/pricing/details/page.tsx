import type { Metadata } from "next";
import { PricingDetailsView } from "@/components/portal/PricingDetailsView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/pricing/details");

export default function PricingDetailsPage() {
  return <PricingDetailsView />;
}
