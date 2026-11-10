import type { Metadata } from "next";
import { AboutView } from "@/components/portal/AboutView";

export const metadata: Metadata = {
  title: "About and contact — Bookfront",
  description:
    "Bookfront is a service of Tru Agentic AI Inc., a federally incorporated Canadian corporation (BN 759274830), building websites with online booking for local businesses. Contact us by email or phone.",
};

export default function AboutPage() {
  return <AboutView />;
}
