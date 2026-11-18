import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Refund policy — Bookfront",
  description:
    "Cancel within 7 days of your order for a 100% refund, no questions asked. After that, cancel anytime and billing stops that day.",
};

export default function RefundPage() {
  return <LegalDoc kind="refund" />;
}
