import type { Metadata } from "next";
import { AIReceptionistView } from "@/components/portal/AIReceptionistView";
import { AI_RECEPTIONIST as AI } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Custom AI Receptionist — Bookfront",
  description:
    `A Custom AI Receptionist that answers your calls on the hours you choose, books appointments and answers questions. Your own toll-free number, ${AI.baseMinutes} minutes a month (+${AI.bonusMinutes} bonus with CHRISTMAS), with or without a Bookfront website.`,
};

export default function AiReceptionistPage() {
  return <AIReceptionistView />;
}
