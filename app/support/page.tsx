import type { Metadata } from "next";
import { SupportView } from "@/components/portal/SupportView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/support");

export default function SupportPage() {
  return <SupportView />;
}
