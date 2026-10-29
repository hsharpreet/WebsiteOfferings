import type { Metadata } from "next";
import { PricingView } from "@/components/portal/PricingView";

export const metadata: Metadata = {
  title: "Pricing — Bookfront",
  description:
    "Clear prices in Canadian dollars: website setup and monthly plan, AI receptionist, and extras. 30-day money-back guarantee and a 5-year price lock.",
};

export default function PricingPage() {
  return <PricingView />;
}
