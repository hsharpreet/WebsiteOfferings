"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { EXTRAS, PRICING, money } from "@/lib/pricing";

/**
 * Support: where a customer goes for help with their site, their bill or their AI receptionist.
 * This is the support link on Stripe receipts and the checkout page. English for now.
 */
export function SupportView() {
  return (
    <PortalShell>
      <PageIntro
        eyebrow="Support"
        title="How can we help?"
        lead="Email is the fastest way to reach us. We reply within one business day, Monday to Friday, Alberta time."
      />

      <section className="portal-section portal-spread">
        <div className="support-grid">
          <div className="pane support-card">
            <h2>Contact us</h2>
            <ul>
              <li>Email: <a href={`mailto:${PRICING.email}`}>{PRICING.email}</a></li>
              <li>Phone: <a href={PRICING.phoneHref}>{PRICING.phoneDisplay}</a>. Our AI assistant answers day and night, takes a message and can book you a call.</li>
              <li>Talk to a person: book a free 15-minute call.</li>
            </ul>
            <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Book a 15-minute call</a>
          </div>

          <div className="pane support-card">
            <h2>Change something on your website</h2>
            <p>
              Email us what you would like changed: hours, prices, photos, staff, wording. Two change requests a month are
              included; more are {money(EXTRAS.extraRevision)} each. Most changes are done within two business days.
            </p>
            <a href={`mailto:${PRICING.email}?subject=${encodeURIComponent("Change request for my website")}`} className="btn btn-glass">Email a change request</a>
          </div>

          <div className="pane support-card">
            <h2>Billing, receipts and refunds</h2>
            <p>
              Stripe emails a receipt for every payment to the address you signed up with. To update your card, get a copy of an
              invoice or ask about a charge, email us from that address. Your first paid monthly fee is refundable for{" "}
              {EXTRAS.guaranteeDays} days; the details are in our <Link href="/refund">refund policy</Link>.
            </p>
          </div>

          <div className="pane support-card">
            <h2>Cancel or pause</h2>
            <p>
              There is no contract. Email <a href={`mailto:${PRICING.email}?subject=${encodeURIComponent("Cancel my plan")}`}>{PRICING.email}</a> from
              the address you signed up with, and we stop your plan at the end of the month you have paid for. See
              the <Link href="/terms">Terms</Link>.
            </p>
          </div>

          <div className="pane support-card">
            <h2>AI receptionist</h2>
            <p>
              To change what your AI receptionist says, its hours, or where messages go, email us. If calls are not being
              answered, email us with the time of the call and the number you called from, and we look at it the same business day.
            </p>
          </div>

          <div className="pane support-card">
            <h2>Texts from Bookfront</h2>
            <p>
              Reply STOP to any text to stop them, or HELP for help. What we send and when is on
              our <Link href="/messaging">Messaging</Link> page, and how we handle your information is in
              our <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
