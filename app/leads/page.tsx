import type { Metadata } from "next";
import { LeadsView } from "@/components/leads/LeadsView";

/** Bookfront's private call list. The page is a shell; the data needs the password (see /api/leads). */
export const metadata: Metadata = {
  title: "Call list | Bookfront",
  robots: { index: false, follow: false },
};

export default function LeadsPage() {
  return <LeadsView />;
}
