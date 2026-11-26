import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/terms");

export default function TermsPage() {
  return <LegalDoc kind="terms" />;
}
