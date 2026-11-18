import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { TalkToPerson } from "@/components/onboarding/OnboardingForm";

export const metadata: Metadata = {
  title: "Payment received — Bookfront",
  description: "Thanks — your first-month payment went through. Next, tell us your details.",
};

type Search = Promise<{ session_id?: string | string[] }>;

/** The button to the details form, carrying the checkout session so the details match the payment. */
async function DetailsLink({ searchParams }: { searchParams: Search }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(raw) ? raw : "";
  return <Link href={sessionId ? `/onboarding?session_id=${sessionId}` : "/onboarding"} className="btn btn-primary mb-3">Add my details →</Link>;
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
          <h2 className="display text-2xl mb-3 text-ice">Payment received — thank you!</h2>
          <p className="text-chrome mb-6">
            Your first-month fee is paid and your receipt is on its way by email. Next, tell us your team,
            hours, services and prices so we can start: it is ready 5 to 10 business days after we have them.
            Today you paid your first-month fee; your monthly fee starts one month from today, on the same card. Changed your mind? Cancel within 7 days for a full refund.
          </p>
          <Suspense fallback={<Link href="/onboarding" className="btn btn-primary mb-3">Add my details →</Link>}>
            <DetailsLink searchParams={searchParams} />
          </Suspense>
          <div>
            <Link href="/demos" className="btn btn-glass">See a demo while you wait</Link>
          </div>
          <div className="mt-6 text-left">
            <TalkToPerson />
          </div>
        </div>
      </div>
    </>
  );
}
