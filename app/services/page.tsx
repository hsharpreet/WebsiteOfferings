import type { Metadata } from "next";
import { ServicesView } from "@/components/portal/ServicesView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/services");

export default function ServicesPage() {
  return <ServicesView />;
}
