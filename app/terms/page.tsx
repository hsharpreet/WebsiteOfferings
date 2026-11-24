import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Terms — Bookfront",
  description: "Prices, the CHRISTMAS prepaid year, delivery times, texts, the Custom AI Receptionist and cancellation for Bookfront.",
};

export default function TermsPage() {
  return <LegalDoc kind="terms" />;
}
