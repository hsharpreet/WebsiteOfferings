import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";

export const metadata: Metadata = {
  title: "Bookfront — Websites, booking, and reminders for local shops",
  description:
    "Christmas holiday rate until 31 December 2026: $199 to set up and $50 a month for a website, 60% off the regular rate. Built in Alberta.",
};

export default function PortalHome() {
  return <HomeView />;
}
