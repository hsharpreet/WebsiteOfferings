"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SlotPicker } from "@/components/demo-shop/SlotPicker";
import { demoApptCopy } from "@/lib/i18n/demo-shop";
import { useLocale } from "@/lib/i18n/context";
import { track } from "@/lib/analytics";

/** The 30-minute sample. Separate from the 15-minute call. The opt-in box starts empty. */
export function Appt30Form() {
  const router = useRouter();
  const locale = useLocale().locale;
  const copy = demoApptCopy[locale];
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
        body: JSON.stringify({ ...form, start: slot.iso, appointmentType: "appt_30", locale }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setError(copy.errors[json.error as keyof typeof copy.errors] ?? copy.errors.unavailable);
        if (json.error === "slot_taken") setSlot({ iso: "", label: "" });
        setState("idle");
        return;
      }
      track("demo_booking_30");
      router.push(`/d/${json.token}?new=1`);
    } catch {
      setError(copy.errors.unavailable);
      setState("idle");
    }
  };

  return (
    <section className="portal-section ds-appt-wrap">
      <form className="pane ds-card ds-appt" onSubmit={submit} noValidate>
        <p className="ds-demo-kicker">{copy.kicker}</p>
        <h2 className="ds-demo-title">{copy.title}</h2>
        <p className="ds-note">{copy.lead}</p>

        <div className="ds-host">
          <span className="ds-avatar" aria-hidden>B</span>
          <div>
            <p className="ds-shop">Bookfront Demo Shop</p>
            <h3 className="ds-service">{copy.service}</h3>
            <p className="ds-meta">{copy.meta}</p>
          </div>
        </div>

        <p className="ds-from403">{copy.from403}</p>

        <h3 className="ds-step-title"><span>1</span> {copy.stepTime}</h3>
        <SlotPicker
          value={slot.iso}
          onChange={(iso, label) => setSlot({ iso, label })}
          type="appt_30"
          locale={locale}
          labels={copy.picker}
        />

        <h3 className="ds-step-title"><span>2</span> {copy.stepDetails}</h3>
        <div className="ds-fields">
          <div className="intake-field">
            <label className="intake-label" htmlFor="ds30-name">{copy.name}</label>
            <input id="ds30-name" className="intake-input" type="text" autoComplete="name" required
              value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="intake-field">
            <label className="intake-label" htmlFor="ds30-phone">{copy.phone}</label>
            <input id="ds30-phone" className="intake-input" type="tel" inputMode="tel" autoComplete="tel" placeholder={copy.phonePh} required
              value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="intake-field">
            <label className="intake-label" htmlFor="ds30-email">{copy.email}</label>
            <input id="ds30-email" className="intake-input" type="email" autoComplete="email" required
              value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <input className="ds-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden
          value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />

        <label className="ds-consent" htmlFor="ds30-consent">
          <input id="ds30-consent" type="checkbox" checked={form.smsConsent}
            onChange={(e) => setForm((f) => ({ ...f, smsConsent: e.target.checked }))} />
          <span>{copy.consent}</span>
        </label>
        {!form.smsConsent && <p className="ds-note">{copy.tickNote}</p>}

        {error && <p className="onb-problems" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary ds-submit" disabled={!ready || state === "sending"}>
          {state === "sending" ? copy.booking : slot.label ? `${copy.book} ${slot.label}` : copy.pick}
        </button>
        <p className="ds-note">
          {copy.legalBefore} <Link href="/terms" className="underline">{copy.terms}</Link>,{" "}
          <Link href="/privacy" className="underline">{copy.privacy}</Link> {locale === "en" ? "and" : locale === "fr" ? "et" : "y"}{" "}
          <Link href="/messaging" className="underline">{copy.messaging}</Link>
          {copy.legalAfter}
        </p>
      </form>
    </section>
  );
}
