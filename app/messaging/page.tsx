import type { Metadata } from "next";
import Link from "next/link";
import { PRICING } from "@/lib/pricing";
import { LegalLine } from "@/components/legal/PlainShell";
import {
  BOOKFRONT_HELP_REPLY,
  BOOKFRONT_OPT_IN_CONFIRMATION,
  BOOKFRONT_SMS_OPT_IN,
  BOOKFRONT_STOP_REPLY,
  detailsNeededSms,
  goLiveSms,
  requestReceivedSms,
} from "@/lib/sms-templates";

/**
 * SMS program terms + opt-in proof for the Bookfront toll-free number (Twilio / carrier review).
 * The number is used only for Bookfront's own texts to people who sign up on bookfront.ca, sent by
 * Tru Agentic AI Inc. Never on behalf of other businesses (rejections 30474/30506/30508, docs/19).
 * Opt-in proof is a real screenshot of /sms-updates plus a link to it: no mock checkbox here, since a
 * disabled box reads as ticked to reviewers. Kept in English: it is the carrier-facing disclosure.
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
        <p className="portal-eyebrow">Updated 10 November 2026</p>
        <h1 className="display text-3xl text-ice mb-6">Messaging terms</h1>

        <section className="legal-section">
          <h2>Who sends these texts</h2>
          <p>
            <strong>Bookfront</strong> is operated by <strong>{PRICING.legalName}</strong>, a federally
            incorporated Canadian corporation (BN {PRICING.businessNumber}). Bookfront texts are sent from
            our toll-free number <strong>{PRICING.phoneDisplay}</strong>, and every message starts with
            &ldquo;Bookfront:&rdquo;.
          </p>
          <p className="mt-3">
            <strong>
              This number sends only Bookfront&rsquo;s own account notifications. Bookfront never texts on
              behalf of other businesses.
            </strong>{" "}
            Questions: {PRICING.email} or {PRICING.phoneDisplay}.
          </p>
        </section>

        <section className="legal-section">
          <h2>What we send</h2>
          <p>
            Account notifications about your own Bookfront website request: that we received it, a reminder
            if we still need your services and hours, and a notice when your website goes live. We do not send
            marketing messages. The messages are:
          </p>
          <ul className="mt-2 grid list-disc gap-2 pl-5">
            <li>{requestReceivedSms({ firstName: "Jordan" })}</li>
            <li>{detailsNeededSms({ url: "https://bookfront.ca/onboarding" })}</li>
            <li>{goLiveSms()}</li>
          </ul>
          <p className="mt-3">
            After you opt in: &ldquo;{BOOKFRONT_OPT_IN_CONFIRMATION}&rdquo; Reply to HELP: &ldquo;
            {BOOKFRONT_HELP_REPLY}&rdquo; Reply to STOP: &ldquo;{BOOKFRONT_STOP_REPLY}&rdquo;
          </p>
        </section>

        <section className="legal-section">
          <h2>How you opt in</h2>
          <p>
            You opt in on our sign-up page,{" "}
            <Link href="/sms-updates" className="text-ice underline">bookfront.ca/sms-updates</Link>, where you
            enter your name, email and mobile number. Below the phone number is{" "}
            <strong>one optional checkbox that is empty by default</strong>. You get texts only if you tick it,
            and you can send your request without ticking it. The same box appears next to the phone number on{" "}
            <Link href="/request" className="text-ice underline">bookfront.ca/request</Link>. The checkbox reads:
          </p>
          <blockquote className="mt-3 border-l-2 border-white/40 pl-4 text-sm">
            &ldquo;{BOOKFRONT_SMS_OPT_IN}&rdquo; Terms · Privacy
          </blockquote>
          <p className="mt-3">
            Screenshot of bookfront.ca/sms-updates as a new visitor sees it, with the box empty:
          </p>
          <a href="/twilio/sms-opt-in-unticked.png" className="mt-2 block">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size, uncropped proof image */}
            <img
              src="/twilio/sms-opt-in-unticked.png"
              alt="The bookfront.ca/sms-updates page in a browser: Bookfront logo, name, email and mobile phone fields, an empty optional SMS checkbox, and a Send request button."
              className="block h-auto w-full rounded-lg border border-white/20 bg-white"
            />
          </a>
          <p className="mt-2 text-sm">
            Full size:{" "}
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

        <p className="mt-8">
          <Link href="/" className="text-ice underline">Back to Bookfront</Link>
        </p>
        <p className="mt-6 text-sm text-chrome">
          <LegalLine />
        </p>
      </main>
    </>
  );
}
