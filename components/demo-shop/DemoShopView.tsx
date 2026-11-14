"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SlotPicker } from "@/components/demo-shop/SlotPicker";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { DEMO_SHOP, DEMO_SMS_CONSENT } from "@/lib/demo-shop/reminders";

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

const STEPS = [
  { title: "Pick a time", body: "The open times come straight from Harpreet's calendar." },
  { title: "Get the texts", body: "A confirmation right away, then reminders 7 days, 3 days and 1 day before." },
  { title: "Confirm, move or cancel", body: "One tap from the text. Cancel, and the reminders stop." },
];

export function DemoShopView() {
  const router = useRouter();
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
      router.push(`/d/${json.token}?new=1`);
    } catch {
      setError(ERRORS.unavailable);
      setState("idle");
    }
  };

  return (
    <PortalShell>
      <PageIntro
        eyebrow="Live demo"
        title="Book a real call. Get the real texts."
        lead="This is the booking your clients would use. Book a free 15-minute call with our founder and see every text a client gets: the confirmation, the reminders, and the one-tap confirm, move or cancel."
      />

      <section className="portal-section portal-spread">
        <div className="pane portal-demo-steps">
          <h2 className="portal-demo-steps-title">How this demo works</h2>
          <ol>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="portal-demo-step-num" aria-hidden>{i + 1}</span>
                <span><strong>{step.title}.</strong> {step.body}</span>
              </li>
            ))}
          </ol>
        </div>

        <form className="pane ds-card" onSubmit={submit} noValidate>
          <div className="ds-host">
            <span className="ds-avatar" aria-hidden>H</span>
            <div>
              <p className="ds-shop">{DEMO_SHOP.name}</p>
              <h2 className="ds-service">{DEMO_SHOP.service} with {DEMO_SHOP.host}</h2>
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
      </section>
    </PortalShell>
  );
}
