import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { TalkToPerson } from "@/components/onboarding/OnboardingForm";
import { DemoButton, DetailsButton, SuccessMessage } from "@/components/intake/SuccessMessage";

export const metadata: Metadata = {
  title: "Payment received — Bookfront",
  description: "Thanks — your first-month payment went through. Next, tell us your details.",
};

type Search = Promise<{ session_id?: string | string[] }>;

/** The button to the details form, carrying the checkout session so the details match the payment. */
async function DetailsLink({ searchParams }: { searchParams: Search }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(raw) ? raw : "";
  return <DetailsButton href={sessionId ? `/onboarding?session_id=${sessionId}` : "/onboarding"} />;
}

export default function CheckoutSuccessPage({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "5%", left: "20%" }} />
        <div className="glow glow-blue" style={{ top: "70%", right: "15%" }} />
      </div>

      <div className="portal-top">
        <OfferBar />
        <PortalNav showRequest={false} />
      </div>

      <div className="intake-wrap">
        <div className="pane intake-pane text-center">
          <div className="text-5xl mb-4">🎉</div>
          <SuccessMessage />
          <Suspense fallback={<DetailsButton href="/onboarding" />}>
            <DetailsLink searchParams={searchParams} />
          </Suspense>
          <div>
            <DemoButton />
          </div>
          <div className="mt-6 text-left">
            <TalkToPerson />
          </div>
        </div>
      </div>
    </>
  );
}
