import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/refund");

export default function RefundPage() {
  return <LegalDoc kind="refund" />;
}
