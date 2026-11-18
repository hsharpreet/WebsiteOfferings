import type { Metadata } from "next";
import { PricingView } from "@/components/portal/PricingView";

export const metadata: Metadata = {
  title: "Pricing — Bookfront",
  description:
    "Clear prices in Canadian dollars: a first-month fee then a monthly fee, AI receptionist, and extras. 7-day no-questions cancellation and a 5-year price lock.",
};

export default function PricingPage() {
  return <PricingView />;
}
