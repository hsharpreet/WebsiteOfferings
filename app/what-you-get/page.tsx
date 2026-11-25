import type { Metadata } from "next";
import { WhatYouGetView } from "@/components/portal/WhatYouGetView";

export const metadata: Metadata = {
  title: "What you get and when — Bookfront",
  description:
    "What each Bookfront plan includes, when your website or Custom AI Receptionist goes live, when you are charged, and our 7-day refund and cancel-anytime rules.",
};

export default function WhatYouGetPage() {
  return <WhatYouGetView />;
}
