import type { Metadata } from "next";
import { Suspense } from "react";
import { PortalShell } from "@/components/portal/PortalShell";
import { TalkToPerson } from "@/components/onboarding/OnboardingForm";
import { DemoButton, DetailsButton, SuccessMessage } from "@/components/intake/SuccessMessage";
import { PurchaseEvent } from "@/components/legal/PurchaseEvent";
import { purchaseForSession } from "@/lib/meta-purchase";
import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Payment received — Bookfront",
  description: "Thanks — your payment went through. Next, tell us your details.",
  robots: PRIVATE_ROBOTS,
};

type Search = Promise<{ session_id?: string | string[] }>;

/** Purchase for a paid session. Renders nothing, and nothing about the person. */
async function PaidPurchase({ searchParams }: { searchParams: Search }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" ? raw : "";
  const purchase = sessionId ? await purchaseForSession(sessionId) : null;
  if (!purchase) return null;
  return <PurchaseEvent eventId={purchase.eventId} value={purchase.value} />;
}

/** The button to the details form, carrying the checkout session so the details match the payment. */
async function DetailsLink({ searchParams }: { searchParams: Search }) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(raw) ? raw : "";
  return <DetailsButton href={sessionId ? `/onboarding?session_id=${sessionId}` : "/onboarding"} />;
}

export default function CheckoutSuccessPage({ searchParams }: { searchParams: Search }) {
  return (
    <PortalShell showRequest={false}>
      <div className="intake-wrap">
        <div className="pane intake-pane text-center">
          <div className="text-5xl mb-4">🎉</div>
          <SuccessMessage />
          <Suspense fallback={null}>
            <PaidPurchase searchParams={searchParams} />
          </Suspense>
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
    </PortalShell>
  );
}
