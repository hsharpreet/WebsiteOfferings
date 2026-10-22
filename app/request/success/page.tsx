import type { Metadata } from "next";
import Link from "next/link";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";

export const metadata: Metadata = {
  title: "Payment received — Bookfront",
  description: "Thanks — your setup payment went through. Next, tell us your details.",
};

export default function CheckoutSuccessPage() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "5%", left: "20%" }} />
        <div className="glow glow-blue" style={{ top: "70%", right: "15%" }} />
      </div>

      <div className="portal-top">
        <OfferBar />
        <PortalNav demoHref="/#demos" showRequest={false} />
      </div>

      <div className="intake-wrap">
        <div className="pane intake-pane text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="display text-2xl mb-3 text-ice">Payment received — thank you!</h2>
          <p className="text-chrome mb-6">
            Your setup is paid and your receipt is on its way by email. Next, tell us your services,
            team and hours so we can start building. Your monthly subscription begins when your site
            goes live.
          </p>
          <Link href="/onboarding" className="btn btn-primary mb-3">Add my details →</Link>
          <div>
            <Link href="/#demos" className="btn btn-glass">See a demo while you wait</Link>
          </div>
        </div>
      </div>
    </>
  );
}
