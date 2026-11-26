import type { Metadata } from "next";
import { DemosView } from "@/components/portal/DemosView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/demos");

export default function DemosPage() {
  return <DemosView />;
}
