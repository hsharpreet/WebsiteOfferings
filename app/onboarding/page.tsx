import type { Metadata } from "next";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";

export const metadata: Metadata = {
  title: "Your details — Bookfront",
  description: "Tell us your services, team and hours so we can build your site.",
};

export default function OnboardingPage() {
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
        <OnboardingForm />
      </div>
    </>
  );
}
