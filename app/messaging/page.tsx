import type { Metadata } from "next";
import Link from "next/link";
import { PRICING } from "@/lib/pricing";

/**
 * SMS program terms + opt-in proof for the Bookfront toll-free number (Twilio / carrier review).
 * One named sender throughout: Bookfront, a service of Tru Agentic AI Inc. — the business on the
 * toll-free verification. Shows the exact opt-in checkbox from the booking form so a reviewer
 * can see the consent capture at this URL. Kept in English: it is the carrier-facing disclosure.
 */
export const metadata: Metadata = {
  title: "Messaging terms — Bookfront",
  description:
    "Bookfront appointment text messages, sent by Tru Agentic AI Inc.: how to opt in, what we send, frequency, rates, and how to stop.",
};

export default function MessagingPage() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "-8%", left: "10%" }} />
        <div className="glow glow-blue" style={{ top: "40%", right: "0" }} />
      </div>
      <header className="portal-nav">
        <Link href="/" className="display text-xl text-ice">Bookfront</Link>
        <a href={PRICING.phoneHref} className="text-sm text-ice">{PRICING.phoneDisplay}</a>
      </header>

      <main className="legal-wrap">
        <p className="portal-eyebrow">Updated 29 October 2026</p>
        <h1 className="display text-3xl text-ice mb-6">Messaging terms</h1>

        <section className="legal-section">
          <h2>Who sends these texts</h2>
          <p>
            <strong>Bookfront</strong> is a service of <strong>{PRICING.legalName}</strong>, a Canadian
            corporation based in Alberta. Bookfront appointment alerts are sent from our toll-free number{" "}
            <strong>{PRICING.phoneDisplay}</strong>, and every message starts with &ldquo;Bookfront:&rdquo;.
            Questions: {PRICING.email} or {PRICING.phoneDisplay}.
          </p>
        </section>

        <section className="legal-section">
          <h2>What we send</h2>
          <p>
            Transactional messages about an appointment you booked through a Bookfront booking page: a
            booking confirmation, a reminder the day before and the morning of your visit, and a notice if
            your appointment is rescheduled or cancelled. We do not send marketing messages.
          </p>
        </section>

        <section className="legal-section">
          <h2>How you opt in</h2>
          <p>
            When you book on a Bookfront booking page, you enter your name and mobile number. Below them is
            an <strong>optional checkbox that is not ticked by default</strong>. You receive texts only if you
            tick it. You can book without ticking it. This is the exact checkbox:
          </p>
          <div className="pane mt-3 p-4" aria-label="Example of the opt-in checkbox on the booking form">
            <p className="m-0 mb-2 text-xs uppercase tracking-widest text-chrome">On the booking form</p>
            <label className="flex items-start gap-3 text-sm text-chrome">
              <input type="checkbox" disabled className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Text me appointment confirmations and reminders from Bookfront ({PRICING.legalName}). Msg
                frequency varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help.
                Optional — you can book without it. Terms · Privacy · Messaging
              </span>
            </label>
          </div>
          <p className="mt-3">
            If you previously replied STOP, you can opt back in by texting <strong>START</strong> to{" "}
            {PRICING.phoneDisplay}.
          </p>
        </section>

        <section className="legal-section">
          <h2>Message frequency and rates</h2>
          <p>
            Message frequency varies with your bookings: usually a confirmation and one or two reminders per
            appointment. <strong>Message and data rates may apply.</strong>
          </p>
        </section>

        <section className="legal-section">
          <h2>Keywords: stop, start, help</h2>
          <p>
            Reply <strong>STOP</strong> (or STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT) at any time to stop all
            texts. You will get one message confirming you are unsubscribed and nothing after that. Reply{" "}
            <strong>START</strong> to opt back in. Reply <strong>HELP</strong> for help, or contact{" "}
            {PRICING.email} / {PRICING.phoneDisplay}. Carriers are not liable for delayed or undelivered
            messages.
          </p>
        </section>

        <section className="legal-section">
          <h2>Your privacy</h2>
          <p>
            No mobile information will be shared with third parties or affiliates for marketing or
            promotional purposes. Text-message opt-in data and consent will not be shared with any third
            party. See our <Link href="/privacy" className="text-ice underline">Privacy policy</Link> and{" "}
            <Link href="/terms" className="text-ice underline">Terms</Link>.
          </p>
        </section>

        <p className="mt-8">
          <Link href="/" className="text-ice underline">Back to Bookfront</Link>
        </p>
      </main>
    </>
  );
}
