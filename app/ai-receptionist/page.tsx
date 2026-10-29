import type { Metadata } from "next";
import { AIReceptionistView } from "@/components/portal/AIReceptionistView";

export const metadata: Metadata = {
  title: "AI receptionist — Bookfront",
  description:
    "An AI receptionist that answers every call 24/7, books appointments and answers questions. 250 minutes a month included, with or without a Bookfront website.",
};

export default function AiReceptionistPage() {
  return <AIReceptionistView />;
}
