import type { Metadata } from "next";
import { PricingView } from "@/components/portal/PricingView";

export const metadata: Metadata = {
  title: "Pricing — Bookfront",
  description:
    "Clear prices in Canadian dollars: setup and a monthly fee, the Custom AI Receptionist, and extras. 60% off with CHRISTMAS when you pay the year. 7-day full refund, and year 2 at 30% off.",
};

export default function PricingPage() {
  return <PricingView />;
}
