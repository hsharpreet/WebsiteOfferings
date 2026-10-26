import type { Metadata } from "next";
import Link from "next/link";
import { PRICING } from "@/lib/pricing";

/**
 * SMS / text-messaging program terms. Public page used as the opt-in policy proof for toll-free
 * SMS verification (Twilio / carriers) and linked from the booking form, Privacy and the footer.
 * Kept in English — it's the compliance disclosure a carrier reviewer reads.
 */
export const metadata: Metadata = {
  title: "Messaging terms — Bookfront",
  description: "How Bookfront booking text messages work: opt-in, message types, frequency, rates, and how to stop.",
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
        <p className="portal-eyebrow">Updated 25 October 2026</p>
        <h1 className="display text-3xl text-ice mb-6">Messaging terms</h1>

        <section className="legal-section">
          <h2>Booking text messages</h2>
          <p>
            Businesses built on Bookfront send text messages about your appointment when you book online:
            a booking confirmation, a reminder the day before and the morning of your visit, and a
            confirmation if you reschedule or cancel. These are service messages about a visit you asked
            for — they are not marketing.
          </p>
        </section>

        <section className="legal-section">
          <h2>How you opt in</h2>
          <p>
            You opt in by entering your mobile number when you book an appointment on a business&apos;s
            Bookfront website. A note at booking tells you that you will receive appointment text messages
            at that number, so giving your number to book is your consent. Consent to receive texts is not
            a condition of any purchase.
          </p>
        </section>

        <section className="legal-section">
          <h2>Message frequency and rates</h2>
          <p>
            Message frequency depends on your bookings — typically a confirmation and one or two reminders
            per appointment. <strong>Message and data rates may apply</strong>, depending on your mobile plan.
          </p>
        </section>

        <section className="legal-section">
          <h2>How to stop or get help</h2>
          <p>
            Reply <strong>STOP</strong> to any message to stop receiving texts, or <strong>HELP</strong> for
            help. You can also contact us at hello@bookfront.ca or {PRICING.phoneDisplay}. After you reply
            STOP, you will get one message confirming you have been unsubscribed, and no further texts unless
            you opt in again.
          </p>
        </section>

        <section className="legal-section">
          <h2>Your privacy</h2>
          <p>
            We do not sell your mobile number or share it for marketing. No mobile information is shared with
            third parties or affiliates for marketing or promotional purposes. See our{" "}
            <Link href="/privacy" className="text-ice underline">Privacy Policy</Link> and{" "}
            <Link href="/terms" className="text-ice underline">Terms</Link> for how we handle your information.
          </p>
        </section>

        <p className="mt-8">
          <Link href="/" className="text-ice underline">Back to Bookfront</Link>
        </p>
      </main>
    </>
  );
}
