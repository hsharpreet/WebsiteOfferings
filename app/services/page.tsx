import type { Metadata } from "next";
import { ServicesView } from "@/components/portal/ServicesView";

export const metadata: Metadata = {
  title: "Services — Bookfront",
  description:
    "What your Bookfront website includes: a custom-built site, Google Maps, online booking, reminders, two languages, hosting and security — plus optional add-ons.",
};

export default function ServicesPage() {
  return <ServicesView />;
}
