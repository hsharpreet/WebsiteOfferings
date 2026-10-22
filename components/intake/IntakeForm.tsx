"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { money, PRICING, computeQuote, type Delivery, type Quote } from "@/lib/pricing";

// ── Types ──────────────────────────────────────────────────────────
// The paid intake collects only what we need to sign the shop up and charge them.
// Services, team and hours are gathered after payment, in the onboarding form (ADR 0011).
interface IntakeData {
  businessType: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  instagram: string;
  addons: string[];
  delivery: Delivery;
  referrer: string;
  promoCode: string;
}

const BUSINESS_TYPES = [
  { id: "barbershop", label: "Barbershop", icon: "✂️" },
  { id: "hair_salon", label: "Hair Salon", icon: "💇" },
  { id: "nail_studio", label: "Nail Studio", icon: "💅" },
  { id: "dental", label: "Dental", icon: "🦷" },
  { id: "auto_detailing", label: "Auto Detailing", icon: "🚗" },
  { id: "other", label: "Other", icon: "🏪" },
];

const TOTAL_STEPS = 4;
const STORAGE_KEY = "bookfront_intake_v1";

const defaultData = (): IntakeData => ({
  businessType: "",
  businessName: "",
  ownerName: "",
  email: "",
  phone: "",
  city: "",
  instagram: "",
  addons: [],
  delivery: "standard",
  referrer: "",
  promoCode: "CHRISTMAS",
});

// ── Component ──────────────────────────────────────────────────────
function loadFromStorage(): { data: IntakeData; step: number } {
  if (typeof window === "undefined") return { data: defaultData(), step: 1 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const rawStep = localStorage.getItem(STORAGE_KEY + "_step");
    const data = raw ? { ...defaultData(), ...(JSON.parse(raw) as Partial<IntakeData>) } : defaultData();
    const step = rawStep ? Number(rawStep) : 1;
    return { data, step };
  } catch {
    return { data: defaultData(), step: 1 };
  }
}

