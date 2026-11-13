import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Refund policy — Bookfront",
  description:
    "Monthly fees are refunded in full for your first 30 days after going live. One-time setup fees are not refunded once work has started.",
};

export default function RefundPage() {
  return <LegalDoc kind="refund" />;
}
