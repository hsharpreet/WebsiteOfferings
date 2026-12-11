"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MailingAddress } from "@/components/legal/MailingAddress";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";

/**
 * About + Contact. The form POSTs to /api/contact, which emails hello@bookfront.ca through Resend
 * (WEB-045). A hidden `website` field is the honeypot. Every other way to reach us is on /support.
 */
type Status = "idle" | "sending" | "sent" | "failed" | "tooMany";

export function AboutView() {
  const a = usePagesCopy().about;
  const [form, setForm] = useState({ name: "", reach: "", topic: 0, message: "", website: "" });
  const [error, setError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (!form.name.trim() || !form.message.trim()) {
      setError(true);
      return;
    }
    setError(false);
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, topic: a.topics[form.topic] ?? a.topics[0] }),
      });
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", reach: "", topic: 0, message: "", website: "" });
      } else {
        setStatus(res.status === 429 ? "tooMany" : "failed");
      }
    } catch {
      setStatus("failed");
    }
  }

  return (
    <PortalShell>
      <PageIntro title={a.title} lead={a.body[0]} />

      <section className="portal-section portal-spread">
        <div className="portal-included-wrap pane portal-about-body">
          {a.body.slice(1).map((para) => <p key={para}>{para}</p>)}
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-two-up">
          <div className="pane portal-list-pane">
            <h2 className="section-title">{a.visionTitle}</h2>
            {a.vision.map((para) => <p key={para} className="text-chrome">{para}</p>)}
          </div>
          <div className="pane portal-list-pane">
            <h2 className="section-title">{a.parentTitle}</h2>
            <p className="text-chrome">{a.parentBody}</p>
            <a href={PRICING.parentSite} target="_blank" rel="noopener" className="btn btn-glass mt-2">{a.parentCta} ↗</a>
          </div>
        </div>
      </section>

      <section id="contact" className="portal-section portal-spread">
        <div className="portal-two-up">
          <div className="pane portal-list-pane">
            <h2 className="section-title">{a.contactTitle}</h2>
            <p className="text-chrome mb-5">{a.contactLead}</p>
            <div className="portal-contact-buttons">
              <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">{a.bookCall}</a>
            </div>
            <p className="mt-4">
              <span className="text-chrome">{a.phoneLabel}: </span>
              <a href={PRICING.contactPhoneHref} className="home-link">{PRICING.contactPhoneDisplay}</a>
            </p>
            <p className="mt-2 text-chrome">
              <strong>{a.hoursLabel}: </strong>
              {a.hoursValue}
            </p>
            <MailingAddress prefix={`${a.addressLabel}: `} className="mt-2 text-chrome ah-small" />
            {/* Phone, email and help with a site all live on /support (WEB-033: one home per block). */}
            <p className="mt-4">
              <Link href="/support" className="home-link">{a.allWays} →</Link>
            </p>
          </div>

          <form className="pane portal-form" onSubmit={onSubmit} noValidate>
            <h2 className="section-title">{a.formTitle}</h2>
            <label>
              <span>{a.name}</span>
              <input className="intake-input" value={form.name} autoComplete="name"
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label>
              <span>{a.reach}</span>
              <input className="intake-input" value={form.reach} autoComplete="email"
                onChange={(e) => setForm((f) => ({ ...f, reach: e.target.value }))} />
            </label>
            <label>
              <span>{a.topic}</span>
              <select className="intake-input" value={form.topic}
                onChange={(e) => setForm((f) => ({ ...f, topic: Number(e.target.value) }))}>
                {a.topics.map((topic, i) => <option key={topic} value={i}>{topic}</option>)}
              </select>
            </label>
            <label>
              <span>{a.message}</span>
              <textarea className="intake-input" rows={5} value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
            </label>
            {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
              </label>
            </div>
            {error && <p className="portal-form-error" role="alert">{a.required}</p>}
            {(status === "failed" || status === "tooMany") && (
              <p className="portal-form-error" role="alert">{status === "tooMany" ? a.tooMany : a.failed}</p>
            )}
            {status === "sent" && <p className="text-chrome" role="status">{a.sent}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
              {status === "sending" ? a.sending : a.send}
            </button>
            <p className="text-chrome text-xs">{a.formNote}</p>
          </form>
        </div>
      </section>
    </PortalShell>
  );
}
