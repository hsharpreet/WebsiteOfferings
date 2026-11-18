"use client";

import { useState, type FormEvent } from "react";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";

/**
 * About + Contact. The form opens the visitor's email app with the message filled in
 * (mailto) — no backend needed today. Swap to Resend or the n8n webhook later; the fields stay
 * the same. "Text us" appears only once inbound texts are actually read (PRICING.textUsEnabled).
 */
export function AboutView() {
  const a = usePagesCopy().about;
  const [form, setForm] = useState({ name: "", reach: "", topic: 0, message: "" });
  const [error, setError] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setError(true);
      return;
    }
    setError(false);
    const subject = `${a.topics[form.topic] ?? a.topics[0]} — ${form.name}`;
    const body = `${form.message}\n\n${form.name}${form.reach ? `\n${form.reach}` : ""}`;
    window.location.href = `mailto:${PRICING.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <PortalShell>
      <PageIntro eyebrow={a.eyebrow} title={a.title} lead={a.body[0]} />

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
              <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">📅 {a.bookCall}</a>
              <a href={`mailto:${PRICING.email}`} className="btn btn-glass">✉️ {a.email}</a>
              {PRICING.aiLineLive && (
                <a href={PRICING.phoneHref} className="btn btn-glass">📞 {a.call} · {PRICING.phoneDisplay}</a>
              )}
              {PRICING.textUsEnabled && (
                <a href={PRICING.smsHref} className="btn btn-glass">💬 {a.text}</a>
              )}
            </div>
            {!PRICING.aiLineLive && (
              <p className="text-chrome text-sm mt-4">{a.phoneNote} {PRICING.phoneDisplay}</p>
            )}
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
            {error && <p className="portal-form-error" role="alert">{a.required}</p>}
            <button type="submit" className="btn btn-primary w-full">{a.send}</button>
            <p className="text-chrome text-xs">{a.formNote}</p>
          </form>
        </div>
      </section>
    </PortalShell>
  );
}
