import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";

export const metadata: Metadata = {
  title: "Bookfront — Websites, booking, and reminders for local shops",
  description:
    "Custom websites with online booking, email reminders and an optional Custom AI Receptionist, built and run for local businesses across Canada.",
};

export default function PortalHome() {
  return <HomeView />;
}
