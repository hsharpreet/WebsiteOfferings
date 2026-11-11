import type { Metadata } from "next";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy — Bookfront",
  description: "What Bookfront collects, why, and how to reach us. Tru Agentic AI Inc., Canada.",
};

export default function PrivacyPage() {
  return <LegalDoc kind="privacy" />;
}
