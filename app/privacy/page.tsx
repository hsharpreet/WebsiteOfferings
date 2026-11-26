import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/privacy");

export default function PrivacyPage() {
  return <LegalDoc kind="privacy" />;
}
