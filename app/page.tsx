import type { Metadata } from "next";
import { HomeView } from "@/components/portal/HomeView";

export const metadata: Metadata = {
  title: "Bookfront — Websites, booking, and reminders for local shops",
  description:
    "Custom websites with online booking, reminder texts and an optional AI receptionist, built and run for local businesses. Made in Alberta.",
};

export default function PortalHome() {
  return <HomeView />;
}
