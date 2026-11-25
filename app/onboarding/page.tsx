import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { paidTeamExtrasFromMetadata } from "@/lib/signup-notify";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Your details — Bookfront",
  description: "Tell us your team, hours, services and prices so we can build your site.",
};

type Search = Promise<{ session_id?: string | string[] }>;

/**
 * The form, pre-filled with the business name and email of the paid sign-up when the customer
 * arrives from the payment page. The checkout session is read from Stripe by its id.
 */
async function PaidForm({ searchParams }: { searchParams: Search }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(raw) ? raw : "";
  if (!sessionId || !isStripeConfigured()) return <OnboardingForm />;
  const session = await getStripe().checkout.sessions.retrieve(sessionId).catch(() => null);
  if (!session) return <OnboardingForm />;
  const isPaid = session.payment_status === "paid" || session.status === "complete";
  const paidExtraTeam = isPaid ? paidTeamExtrasFromMetadata(session.metadata) : undefined;
  return (
    <OnboardingForm
      sessionId={session.id}
      paidBusinessName={session.metadata?.business_name ?? ""}
      paidEmail={session.customer_details?.email ?? session.customer_email ?? ""}
      paidPlan={session.metadata?.plan ?? ""}
      paidDomain={session.metadata?.domain ?? ""}
      paidExtraTeam={paidExtraTeam}
    />
  );
}

export default function OnboardingPage({ searchParams }: { searchParams: Search }) {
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
        <Suspense fallback={<div className="pane intake-pane text-chrome">Loading your details…</div>}>
          <PaidForm searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
