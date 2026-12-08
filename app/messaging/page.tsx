import { DEMO_SMS_CONSENT, bookedText, reminderText } from "@/lib/demo-shop/reminders";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BOOKING_SMS_HELP_REPLY,
  BOOKING_SMS_NUMBER,
  BOOKING_SMS_SAMPLES,
  BOOKING_SMS_STOP_REPLY,
  bookingSmsConsentText,
} from "@/lib/booking/sms-consent";
import { PRICING } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { SmsLegalLine } from "@/components/booking/SmsLegalLine";
import { LegalLine } from "@/components/legal/LegalLine";
import { MailingAddress } from "@/components/legal/MailingAddress";
import { BookingOptInShotAuto, MessagingNumbers } from "@/components/legal/MessagingNumbers";
import { TextsReplay } from "@/components/after-hours/TextsReplay";
import { PortalShell } from "@/components/portal/PortalShell";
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
 * Tru Agentic AI Inc. The 855 covers only Bookfront's own account texts (docs/19); the "Booking texts"
 * section covers the second toll-free number for opted-in shop customers (docs/19b).
 * Opt-in proof is a real screenshot of /request step 2 (Contact) plus a link to it: no mock checkbox,
 * since a disabled box reads as ticked to reviewers. Kept in English: it is the carrier-facing disclosure.
 */
/** A sample booking, so the page shows the texts word for word. */
const DEMO_SAMPLE = { firstName: "Jordan", when: "Mon, Nov 30 at 5:00 PM", url: "bookfront.ca/b/x7k2p", confirmed: false };

export const metadata: Metadata = pageMetadata("/messaging");

