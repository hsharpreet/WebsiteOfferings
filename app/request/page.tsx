import type { Metadata } from "next";
import { IntakeForm } from "@/components/intake/IntakeForm";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";

export const metadata: Metadata = {
  title: "Request your website — Bookfront",
  description:
    "Build your plan and pay securely by Stripe: setup and your first month, or the year with CHRISTMAS. Cancel within 7 days for a full refund.",
};

export default function RequestPage() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "5%", left: "20%" }} />
        <div className="glow glow-blue" style={{ top: "70%", right: "15%" }} />
      </div>

      {/* Nav */}
      <div className="portal-top">
        <OfferBar />
        <PortalNav showRequest={false} />
      </div>

      <div className="intake-wrap">
        <IntakeForm />
      </div>
    </>
  );
}