export function IntakeForm() {
  const [step, setStep] = useState(() => loadFromStorage().step);
  const [data, setData] = useState<IntakeData>(() => loadFromStorage().data);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(STORAGE_KEY + "_step", String(step));
    } catch {
      // ignore quota errors
    }
  }, [data, step]);

  const patch = (partial: Partial<IntakeData>) => setData((d) => ({ ...d, ...partial }));

  const next = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const clearStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + "_step");
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: data.businessName,
          businessType: data.businessType,
          ownerName: data.ownerName,
          email: data.email,
          phone: data.phone,
          city: data.city,
          instagram: data.instagram,
          addons: data.addons,
          delivery: data.delivery,
          code: data.promoCode,
          referrer: data.referrer,
        }),
      });
      if (res.ok) {
        const { url } = (await res.json()) as { url?: string };
        if (url) {
          clearStorage();
          window.location.href = url; // off to Stripe-hosted checkout
          return;
        }
      }
      // 501 (Stripe not configured yet) or any error → show the local confirmation.
    } catch {
      // network error → fall back too
    }
    clearStorage();
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) return <ConfirmationScreen data={data} />;

  return (
    <div className="pane intake-pane">
      {/* Progress bar */}
      <div className="intake-progress" role="progressbar" aria-valuenow={step} aria-valuemax={TOTAL_STEPS}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div key={i} className={`intake-progress-dot${i < step ? " active" : ""}`} />
        ))}
      </div>

      <p className="text-chrome text-sm mb-1">Step {step} of {TOTAL_STEPS}</p>

      {step === 1 && <StepBusinessType data={data} patch={patch} />}
      {step === 2 && <StepBusinessInfo data={data} patch={patch} />}
      {step === 3 && <StepOptions data={data} patch={patch} />}
      {step === 4 && <StepReviewPay data={data} patch={patch} onSubmit={handleSubmit} onBack={back} submitting={submitting} />}

      {step < TOTAL_STEPS && (
        <div className="intake-nav">
          {step > 1 ? (
            <button className="btn btn-glass" onClick={back}>← Back</button>
          ) : (
            <span />
          )}
          <button className="btn btn-primary" onClick={next} disabled={!stepIsValid(step, data)}>
            {step === TOTAL_STEPS - 1 ? "Review & pay →" : "Continue →"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Step validation ────────────────────────────────────────────────
function stepIsValid(step: number, data: IntakeData): boolean {
  switch (step) {
    case 1: return !!data.businessType;
    case 2: return !!(data.businessName && data.ownerName && data.email && data.phone && data.city);
    default: return true;
  }
}

// ── Step 1: Business type ──────────────────────────────────────────
function StepBusinessType({ data, patch }: StepProps) {
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">What type of business?</h2>
      <p className="text-chrome mb-6 text-sm">Choose the one that best fits your shop.</p>
      <div className="intake-type-grid">
        {BUSINESS_TYPES.map((t) => (
          <button
            key={t.id}
            className={`intake-type-btn${data.businessType === t.id ? " selected" : ""}`}
            onClick={() => patch({ businessType: t.id })}
          >
            <span className="intake-type-icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
    </>
  );
}

// ── Step 2: Business info ──────────────────────────────────────────
function StepBusinessInfo({ data, patch }: StepProps) {
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Tell us about your business</h2>
      <p className="text-chrome mb-6 text-sm">We&apos;ll use this to set up your account and send your receipt.</p>

      <div className="intake-field">
        <label className="intake-label" htmlFor="biz-name">Business name *</label>
        <input id="biz-name" className="intake-input" type="text" placeholder="Northline Barber Co."
          value={data.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="owner-name">Your name *</label>
        <input id="owner-name" className="intake-input" type="text" placeholder="Jordan Smith"
          value={data.ownerName} onChange={(e) => patch({ ownerName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="email">Email *</label>
        <input id="email" className="intake-input" type="email" placeholder="you@example.com"
          value={data.email} onChange={(e) => patch({ email: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="phone">Phone *</label>
        <input id="phone" className="intake-input" type="tel" placeholder="(403) 555-0123"
          value={data.phone} onChange={(e) => patch({ phone: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="city">City *</label>
        <input id="city" className="intake-input" type="text" placeholder="Calgary, AB"
          value={data.city} onChange={(e) => patch({ city: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="instagram">Instagram handle (optional)</label>
        <input id="instagram" className="intake-input" type="text" placeholder="@northlinebarber"
          value={data.instagram} onChange={(e) => patch({ instagram: e.target.value })} />
      </div>
    </>
  );
}

// ── Step 3: Options (add-ons, delivery, referral) ──────────────────
function StepOptions({ data, patch }: StepProps) {
  const hasAI = data.addons.includes("ai_receptionist");
  const toggle = (id: string) => {
    const addons = data.addons.includes(id)
      ? data.addons.filter((a) => a !== id)
      : [...data.addons, id];
    patch({ addons });
  };

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Add-ons and delivery</h2>
      <p className="text-chrome mb-6 text-sm">Optional. You can add any of these after launch too.</p>

      {/* AI Receptionist */}
      <div
        className="pane p-4 mb-3 cursor-pointer"
        style={hasAI ? { borderColor: "rgba(255,77,94,0.4)" } : undefined}
        onClick={() => toggle("ai_receptionist")}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-ice font-semibold text-sm mb-1">📞 AI Receptionist</p>
            <p className="text-chrome text-sm">
              An Alberta number, day and night, in English, French or Spanish. It books visits
              and answers prices and hours. 250 minutes included.
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-pole-red font-semibold text-sm">+$99/mo</p>
            <p className="text-chrome text-xs">with code</p>
            <div
              className="mt-2 w-5 h-5 rounded border flex items-center justify-center text-xs"
              style={hasAI ? { background: "var(--pole-red)", borderColor: "var(--pole-red)", color: "#fff" } : { borderColor: "var(--chrome)" }}
            >
              {hasAI && "✓"}
            </div>
          </div>
        </div>
      </div>

      {/* Calendar feed — free */}
      <div className="pane p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-ice font-semibold text-sm mb-1">📆 Calendar feed</p>
          <p className="text-chrome text-sm">Every booking appears in your own phone calendar — Apple, Google or Outlook.</p>
        </div>
        <p className="text-chrome text-sm font-semibold shrink-0">Free — included</p>
      </div>

      <h3 className="text-ice font-semibold text-sm mb-2">When should it go live?</h3>
      <div className="grid gap-3 mb-6">
        <button
          type="button"
          className="pane p-4 text-left"
          style={data.delivery === "standard" ? { borderColor: "rgba(255,77,94,0.4)" } : undefined}
          onClick={() => patch({ delivery: "standard" })}
        >
          <p className="text-ice font-semibold text-sm">7 business days · included</p>
          <p className="text-chrome text-sm m-0">The usual pace. No extra fee.</p>
        </button>
        <button
          type="button"
          className="pane p-4 text-left"
          style={data.delivery === "priority" ? { borderColor: "rgba(255,77,94,0.4)" } : undefined}
          onClick={() => patch({ delivery: "priority" })}
        >
          <p className="text-ice font-semibold text-sm">2 business days · {money(PRICING.priorityFee)} once</p>
          <p className="text-chrome text-sm m-0">Priority build, on top of the setup fee.</p>
        </button>
      </div>

      <label className="block">
        <span className="text-ice font-semibold text-sm">Referred by another shop?</span>
        <input
          className="intake-input mt-2"
          value={data.referrer}
          placeholder="Their business name"
          onChange={(e) => patch({ referrer: e.target.value })}
        />
        <span className="text-chrome text-xs">
          If we confirm the referral, we apply another 15% off before billing.
        </span>
      </label>
    </>
  );
}

// ── Step 4: Review & pay ───────────────────────────────────────────
function StepReviewPay({ data, patch, onSubmit, onBack, submitting }: StepProps & { onSubmit: () => void; onBack: () => void; submitting: boolean }) {
  const [agreed, setAgreed] = useState(false);
  const quote = computeQuote({ addons: data.addons, delivery: data.delivery, code: data.promoCode });
  const days = data.delivery === "priority" ? PRICING.priorityDays : PRICING.standardDays;

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Review and pay</h2>
      <p className="text-chrome mb-6 text-sm">
        You pay the one-time setup now. The monthly starts when your site goes live, in {days} business days.
      </p>

      {/* Promo code */}
      <div className="intake-field">
        <label className="intake-label" htmlFor="promo">Discount code</label>
        <input
          id="promo"
          className="intake-input"
          type="text"
          value={data.promoCode}
          placeholder="CHRISTMAS"
          onChange={(e) => patch({ promoCode: e.target.value })}
        />
        <span className="text-chrome text-xs">
          {quote.codeApplied
            ? "✓ 60% holiday discount applied."
            : "Enter CHRISTMAS for 60% off, until 31 December."}
        </span>
      </div>

      {/* Quote */}
      <div className="pane p-4 mb-4">
        <QuoteBlock title="Due now (one-time)" lines={quote.dueNowLines} regular={quote.dueNowRegular} payable={quote.dueNowPayable} codeApplied={quote.codeApplied} suffix="" />
        <div className="h-px bg-white/10 my-3" />
        <QuoteBlock title={`Monthly, from go-live`} lines={quote.monthlyLines} regular={quote.monthlyRegular} payable={quote.monthlyPayable} codeApplied={quote.codeApplied} suffix="/mo" />
        <p className="text-chrome text-xs mt-3 m-0">
          Regular rate without a code: {money(PRICING.setupRegular)} setup and {money(PRICING.monthlyRegular)}/mo.
          2 revision requests a month are included; extra revisions are {money(25)} each.
        </p>
      </div>

      <label className="flex items-start gap-3 mb-4 text-sm text-chrome">
        <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          I agree to the <Link href="/terms" className="text-ice underline">terms</Link> and the{" "}
          <Link href="/privacy" className="text-ice underline">privacy policy</Link>.
        </span>
      </label>

      <div className="intake-nav flex-col gap-3">
        <button className="btn btn-primary w-full text-base py-4" onClick={onSubmit} disabled={!agreed || submitting}>
          {submitting ? "Taking you to secure checkout…" : `Pay ${money(quote.dueNowPayable)} and get started`}
        </button>
        <button className="btn btn-glass w-full" onClick={onBack}>← Back</button>
        <p className="text-chrome text-xs text-center">
          Secure payment by Stripe. Questions:{" "}
          <a className="text-ice underline" href={PRICING.phoneHref}>{PRICING.phoneDisplay}</a>.
          The setup is not refundable once the build has started.
        </p>
      </div>
    </>
  );
}

function QuoteBlock({
  title, lines, regular, payable, codeApplied, suffix,
}: {
  title: string;
  lines: Quote["dueNowLines"];
  regular: number;
  payable: number;
  codeApplied: boolean;
  suffix: string;
}) {
  return (
    <>
      <p className="text-ice font-semibold text-sm mb-2">{title}</p>
      {lines.map((line) => (
        <div key={line.label} className="flex justify-between mb-1 text-sm">
          <span className="text-chrome">{line.label}</span>
          <span className="text-ice">
            {codeApplied && line.payable !== line.regular && (
              <span className="text-chrome line-through mr-2">{money(line.regular)}</span>
            )}
            {money(line.payable)}{suffix}
          </span>
        </div>
      ))}
      <div className="flex justify-between mt-2 pt-2 border-t border-white/10">
        <span className="text-ice font-semibold text-sm">Total</span>
        <span className="text-ice font-semibold">
          {codeApplied && payable !== regular && (
            <span className="text-chrome line-through mr-2 font-normal">{money(regular)}</span>
          )}
          {money(payable)}{suffix}
        </span>
      </div>
    </>
  );
}

function ConfirmationScreen({ data }: { data: IntakeData }) {
  const days = data.delivery === "priority" ? PRICING.priorityDays : PRICING.standardDays;
  return (
    <div className="pane intake-pane text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="display text-2xl mb-3 text-ice">You&apos;re all set!</h2>
      <p className="text-chrome mb-2">
        Thanks — we&apos;ve got your request for <strong className="text-ice">{data.businessName}</strong>.
      </p>
      <p className="text-chrome mb-6">
        Next, we&apos;ll collect your services, team and hours, then build your site. We&apos;ll email
        <strong className="text-ice"> {data.email}</strong> your receipt and the first draft within {days} business days.
        Call <a className="text-ice underline" href={PRICING.phoneHref}>{PRICING.phoneDisplay}</a> if you want to talk it through.
      </p>
      <Link href="/onboarding" className="btn btn-primary mb-3">Add my details now →</Link>
      <div>
        <Link href="/#demos" className="btn btn-glass">See a demo while you wait</Link>
      </div>
    </div>
  );
}

// ── Shared types ───────────────────────────────────────────────────
interface StepProps {
  data: IntakeData;
  patch: (partial: Partial<IntakeData>) => void;
}
