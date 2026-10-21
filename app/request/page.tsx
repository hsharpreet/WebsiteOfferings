import type { Metadata } from "next";
import { IntakeForm } from "@/components/intake/IntakeForm";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";

export const metadata: Metadata = {
  title: "Request your website — Bookfront",
  description:
    "Launch rate $199 to set up and $50 a month. The form does not take payment. We email a contract and a Stripe link. The 7 business days start after both.",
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
        <PortalNav demoHref="/#demos" showRequest={false} />
      </div>

      <div className="intake-wrap">
        <IntakeForm />
      </div>
    </>
  );
}
