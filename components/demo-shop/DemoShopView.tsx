"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Appt30Form } from "@/components/demo-shop/Appt30Form";
import { SlotPicker } from "@/components/demo-shop/SlotPicker";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { DEMO_SHOP, DEMO_SMS_CONSENT } from "@/lib/demo-shop/reminders";
import { demoPageIntro } from "@/lib/i18n/demo-shop";
import { useLocale } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";
import { track } from "@/lib/analytics";

/**
 * The Bookfront demo shop: a visitor books a real 15-minute call with Harpreet and gets the same
 * texts a shop's clients would get. The booking lands on Harpreet's calendar.
 */

const ERRORS: Record<string, string> = {
  slot_taken: "That time was just taken. Please pick another.",
  too_many: "This number already has calls booked. Use the link in your text to change one, or email hello@bookfront.ca.",
  invalid: "Please check your name, mobile number and email.",
  unavailable: "Booking is not available right now. Please try again in a minute, or email hello@bookfront.ca.",
};

const TEXT_STEPS = [
  "Pick a time. The open times come straight from Harpreet's calendar.",
  "Get a confirmation text right away, then reminders 7 days, 3 days and 1 day before.",
  "Confirm, move or cancel with one tap from the text. Cancel, and the reminders stop.",
];

const CALL_STEPS = [
  "It answers right away on the hours you choose, and says it is an automated assistant.",
  "Ask it anything: prices, what is included, how long a website takes.",
  "Ask it to book you a free 15-minute call. It finds an open time and books it while you are on the line.",
  "You get the calendar invite by email, the same as booking here.",
];

const CALL_TRY = ["“What does a website cost?”", "“What time is it there?”", "“Book me a call for Tuesday evening.”", "“Can it answer in French?”"];

export function DemoShopView() {
  const router = useRouter();
  const intro = demoPageIntro[useLocale().locale];
  const [slot, setSlot] = useState({ iso: "", label: "" });
  const [form, setForm] = useState({ name: "", phone: "", email: "", smsConsent: false, website: "" });
  const [state, setState] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState("");

  const ready = slot.iso !== "" && form.name.trim().length > 1 && form.phone.replace(/\D/g, "").length >= 10 && /\S+@\S+\.\S+/.test(form.email);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || state === "sending") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/demo-shop/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, start: slot.iso }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setError(ERRORS[json.error ?? ""] ?? ERRORS.unavailable);
        if (json.error === "slot_taken") setSlot({ iso: "", label: "" });
        setState("idle");
        return;
      }
      track("demo_booking");
      router.push(`/d/${json.token}?new=1`);
    } catch {
      setError(ERRORS.unavailable);
      setState("idle");
    }
  };

  return (
    <PortalShell demoShop>
      <PageIntro title={intro.title} lead={intro.lead} />

      <section className="portal-section portal-spread ds-duo">
        <form className="pane ds-card" onSubmit={submit} noValidate>
          <p className="ds-demo-kicker">Demo 1 · Text reminders</p>
          <h2 className="ds-demo-title">Book a call, get the texts</h2>
          <ol className="ds-expect">
            {TEXT_STEPS.map((step) => <li key={step}>{step}</li>)}
          </ol>

          <div className="ds-host">
            <span className="ds-avatar" aria-hidden>H</span>
            <div>
              <p className="ds-shop">{DEMO_SHOP.name}</p>
              <h3 className="ds-service">{DEMO_SHOP.service} with {DEMO_SHOP.host}</h3>
              <p className="ds-meta">{DEMO_SHOP.hostTitle} · {DEMO_SHOP.durationMin} minutes · Google Meet · Free</p>
            </div>
          </div>

          <h3 className="ds-step-title"><span>1</span> Pick a time</h3>
          <SlotPicker value={slot.iso} onChange={(iso, label) => setSlot({ iso, label })} />

          <h3 className="ds-step-title"><span>2</span> Your details</h3>
          <div className="ds-fields">
            <div className="intake-field">
              <label className="intake-label" htmlFor="ds-name">Name</label>
              <input id="ds-name" className="intake-input" type="text" autoComplete="name" required
                value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="intake-field">
              <label className="intake-label" htmlFor="ds-phone">Mobile number (Canada or US)</label>
              <input id="ds-phone" className="intake-input" type="tel" inputMode="tel" autoComplete="tel" placeholder="(403) 555-0123" required
                value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="intake-field">
              <label className="intake-label" htmlFor="ds-email">Email (for the calendar invite)</label>
              <input id="ds-email" className="intake-input" type="email" autoComplete="email" required
                value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          {/* Hidden from people; scripts that fill every field give themselves away. */}
          <input className="ds-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden
            value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />

          <label className="ds-consent" htmlFor="ds-consent">
            <input id="ds-consent" type="checkbox" checked={form.smsConsent}
              onChange={(e) => setForm((f) => ({ ...f, smsConsent: e.target.checked }))} />
            <span>{DEMO_SMS_CONSENT}</span>
          </label>
          {!form.smsConsent && (
            <p className="ds-note">Tick the box to see the texts. That is the point of this demo.</p>
          )}

          {error && <p className="onb-problems" role="alert">{error}</p>}

          <button type="submit" className="btn btn-primary ds-submit" disabled={!ready || state === "sending"}>
            {state === "sending" ? "Booking…" : slot.label ? `Book ${slot.label}` : "Pick a time to book"}
          </button>
          <p className="ds-note">
            This books a real call. By booking you agree to our <Link href="/terms" className="underline">Terms</Link>,{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link> and <Link href="/messaging" className="underline">Messaging terms</Link>.
          </p>
        </form>

        <div className="pane ds-card ds-call">
          <p className="ds-demo-kicker">Demo 2 · Custom AI Receptionist</p>
          <h2 className="ds-demo-title">Call it, and hear it answer</h2>
          <p className="ds-meta">Our own phone line is answered by the same Custom AI Receptionist we set up for businesses.</p>
          <a href={PRICING.phoneHref} className="ds-phone" data-track="demo_call">
            <span aria-hidden>📞</span> {PRICING.phoneDisplay}
          </a>
          <p className="ds-note">Toll-free in Canada and the US. Tap to call on a phone.</p>

          <h3 className="ds-step-title">What to expect</h3>
          <ol className="ds-expect">
            {CALL_STEPS.map((step) => <li key={step}>{step}</li>)}
          </ol>

          <h3 className="ds-step-title">Things to try</h3>
          <ul className="ds-try">
            {CALL_TRY.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <p className="ds-note">Calls are recorded and transcribed so we can improve the assistant. A call it books is a real call with {DEMO_SHOP.host}.</p>
        </div>
      </section>

      <Appt30Form />

      <section className="portal-section">
        <p className="ds-personal">
          Want a demo for your own business, or have a special request? Email{" "}
          <a href={`mailto:${PRICING.email}`}>{PRICING.email}</a> and we will set it up with you.
        </p>
      </section>
    </PortalShell>
  );
}
