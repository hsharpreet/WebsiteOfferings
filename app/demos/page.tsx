import type { Metadata } from "next";
import { DemosView } from "@/components/portal/DemosView";

export const metadata: Metadata = {
  title: "Demos — Bookfront",
  description:
    "Five live demo sites for barbershops, salons, nail studios, dental clinics and auto detailers. Try booking an appointment.",
};

export default function DemosPage() {
  return <DemosView />;
}
