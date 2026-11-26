import type { Metadata } from "next";
import { AIReceptionistView } from "@/components/portal/AIReceptionistView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/ai-receptionist");

export default function AiReceptionistPage() {
  return <AIReceptionistView />;
}
