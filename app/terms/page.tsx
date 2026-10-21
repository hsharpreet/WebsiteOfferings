import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Terms — Bookfront",
  description: "Launch pricing, delivery times, revisions and cancellation for Bookfront.",
};

export default function TermsPage() {
  return <LegalDoc kind="terms" />;
}