export default function MessagingPage() {
  return (
    <PortalShell>
      <div className="legal-wrap">
        <p className="portal-eyebrow">Updated 27 November 2026</p>
        <h1 className="display portal-page-title">Messaging terms</h1>
      </div>

      <TextsReplay />

      <div className="legal-wrap legal-wrap-cont">
        <MessagingNumbers accountNumber={PRICING.phoneDisplay} bookingNumber={BOOKING_SMS_NUMBER} />

        <section className="legal-section" id="account-texts">
          <h2>Who sends these texts</h2>
          <p>
            <strong>Bookfront</strong> is operated by <strong>{PRICING.legalName}</strong>, a federally
            incorporated Canadian corporation (BN {PRICING.businessNumber}). Bookfront texts are sent from
            our toll-free number <strong>{PRICING.phoneDisplay}</strong>, and every message starts with
            &ldquo;Bookfront:&rdquo;.
          </p>
          <MailingAddress prefix="Mailing address: " className="mt-3" />
          <p className="mt-3">
            <strong>
              The {PRICING.phoneDisplay} number covers only Bookfront&rsquo;s own account texts, listed in the
              sections below.
            </strong>{" "}
            Texts about a booking at a shop that uses Bookfront come from a separate Bookfront booking
            number, described in{" "}
            <a href="#booking-texts" className="text-ice underline">Booking texts</a>. Questions:{" "}
            {PRICING.email} or {PRICING.phoneDisplay}.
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
            You opt in on step 2 (Contact) of our sign-up form,{" "}
            <Link href="/request" className="text-ice underline">bookfront.ca/request</Link>. After you choose a
            plan, you enter your name, business name, email and mobile number. Right below the mobile number is{" "}
            <strong>one optional checkbox that is empty by default</strong>. You get texts only if you tick it,
            and you can finish signing up without ticking it. The checkbox reads:
          </p>
          <blockquote className="mt-3 border-l-2 border-[var(--frost-edge)] pl-4 text-sm">
            &ldquo;{BOOKFRONT_SMS_OPT_IN}&rdquo; Terms · Privacy · Messaging
          </blockquote>
          <p className="mt-3">
            Screenshot of step 2 (Contact) on bookfront.ca/request, light theme, with the box empty:
          </p>
          <a href="/twilio/sms-opt-in-unticked.png" className="mt-2 block">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size, uncropped proof image */}
            <img
              src="/twilio/sms-opt-in-unticked.png"
              alt="Step 2 (Contact) of the bookfront.ca/request sign-up form, light theme: name, business name, email and mobile phone fields, an empty optional SMS checkbox below the phone number, and a Review and pay button."
              className="block h-auto w-full rounded-lg border border-[var(--frost-edge)] bg-white"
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
          <h2>Texts about a call you book with us</h2>
          <p>
            If you book a free 15-minute call with us at{" "}
            <Link href="/demo-shop" className="text-ice underline">bookfront.ca/demo-shop</Link> and tick the
            optional, empty-by-default checkbox on that call, we text you about that call only: a confirmation,
            reminders 7 days, 3 days and 1 day before, and a notice if you move or cancel it. Up to 6 texts for
            one booking. Cancelling the call stops the reminders. The 30-minute sample appointment on the same
            page uses our 403 number, not this toll-free number. The checkbox on the free call reads:
          </p>
          <blockquote className="mt-3 border-l-2 border-[var(--frost-edge)] pl-4 text-sm">&ldquo;{DEMO_SMS_CONSENT}&rdquo;</blockquote>
          <ul className="mt-3 grid list-disc gap-2 pl-5">
            <li>{bookedText(DEMO_SAMPLE)}</li>
            <li>{reminderText("3d", DEMO_SAMPLE)}</li>
            <li>{reminderText("1d", { ...DEMO_SAMPLE, confirmed: true })}</li>
          </ul>
        </section>

        <section className="legal-section" id="booking-texts">
          <h2>Booking texts (Bookfront booking number)</h2>
          <p>
            <strong>Who sends them:</strong> Bookfront, a service of <strong>{PRICING.legalName}</strong>,
            from a separate toll-free number{BOOKING_SMS_NUMBER ? <> (<strong>{BOOKING_SMS_NUMBER}</strong>)</> : null}. This
            is not the {PRICING.phoneDisplay} number above. Every message starts with &ldquo;Bookfront for&rdquo;
            and the shop&rsquo;s name.
          </p>
          <MailingAddress prefix="Mailing address: " className="mt-3" />
          <p className="mt-3">
            <strong>Who gets them:</strong> only customers of a shop that books through Bookfront, and only
            if they tick the optional box on that shop&rsquo;s Bookfront booking page (<code>bookfront.ca/book/&lt;shop&gt;</code>).
            The box is empty by default, sits next to the mobile number, and booking works without it.
            It reads:
          </p>
          <blockquote className="mt-3 border-l-2 border-[var(--frost-edge)] pl-4 text-sm">
            &ldquo;{bookingSmsConsentText("en", "<Shop>")}&rdquo;
          </blockquote>
          <p className="mt-2 text-sm">Directly under the box, the form also shows:</p>
          <blockquote className="mt-2 border-l-2 border-[var(--frost-edge)] pl-4 text-sm">
            <SmsLegalLine locale="en" className="m-0 text-sm" />
          </blockquote>
          <p className="mt-3">
            <strong>What they are:</strong> a confirmation when you book, a notice if the appointment is
            moved or cancelled, reminders before it, and a link to change or cancel it. Booking texts are
            never marketing. Samples:
          </p>
          <ul className="mt-2 grid list-disc gap-2 pl-5">
            {BOOKING_SMS_SAMPLES.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mt-3">
            <strong>Keywords:</strong> reply <strong>STOP</strong> to stop all Bookfront booking texts: &ldquo;
            {BOOKING_SMS_STOP_REPLY}&rdquo; Reply <strong>HELP</strong>: &ldquo;{BOOKING_SMS_HELP_REPLY}&rdquo;
            Reply <strong>START</strong> to opt back in. <strong>Frequency:</strong> usually 1 to 4 texts per
            booking. <strong>Rates:</strong> message and data rates may apply. Opt-in data and consent are
            never shared with third parties or affiliates for marketing.
          </p>
          <BookingOptInShotAuto />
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
      </div>
    </PortalShell>
  );
}
