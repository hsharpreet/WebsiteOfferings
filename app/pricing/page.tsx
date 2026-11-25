import type { Metadata } from "next";
import { PricingView } from "@/components/portal/PricingView";
import { CANCEL, PRICING, RENEWAL } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing — Bookfront",
  description:
    `Clear prices in Canadian dollars: setup and a monthly fee, the Custom AI Receptionist, and extras. ${PRICING.launchOffPercent}% off with CHRISTMAS when you pay the year. ${CANCEL.days}-day full refund, and year 2 at ${RENEWAL.offPercent}% off.`,
};

export default function PricingPage() {
  return <PricingView />;
}
