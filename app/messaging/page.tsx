import type { Metadata } from "next";
import Link from "next/link";
import { PRICING } from "@/lib/pricing";
import { BOOKFRONT_SMS_OPT_IN, goLiveSms, requestReceivedSms } from "@/lib/sms-templates";

/**
 * SMS program terms + opt-in proof for the Bookfront toll-free number (Twilio / carrier review).
 * The number is used only for Bookfront's own texts to people who sign up on bookfront.ca, sent by
 * Tru Agentic AI Inc. Shops' booking texts come from each shop's own number, never this one
 * (rejection 30474/30506, docs/19). Shows the exact opt-in box from the sign-up form so a reviewer
 * can see the consent capture at this URL. Kept in English: it is the carrier-facing disclosure.
 */
export const metadata: Metadata = {
  title: "Messaging terms — Bookfront",
  description:
    "Bookfront sign-up text messages, sent by Tru Agentic AI Inc.: how to opt in, what we send, frequency, rates, and how to stop.",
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
        <p className="portal-eyebrow">Updated 4 November 2026</p>
        <h1 className="display text-3xl text-ice mb-6">Messaging terms</h1>

        <section className="legal-section">
          <h2>Who sends these texts</h2>
          <p>
            <strong>Bookfront</strong> is a service of <strong>{PRICING.legalName}</strong>, a Canadian
            corporation based in Alberta. Bookfront texts are sent from our toll-free number{" "}
            <strong>{PRICING.phoneDisplay}</strong>, and every message starts with &ldquo;Bookfront:&rdquo;.
            This number sends only Bookfront&rsquo;s own messages to people who signed up with us.
            Questions: {PRICING.email} or {PRICING.phoneDisplay}.
          </p>
        </section>

        <section className="legal-section">
          <h2>What we send</h2>
          <p>
            Service messages about your own Bookfront sign-up: that we received your request, a reminder if
            we still need your services or hours to build your site, a notice when your website or AI phone
            line goes live, and a notice when a change you asked for is done. We do not send marketing
            messages. For example:
          </p>
          <ul className="mt-2 grid list-disc gap-2 pl-5">
            <li>{requestReceivedSms({ businessName: "Northline Barbers" })}</li>
            <li>{goLiveSms({ businessName: "Northline Barbers", url: "https://northline.bookfront.ca" })}</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>How you opt in</h2>
          <p>
            When you sign up at{" "}
            <Link href="/request" className="text-ice underline">bookfront.ca/request</Link>, you enter your
            name, email and mobile number. Below the phone number is an{" "}
            <strong>optional checkbox that is not ticked by default</strong>. You receive texts only if you
            tick it. You can sign up without ticking it. This is the exact checkbox:
          </p>
          <div className="pane mt-3 p-4" aria-label="Example of the opt-in checkbox on the sign-up form">
            <p className="m-0 mb-2 text-xs uppercase tracking-widest text-chrome">On the sign-up form</p>
            <label className="flex items-start gap-3 text-sm text-chrome">
              <input type="checkbox" disabled checked={false} readOnly aria-label="Not ticked" className="sms-optin-box" />
              <span>
                {BOOKFRONT_SMS_OPT_IN} Terms · Privacy · Messaging
              </span>
            </label>
          </div>
          <p className="mt-3">
            Screenshot of the sign-up form as a new visitor sees it, with the box not ticked:{" "}
            <a href="/twilio/sms-opt-in-unticked.png" className="text-ice underline">
              bookfront.ca/twilio/sms-opt-in-unticked.png
            </a>
          </p>
          <p className="mt-3">
            If you previously replied STOP, you can opt back in by texting <strong>START</strong> to{" "}
            {PRICING.phoneDisplay}.
          </p>
        </section>

        <section className="legal-section">
          <h2>Message frequency and rates</h2>
          <p>
            Message frequency varies: usually 2 to 5 texts while we build your site, then only when something
            changes on your account. <strong>Message and data rates may apply.</strong>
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

        <section className="legal-section">
          <h2>Texts from businesses that use Bookfront</h2>
          <p>
            A business with a Bookfront website may text its own clients about their appointments. Those texts
            come from that business&rsquo;s own number, start with that business&rsquo;s name, and follow the
            opt-in on its booking page. They are never sent from {PRICING.phoneDisplay}.
          </p>
        </section>

        <p className="mt-8">
          <Link href="/" className="text-ice underline">Back to Bookfront</Link>
        </p>
      </main>
    </>
  );
}
