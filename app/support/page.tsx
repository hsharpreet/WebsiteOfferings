import type { Metadata } from "next";
import { SupportView } from "@/components/portal/SupportView";

export const metadata: Metadata = {
  title: "Support | Bookfront",
  description: "Help with your Bookfront website, billing, Custom AI Receptionist or texts. Email hello@bookfront.ca; we reply within one business day.",
};

export default function SupportPage() {
  return <SupportView />;
}
