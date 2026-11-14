import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Christmas offer terms — Bookfront",
  description: "Who can use the code CHRISTMAS, what it covers, how to apply it and when it ends.",
};

export default function OfferPage() {
  return <LegalDoc kind="offer" />;
}
