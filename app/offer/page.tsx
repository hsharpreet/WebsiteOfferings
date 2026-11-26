import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/offer");

export default function OfferPage() {
  return <LegalDoc kind="offer" />;
}
