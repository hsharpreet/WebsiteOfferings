"use client";

import { track } from "@/lib/analytics";
import { useState, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { NOTES_MAX } from "@/lib/checkout";
import { ONBOARDING_SEED_KEY } from "@/lib/onboarding";
import { BOOKFRONT_SMS_OPT_IN } from "@/lib/sms-templates";
import {
  AI_RECEPTIONIST as AI,
  computeQuote,
  EXTRAS,
  isChristmasCode,
  launchPrice,
  money,
  PRICING,
  type Delivery,
  type DomainChoice,
  type Plan,
  type Quote,
} from "@/lib/pricing";

// ── Types ──────────────────────────────────────────────────────────
// The paid intake collects only what we need to sign the business up and charge them.
// Services, team and hours are gathered after payment, in the onboarding form (ADR 0011).
// Two plans: the website package (AI receptionist optional) or the AI receptionist alone (ADR 0012).
interface IntakeData {
  /** Empty until the person picks one: nothing is pre-selected (Twilio 30508). */
  plan: Plan | "";
  businessType: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  /** Optional, unticked by default: Bookfront's own sign-up texts (docs/19). */
  smsOptIn: boolean;
  city: string;
  instagram: string;
  address: string;
  taxInfo: string;
  notes: string;
  /** "ai_receptionist" (website plan) and "ai_premium". */
  addons: string[];
  delivery: Delivery;
  domain: DomainChoice;
  ownDomain: string;
  /** The .ca name they would like, when we register it for them. */
  wantedDomain: string;
  /** Up to two included; "Other" asks which. */
  languages: string[];
  otherLanguage: string;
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

const LANGUAGES = ["English", "French", "Spanish", "Other"];

// Add-ons not yet live — listed so nothing is a surprise later, not selectable.
const ADDONS_SOON = ["💬 AI chat on your site", "📸 Instagram feed", "📣 Win-back texts"];

// What the website package includes, shown before they choose extras.
const INCLUDED_WEBSITE: [string, string, string][] = [
  ["🪟", "A custom-built website", "Not WordPress, and no drag-and-drop template. Hand-finished for your business: services, team, prices, photos and reviews."],
  ["📍", "Google Maps", "Your address pinned on the map with one-tap directions."],
  ["📅", "Online booking", "Set up with your services, hours and staff. The client list stays yours."],
  ["✉️", "Reminders", "Confirmation, day-before and morning-of email reminders."],
  ["🎁", "Bonus: bilingual website", "English and French, added for free."],
  ["🌐", "A free web address", "Hosting, security and backups included."],
  ["✏️", "Two change requests a month", `A new team member, a price or colour change, holiday hours. Extra ones ${money(EXTRAS.extraRevision)}.`],
];

const INCLUDED_AI: [string, string, string][] = [
  ["📞", "A phone number answered by AI, 24/7", "Books, moves and cancels appointments and answers your FAQs."],
  ["⏱️", `${AI.includedMinutes} minutes of calls a month`, `About ${AI.includedCalls} calls. Uses the Standard AI.`],
  ["🗣️", "English, French or Spanish", "It always tells callers it's an automated assistant."],
  ["🎁", "First month free", `Your first month after going live is on us, with ${AI.freeMonthMinutes} minutes of calls to try it.`],
  ["🔓", "Cancel anytime", "No contract. Your first paid month is refunded if you ask within 30 days."],
];

// Shown under the AI receptionist checkbox on the website plan.
const AI_ADDON_DETAILS = [
  `${AI.includedMinutes} minutes of phone calls a month (about ${AI.includedCalls} calls)`,
  "Standard AI included: ChatGPT (GPT 5.4 mini), best for bookings, hours and prices",
  `Up to ${AI.simultaneousCalls} calls at the same time, 24/7`,
  "English, French or Spanish, and your choice of voice",
  "A phone number for your AI, or forward the one you have",
  `Your first month is free, with ${AI.freeMonthMinutes} minutes of calls to try it`,
  `One-time setup ${money(AI.setupFee)}, added to what you pay now. Cancel anytime.`,
];

const TOTAL_STEPS = 5;
// v3: steps were renumbered (contact details first, 2026-11-10); older drafts are dropped.
const STORAGE_KEY = "bookfront_intake_v4";

const defaultData = (): IntakeData => ({
  plan: "",
  businessType: "",
  businessName: "",
  ownerName: "",
  email: "",
  phone: "",
  smsOptIn: false,
  city: "",
  instagram: "",
  address: "",
  taxInfo: "",
  notes: "",
  addons: [],
  delivery: "standard",
  domain: "subdomain",
  ownDomain: "",
  wantedDomain: "",
  languages: [],
  otherLanguage: "",
  referrer: "",
  promoCode: "",
});

// ── Component ──────────────────────────────────────────────────────
function loadFromStorage(): { data: IntakeData; step: number } {
  if (typeof window === "undefined") return { data: defaultData(), step: 1 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const rawStep = localStorage.getItem(STORAGE_KEY + "_step");
    const data = raw ? { ...defaultData(), ...(JSON.parse(raw) as Partial<IntakeData>) } : defaultData();
    // Never restore a ticked SMS box: consent is given fresh, on this visit (Twilio 30508).
    data.smsOptIn = false;
    // /request?plan=ai (from the AI receptionist and Pricing pages) pre-selects the AI-only plan.
    const wanted = new URLSearchParams(window.location.search).get("plan");
    if (wanted === "ai") data.plan = "ai_only";
    // /request?plan=basic (from the Pricing page) pre-selects the Website plan without booking.
    if (wanted === "basic") data.plan = "website_basic";
    if (wanted === "booking") data.plan = "website";
    const step = rawStep ? Number(rawStep) : 1;
    return { data, step };
  } catch {
    return { data: defaultData(), step: 1 };
  }
}

/** The languages that will be built, with "Other" replaced by what they typed. */
function chosenLanguages(data: IntakeData): string[] {
  return data.languages.map((l) => (l === "Other" ? data.otherLanguage.trim() || "Other" : l));
}

const subscribeNoop = () => () => {};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The form reads its saved draft and the ?plan= link from the browser, so it mounts only after
 * hydration. The server (and the first client paint) render an empty pane, which avoids a
 * server/client mismatch that would otherwise ignore ?plan=ai and saved drafts.
 */
export function IntakeForm() {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) return <IntakeFirstPaint />;
  return <IntakeFormBody />;
}

/**
 * What the server sends: step 1 exactly as a new visitor sees it, so the contact fields and the
 * empty SMS box are in the page's HTML (carrier reviewers, slow phones). Swapped for the live form
 * on hydration; anything typed in the meantime is carried over (readFirstPaintValues).
 */
function IntakeFirstPaint() {
  const noop = () => {};
  return (
    <div className="pane intake-pane">
      <ProgressBar step={1} />
      <StepContact data={defaultData()} patch={noop} />
      <div className="intake-nav">
        <span />
        <button className="btn btn-primary" disabled>Continue →</button>
      </div>
    </div>
  );
}

function ProgressBar({ step }: { step: number }) {
  return (
    <>
      <div className="intake-progress" role="progressbar" aria-valuenow={step} aria-valuemax={TOTAL_STEPS}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div key={i} className={`intake-progress-dot${i < step ? " active" : ""}`} />
        ))}
      </div>
      <p className="text-chrome text-sm mb-1">Step {step} of {TOTAL_STEPS}</p>
    </>
  );
}

/** Text typed into the server-rendered step 1 before the page finished loading. Never the SMS box. */
function readFirstPaintValues(): Partial<IntakeData> {
  const v = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value?.trim() ?? "";
  const out: Partial<IntakeData> = {};
  if (v("owner-name")) out.ownerName = v("owner-name");
  if (v("email")) out.email = v("email");
  if (v("phone")) out.phone = v("phone");
  return out;
}

function IntakeFormBody() {
  const [step, setStep] = useState(() => loadFromStorage().step);
  const [data, setData] = useState<IntakeData>(() => ({ ...loadFromStorage().data, ...readFirstPaintValues() }));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      // The SMS opt-in is never saved, so it can never come back pre-ticked.
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, smsOptIn: false }));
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
    // Carry only the (non-sensitive) business type to the onboarding form, which pre-fills
    // starter services from it. The intake draft (with personal details) is cleared below.
    try {
      localStorage.setItem(ONBOARDING_SEED_KEY, JSON.stringify({ businessType: data.businessType }));
    } catch {
      // storage blocked — onboarding just falls back to its generic default
    }
    try {
      track("begin_checkout", { plan: String(data.plan) });
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: data.plan as Plan, // step 1 cannot be passed without a plan
          businessName: data.businessName,
          businessType: data.businessType,
          ownerName: data.ownerName,
          email: data.email,
          phone: data.phone,
          smsOptIn: data.smsOptIn,
          city: data.city,
          instagram: data.instagram,
          address: data.address,
          taxInfo: data.taxInfo,
          notes: data.notes,
          addons: data.addons,
          delivery: data.delivery,
          domain: data.domain,
          ownDomain: data.ownDomain,
          wantedDomain: data.wantedDomain,
          languages: chosenLanguages(data),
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
      <ProgressBar step={step} />

      {step === 1 && <StepContact data={data} patch={patch} />}
      {step === 2 && <StepPlanAndType data={data} patch={patch} />}
      {step === 3 && <StepBusinessInfo data={data} patch={patch} />}
      {step === 4 && (data.plan !== "ai_only" ? <StepWebsiteOptions data={data} patch={patch} /> : <StepAIOptions data={data} patch={patch} />)}
      {step === 5 && <StepReviewPay data={data} patch={patch} onSubmit={handleSubmit} onBack={back} submitting={submitting} />}

      {step > 1 && step < TOTAL_STEPS && <RunningTotal data={data} />}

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
    case 1: return !!(data.ownerName.trim() && EMAIL_RE.test(data.email.trim()) && data.phone.replace(/\D/g, "").length >= 10);
    case 2: return !!data.plan && !!data.businessType;
    case 3: return !!(data.businessName && data.city);
    case 4: return data.plan === "ai_only" || data.languages.length > 0;
    default: return true;
  }
}

// ── Shared bits ────────────────────────────────────────────────────
function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className="pane p-4 text-left w-full"
      style={selected ? { borderColor: "rgba(255,77,94,0.55)", boxShadow: "0 0 0 1px rgba(255,77,94,0.35)" } : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** A price, with the regular price crossed out beside it when the code lowers it. */
function Price({ regular, payable, suffix = "", plus = false }: { regular: number; payable: number; suffix?: string; plus?: boolean }) {
  return (
    <span className="intake-price">
      {payable !== regular && <span className="intake-price-was">{money(regular)}</span>}
      <span className="intake-price-now">{plus ? "+" : ""}{money(payable)}{suffix}</span>
    </span>
  );
}

/** What a price becomes with the code the person has applied (if any). */
function withCode(data: IntakeData, regular: number): number {
  return isChristmasCode(data.promoCode) ? launchPrice(regular) : regular;
}

/** Steps 2 to 4: what the choices so far add up to. */
function RunningTotal({ data }: { data: IntakeData }) {
  if (!data.plan) return null;
  const quote = computeQuote({ plan: data.plan, addons: data.addons, delivery: data.delivery, domain: data.domain, code: data.promoCode });
  return (
    <div className="intake-running" aria-live="polite">
      <span>
        <span className="intake-running-label">Today</span>
        <Price regular={quote.dueNowRegular} payable={quote.dueNowPayable} />
      </span>
      <span>
        <span className="intake-running-label">Then, after your free first month</span>
        <Price regular={quote.monthlyRegular} payable={quote.monthlyPayable} suffix="/mo" />
      </span>
    </div>
  );
}

/** A big tick-box tile for step 2. */
function PickTile({ checked, onToggle, title, body, children }: { checked: boolean; onToggle: () => void; title: string; body: string; children: ReactNode }) {
  return (
    <label className={`pane intake-pick${checked ? " is-on" : ""}`}>
      <input type="checkbox" checked={checked} onChange={onToggle} />
      <span className="intake-pick-text">
        <span className="text-ice font-semibold text-sm block">{title}</span>
        <span className="text-chrome text-sm block">{body}</span>
        <span className="intake-pick-prices">{children}</span>
      </span>
    </label>
  );
}

/** Street address with suggestions from Google (Canada). Typing freely always works. */
function AddressField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const session = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPicked = useRef("");

  const lookUp = (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 4 || text === lastPicked.current) {
      setSuggestions([]);
      return;
    }
    timer.current = setTimeout(async () => {
      try {
        if (!session.current) session.current = crypto.randomUUID();
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(text)}&session=${session.current}`);
        if (!res.ok) return;
        const body = (await res.json()) as { suggestions?: string[] };
        setSuggestions(body.suggestions ?? []);
        setOpen(true);
      } catch {
        // No suggestions: the person just types the address.
      }
    }, 350);
  };

  return (
    <div className="intake-suggest">
      <input id="address" className="intake-input" type="text" placeholder="Start typing your street address" maxLength={200}
        autoComplete="off" role="combobox" aria-expanded={open && suggestions.length > 0} aria-controls="address-suggestions"
        value={value}
        onChange={(e) => { onChange(e.target.value); lookUp(e.target.value); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => setOpen(true)} />
      {open && suggestions.length > 0 && (
        <ul id="address-suggestions" className="intake-suggest-list" role="listbox">
          {suggestions.map((text) => (
            <li key={text} role="option" aria-selected={false}>
              <button type="button" onMouseDown={(e) => e.preventDefault()}
                onClick={() => { lastPicked.current = text; session.current = ""; onChange(text); setSuggestions([]); setOpen(false); }}>
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IncludedList({ items }: { items: [string, string, string][] }) {
  return (
    <div className="pane p-4 mb-2">
      <ul className="flex flex-col gap-2 m-0 list-none p-0">
        {items.map(([icon, title, body]) => (
          <li key={title} className="flex items-start gap-3">
            <span aria-hidden>{icon}</span>
            <span className="text-sm">
              <span className="text-ice font-semibold">{title}</span>
              <span className="text-chrome"> — {body}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * An add-on with a real checkbox. Ticking it opens what's included right underneath; the arrow
 * opens or closes those details without changing the choice.
 */
function AddonCard({
  title, summary, price, checked, onToggle, details, children,
}: {
  title: string;
  summary: string;
  price: ReactNode;
  checked: boolean;
  onToggle: () => void;
  details: string[];
  children?: ReactNode;
}) {
  const [openOverride, setOpenOverride] = useState<boolean | null>(null);
  const open = openOverride ?? checked;
  return (
    <div className={`pane intake-addon${checked ? " is-on" : ""}`}>
      <label className="intake-addon-main">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => {
            setOpenOverride(null);
            onToggle();
          }}
        />
        <span className="intake-addon-text">
          <span className="text-ice font-semibold text-sm block">{title}</span>
          <span className="text-chrome text-sm">{summary}</span>
        </span>
        <span className="text-right shrink-0">{price}</span>
      </label>
      <button type="button" className="intake-addon-toggle" aria-expanded={open} onClick={() => setOpenOverride(!open)}>
        What&apos;s included <span aria-hidden>{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="intake-addon-details">
          <ul className="portal-list portal-list-yes">
            {details.map((item) => <li key={item}>{item}</li>)}
          </ul>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Step 2: Plan + business type ───────────────────────────────────
function StepPlanAndType({ data, patch }: StepProps) {
  /** Which website plan is ticked, if any. Only one of the two can be. */
  const site: "" | "website" | "website_basic" = data.plan === "website" || data.plan === "website_basic" ? data.plan : "";
  const wantsWebsite = site !== "";
  const wantsAI = data.plan === "ai_only" || (wantsWebsite && data.addons.includes("ai_receptionist"));
  /** The plan and add-ons are derived from the tick boxes. */
  const choose = (website: "" | "website" | "website_basic", ai: boolean) => {
    const rest = data.addons.filter((a) => a !== "ai_receptionist" && (ai || a !== "ai_premium"));
    if (website) patch({ plan: website, addons: ai ? [...rest, "ai_receptionist"] : rest });
    else if (ai) patch({ plan: "ai_only", addons: rest });
    else patch({ plan: "", addons: [] });
  };
  const aiMonthly = wantsWebsite ? AI.bundleMonthly : AI.regularMonthly;

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">What would you like?</h2>
      <p className="text-chrome mb-4 text-sm">Pick a website, the AI receptionist, or a website and the AI receptionist. Each has a one-time setup fee today, then a monthly fee. Your first month is free.</p>
      <div className="grid gap-3 mb-3">
        <PickTile checked={site === "website_basic"} onToggle={() => choose(site === "website_basic" ? "" : "website_basic", wantsAI)}
          title="🪟 A website"
          body="Custom-built for you, with your services, prices, photos, map and reviews, plus hosting and security. For a business that does not take appointments. Changes are $25 each.">
          <span><span className="intake-pick-label">One-time setup</span><Price regular={PRICING.setupRegular} payable={withCode(data, PRICING.setupRegular)} /></span>
          <span><span className="intake-pick-label">Monthly</span><Price regular={PRICING.basicMonthlyRegular} payable={withCode(data, PRICING.basicMonthlyRegular)} suffix="/mo" /></span>
        </PickTile>
        <PickTile checked={site === "website"} onToggle={() => choose(site === "website" ? "" : "website", wantsAI)}
          title="📅 A website with online booking"
          body="Everything in the website, plus online booking for your team, reminder texts and emails, and two changes a month.">
          <span><span className="intake-pick-label">One-time setup</span><Price regular={PRICING.setupRegular} payable={withCode(data, PRICING.setupRegular)} /></span>
          <span><span className="intake-pick-label">Monthly</span><Price regular={PRICING.monthlyRegular} payable={withCode(data, PRICING.monthlyRegular)} suffix="/mo" /></span>
        </PickTile>
        <PickTile checked={wantsAI} onToggle={() => choose(site, !wantsAI)}
          title={wantsWebsite ? "📞 Add the AI receptionist" : "📞 The AI receptionist"}
          body={`A phone line answered by AI, 24/7, with ${AI.includedMinutes} minutes of calls a month. Works with or without a website.`}>
          <span><span className="intake-pick-label">One-time setup</span><Price regular={AI.setupFee} payable={withCode(data, AI.setupFee)} /></span>
          <span><span className="intake-pick-label">Monthly</span><Price regular={AI.regularMonthly} payable={withCode(data, aiMonthly)} suffix="/mo" /></span>
          <span className={`intake-pick-deal${wantsWebsite ? " is-on" : ""}`}>
            {wantsWebsite
              ? `✓ ${AI.bundleOffPercent}% off the monthly fee, because you are getting a website too`
              : `Get a website too and the AI monthly fee is ${AI.bundleOffPercent}% lower`}
          </span>
        </PickTile>
      </div>
      <p className="text-chrome text-xs mb-6">
        Prices in CAD, before GST. Add-ons such as your own .ca domain, the Premium AI and Priority delivery are on the next screens.
      </p>

      <h3 className="text-ice font-semibold mb-1">What type of business?</h3>
      <p className="text-chrome mb-4 text-sm">Choose the one that fits best.</p>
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

// ── Step 1: Contact details + optional SMS opt-in ─────────────────
// Industry-standard placement: the optional, unticked SMS box sits right under the mobile
// number, on the first screen, in the server HTML (Twilio 30506/30508, docs/19). One form, one
// phone number: nobody is sent to a second page and nothing has to be typed twice.
function StepContact({ data, patch }: StepProps) {
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Let&apos;s start with you</h2>
      <p className="text-chrome mb-6 text-sm">So we can send your receipt and reach you about your website.</p>
      <div className="intake-field">
        <label className="intake-label" htmlFor="owner-name">Your name *</label>
        <input id="owner-name" className="intake-input" type="text" placeholder="Your full name"
          value={data.ownerName} onChange={(e) => patch({ ownerName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="email">Email *</label>
        <input id="email" className="intake-input" type="email" placeholder="you@example.com"
          value={data.email} onChange={(e) => patch({ email: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="phone">Mobile phone *</label>
        <input id="phone" className="intake-input" type="tel" placeholder="Mobile number"
          value={data.phone} onChange={(e) => patch({ phone: e.target.value })} />
        {/* SMS opt-in: optional and unticked; signing up never requires it (carrier rule). */}
        <label className="sms-optin-panel mt-3">
          <input type="checkbox" className="sms-optin-box" checked={data.smsOptIn}
            onChange={(e) => patch({ smsOptIn: e.target.checked })} />
          <span>
            {BOOKFRONT_SMS_OPT_IN}{" "}
            <Link href="/terms" target="_blank" className="underline">Terms</Link>
            {" · "}
            <Link href="/privacy" target="_blank" className="underline">Privacy</Link>
            {" · "}
            <Link href="/messaging" target="_blank" className="underline">Messaging</Link>
          </span>
        </label>
      </div>
    </>
  );
}

// ── Step 3: Business info ──────────────────────────────────────────
function StepBusinessInfo({ data, patch }: StepProps) {
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Tell us about your business</h2>
      <p className="text-chrome mb-6 text-sm">We&apos;ll use this to set up your account and send your receipt.</p>

      <div className="intake-field">
        <label className="intake-label" htmlFor="biz-name">Business name *</label>
        <input id="biz-name" className="intake-input" type="text" placeholder="Your business name"
          value={data.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="city">City *</label>
        <input id="city" className="intake-input" type="text" placeholder="City, province"
          value={data.city} onChange={(e) => patch({ city: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="address">Business address (optional)</label>
        <AddressField value={data.address} onChange={(address) => patch({ address })} />
        <span className="text-chrome text-xs">We use this for your Google Maps pin. Work from home? Leave it blank.</span>
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="tax-info">Tax or GST number to show on your website (optional)</label>
        <input id="tax-info" className="intake-input" type="text" placeholder="123456789 RT0001" maxLength={100}
          value={data.taxInfo} onChange={(e) => patch({ taxInfo: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="instagram">Instagram handle (optional)</label>
        <input id="instagram" className="intake-input" type="text" placeholder="@yourbusiness"
          value={data.instagram} onChange={(e) => patch({ instagram: e.target.value })} />
      </div>
    </>
  );
}

// ── Step 4a: Website options ───────────────────────────────────────
function StepWebsiteOptions({ data, patch }: StepProps) {
  const hasAI = data.addons.includes("ai_receptionist");
  const hasPremium = data.addons.includes("ai_premium");
  const toggle = (id: string) => {
    let addons = data.addons.includes(id) ? data.addons.filter((a) => a !== id) : [...data.addons, id];
    if (id === "ai_receptionist" && !addons.includes("ai_receptionist")) addons = addons.filter((a) => a !== "ai_premium");
    patch({ addons });
  };
  const toggleLanguage = (lang: string) => {
    if (data.languages.includes(lang)) {
      patch({ languages: data.languages.filter((l) => l !== lang) });
    } else if (data.languages.length < EXTRAS.includedLanguages) {
      patch({ languages: [...data.languages, lang] });
    }
  };

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Your website</h2>
      <p className="text-chrome mb-4 text-sm">
        Here&apos;s what&apos;s included, then a few choices.{" "}
        <Link href="/services" target="_blank" className="text-ice underline">See everything included</Link>
      </p>
      <IncludedList items={INCLUDED_WEBSITE} />

      {/* Languages */}
      <h3 className="text-ice font-semibold text-sm mb-1 mt-6">🎁 Bonus: bilingual website, added for free</h3>
      <p className="text-chrome text-xs mb-2">Choose up to two languages, included in your plan. English and French are the most common in Canada. Need more than two? Ask us; more languages may have an added fee.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {LANGUAGES.map((lang) => {
          const on = data.languages.includes(lang);
          const full = !on && data.languages.length >= EXTRAS.includedLanguages;
          return (
            <button key={lang} type="button" aria-pressed={on} disabled={full}
              className={`btn text-sm ${on ? "btn-primary" : "btn-glass"}`} onClick={() => toggleLanguage(lang)}>
              {on ? "✓ " : ""}{lang}
            </button>
          );
        })}
      </div>
      {data.languages.includes("Other") && (
        <input className="intake-input mb-2" placeholder="Which language? (e.g. Punjabi)" value={data.otherLanguage}
          onChange={(e) => patch({ otherLanguage: e.target.value })} />
      )}

      {/* Web address */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">Your web address</h3>
      <div className="grid gap-3 mb-2">
        <Choice selected={data.domain === "subdomain"} onClick={() => patch({ domain: "subdomain" })}>
          <span className="text-ice font-semibold text-sm block">Free address · yourbusiness.bookfront.ca</span>
          <span className="text-chrome text-sm">Ready on day one. You can switch to your own domain later.</span>
        </Choice>
        <Choice selected={data.domain === "own"} onClick={() => patch({ domain: "own" })}>
          <span className="text-ice font-semibold text-sm block">Use a domain I already own · free</span>
          <span className="text-chrome text-sm">We connect it for you. You keep paying your domain company as usual.</span>
        </Choice>
        <Choice selected={data.domain === "managed"} onClick={() => patch({ domain: "managed" })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">Get me a .ca domain</span>
              <span className="text-chrome text-sm">A simple name based on your business, like yourbusiness.ca. We buy it, renew it and look after it. Short or keyword names can cost much more, so we confirm the price first.</span>
            </span>
            <span className="shrink-0"><Price plus regular={EXTRAS.managedDomainMonthly} payable={withCode(data, EXTRAS.managedDomainMonthly)} suffix="/mo" /></span>
          </span>
        </Choice>
      </div>
      {data.domain === "own" && (
        <input className="intake-input mb-2" placeholder="yourbusiness.ca" value={data.ownDomain}
          onChange={(e) => patch({ ownDomain: e.target.value })} />
      )}
      {data.domain === "managed" && (
        <>
          <input className="intake-input mb-1" placeholder="The name you would like, e.g. yourbusiness.ca" maxLength={200}
            value={data.wantedDomain} onChange={(e) => patch({ wantedDomain: e.target.value })} />
          <p className="text-chrome text-xs mb-2">
            We check that it is free and confirm with you before buying. It is registered in your business&apos;s name, and we renew and look after it.
            If you leave, we transfer it to you; a one-time {money(EXTRAS.domainReleaseFee)} transfer fee applies in your first 12 months.
          </p>
        </>
      )}

      {/* AI receptionist */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">Optional add-ons</h3>
      <AddonCard
        title="📞 AI receptionist"
        summary="Answers every call, books visits and answers questions about your prices and hours."
        price={<Price plus regular={AI.regularMonthly} payable={withCode(data, AI.bundleMonthly)} suffix="/mo" />}
        checked={hasAI}
        onToggle={() => toggle("ai_receptionist")}
        details={AI_ADDON_DETAILS}
      >
        <label className="intake-addon-upgrade">
          <input type="checkbox" checked={hasPremium} onChange={() => toggle("ai_premium")} disabled={!hasAI} />
          <span>
            <span className="text-ice font-semibold">Upgrade to Premium AI (+{money(AI.premiumMonthly)}/mo, not discounted)</span>
            <span className="block text-chrome">Claude (5.5 Sonnet) or ChatGPT (GPT 6.1 Sol), for longer and more detailed calls. Most businesses don&apos;t need it.</span>
          </span>
        </label>
        <Link href="/ai-receptionist" target="_blank" className="text-ice underline text-xs">How the AI receptionist works</Link>
      </AddonCard>
      <p className="text-chrome text-xs mt-3 mb-0">
        The AI monthly fee is {AI.bundleOffPercent}% lower with a website ({money(AI.bundleMonthly)} instead of {money(AI.regularMonthly)}).
        Coming soon: {ADDONS_SOON.join(" · ")}.
      </p>
      <p className="text-chrome text-xs mt-2 mb-0">
        Want a custom logo ({money(EXTRAS.logoDesign)} once; a simple text logo is free) or help running ads on Google, Facebook and Instagram (quoted)?
        Tell us in the notes on the last screen.
      </p>

      {/* Delivery */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">How fast should it go live?</h3>
      <div className="grid gap-3 mb-6">
        <Choice selected={data.delivery === "standard"} onClick={() => patch({ delivery: "standard" })}>
          <span className="text-ice font-semibold text-sm block">Standard · {PRICING.standardDaysMin} to {PRICING.standardDaysMax} business days · included</span>
          <span className="text-chrome text-sm">The usual pace. No extra fee.</span>
        </Choice>
        <Choice selected={data.delivery === "priority"} onClick={() => patch({ delivery: "priority" })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">Priority · {PRICING.priorityDays} business days</span>
              <span className="text-chrome text-sm">Added to your total now.</span>
            </span>
            <span className="shrink-0"><Price plus regular={PRICING.priorityFee} payable={withCode(data, PRICING.priorityFee)} /></span>
          </span>
        </Choice>
      </div>

      <Referral data={data} patch={patch} />
    </>
  );
}

// ── Step 4b: AI receptionist only ──────────────────────────────────
function StepAIOptions({ data, patch }: StepProps) {
  const hasPremium = data.addons.includes("ai_premium");
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Your AI receptionist</h2>
      <p className="text-chrome mb-4 text-sm">
        Here&apos;s what&apos;s included.{" "}
        <Link href="/ai-receptionist" target="_blank" className="text-ice underline">How it works</Link>
      </p>
      <IncludedList items={INCLUDED_AI} />

      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">Which AI answers your calls</h3>
      <div className="grid gap-3 mb-6">
        <Choice selected={!hasPremium} onClick={() => patch({ addons: data.addons.filter((a) => a !== "ai_premium") })}>
          <span className="text-ice font-semibold text-sm block">Standard · included</span>
          <span className="text-chrome text-sm">Uses ChatGPT (GPT 5.4 mini). Best for everyday calls: bookings, hours, prices and directions. Extra minutes: {money(AI.extraPackPrice)} per {AI.extraPackMinutes}-minute pack.</span>
        </Choice>
        <Choice selected={hasPremium} onClick={() => patch({ addons: [...data.addons.filter((a) => a !== "ai_premium"), "ai_premium"] })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">Premium</span>
              <span className="text-chrome text-sm">A smarter AI (Claude 5.5 Sonnet or ChatGPT GPT 6.1 Sol) for longer, more detailed calls. It doesn&apos;t add minutes.</span>
            </span>
            <span className="intake-price-now shrink-0">+{money(AI.premiumMonthly)}/mo</span>
          </span>
        </Choice>
      </div>
      <Referral data={data} patch={patch} />
    </>
  );
}

function Referral({ data, patch }: StepProps) {
  return (
    <label className="block">
      <span className="text-ice font-semibold text-sm">Referred by another business?</span>
      <input
        className="intake-input mt-2"
        value={data.referrer}
        placeholder="Their business name"
        onChange={(e) => patch({ referrer: e.target.value })}
      />
      <span className="text-chrome text-xs">
        If we confirm the referral, we apply another {PRICING.referralOffPercent}% off before billing.
      </span>
    </label>
  );
}

// ── Step 5: Review & pay ───────────────────────────────────────────
/** A date some days from now, e.g. "28 December 2026". */
function dateInDays(days: number): string {
  const d = new Date(Date.now() + days * 86400000);
  return d.toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" });
}

function StepReviewPay({ data, patch, onSubmit, onBack, submitting }: StepProps & { onSubmit: () => void; onBack: () => void; submitting: boolean }) {
  const [agreed, setAgreed] = useState(false);
  const [draftCode, setDraftCode] = useState(data.promoCode);
  const [codeRejected, setCodeRejected] = useState(false);
  const website = data.plan !== "ai_only";
  const hasAI = !website || data.addons.includes("ai_receptionist");
  const quote = computeQuote({ plan: data.plan as Plan, addons: data.addons, delivery: data.delivery, domain: data.domain, code: data.promoCode });
  const savedNow = quote.dueNowRegular - quote.dueNowPayable;
  const savedMonthly = Math.round((quote.monthlyLater - quote.monthlyPayable) * 100) / 100;
  const standard = `${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days`;

  const applyCode = () => {
    const code = draftCode.trim();
    setCodeRejected(code !== "" && !isChristmasCode(code));
    patch({ promoCode: isChristmasCode(code) ? "CHRISTMAS" : "" });
  };

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Review and pay</h2>
      <p className="text-chrome mb-6 text-sm">
        You pay the one-time setup today. Your first month after going live is free, so the monthly fee starts later, on the same card.
      </p>

      {/* Promo code */}
      <div className="intake-field">
        <label className="intake-label" htmlFor="promo">Discount code</label>
        <div className="intake-code-row">
          <input
            id="promo"
            className="intake-input"
            type="text"
            value={draftCode}
            autoCapitalize="characters"
            onChange={(e) => { setDraftCode(e.target.value); setCodeRejected(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCode(); } }}
          />
          <button type="button" className="btn btn-glass" onClick={applyCode}>Apply</button>
        </div>
        {quote.codeApplied ? (
          <p className="intake-promo is-on mt-2" role="status">
            ✓ CHRISTMAS applied. You save {money(savedNow)} today{savedMonthly > 0 ? ` and ${money(savedMonthly)} a month for your first ${PRICING.launchMonths} months` : ""}.
          </p>
        ) : codeRejected ? (
          <span className="text-chrome text-xs">
            We don&apos;t know that code. If you have another code, you can enter it on the payment page.
          </span>
        ) : null}
      </div>

      {/* Quote */}
      <div className="pane p-4 mb-4">
        <QuoteBlock title="Due today (one-time)" lines={quote.dueNowLines} regular={quote.dueNowRegular} payable={quote.dueNowPayable} suffix="" />
        <div className="h-px bg-white/10 my-3" />
        <p className="intake-free-month">🎁 First month free</p>
        <QuoteBlock title="Monthly, after your free first month" lines={quote.monthlyLines} regular={quote.monthlyRegular} payable={quote.monthlyPayable} suffix="/mo" />
        <p className="text-chrome text-xs mt-3 m-0">
          Nothing monthly is charged today. Your first monthly payment is on about <strong className="text-ice">{dateInDays(quote.trialDays)}</strong>:
          that allows for the build and then your free first month. If your launch is later, we move that date so the month after launch is still free.
          {hasAI && ` The free month includes ${AI.freeMonthMinutes} minutes of AI calls; after that the plan has ${AI.includedMinutes} minutes a month.`}
        </p>
        <p className="text-chrome text-xs mt-2 m-0">
          Prices in CAD, before GST. Crossed-out amounts are the regular prices.
          {quote.codeApplied && ` The discounted monthly price is for your first ${PRICING.launchMonths} months; after that it is ${money(quote.monthlyLater)}/mo.`}
          {website && ` Two change requests a month are included; extra ones are ${money(EXTRAS.extraRevision)} each.`}
          {website && data.languages.length > 0 && ` Languages: ${chosenLanguages(data).join(" and ")}.`}
        </p>
      </div>

      {/* When it will be ready */}
      <div className="pane p-4 mb-4 text-sm text-chrome">
        <p className="text-ice font-semibold m-0 mb-1">When it will be ready</p>
        <ul className="portal-list portal-list-yes m-0">
          {website && (
            <li>
              Website: {data.delivery === "priority" ? `${PRICING.priorityDays} business days (Priority)` : standard}, counted from the day we have your services, team and hours.
            </li>
          )}
          {hasAI && (
            <li>AI receptionist: {standard}, counted from the day you have given us everything it should know: hours, services, prices and common questions.</li>
          )}
        </ul>
      </div>

      <div className="intake-field">
        <label className="intake-label" htmlFor="notes">Anything else? (optional)</label>
        <textarea id="notes" className="intake-input" rows={4} maxLength={NOTES_MAX}
          placeholder="Special requests, instructions, or questions for us."
          value={data.notes} onChange={(e) => patch({ notes: e.target.value })} />
        <span className="text-chrome text-xs">Sent to our team with your order. Please don&apos;t include card numbers or health details.</span>
      </div>

      <div className="pane p-4 mb-4 text-sm text-chrome">
        <p className="m-0">
          <strong className="text-ice">Try it for a month, free.</strong> Still not happy after your first paid month?
          Tell us within {EXTRAS.guaranteeDays} days of that payment and we refund that monthly fee. One-time setup fees are not refunded once work has started.{" "}
          <Link href="/refund" target="_blank" className="text-ice underline">Refund policy</Link>
        </p>
      </div>

      <label className="flex items-start gap-3 mb-4 text-sm text-chrome">
        <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          I&apos;ve read{" "}
          <Link href={website ? "/services" : "/ai-receptionist"} target="_blank" className="text-ice underline">what&apos;s included</Link>{" "}
          and <Link href="/pricing" target="_blank" className="text-ice underline">what isn&apos;t</Link>, and I agree to the{" "}
          <Link href="/terms" target="_blank" className="text-ice underline">Terms</Link> and the{" "}
          <Link href="/privacy" target="_blank" className="text-ice underline">Privacy policy</Link>.
        </span>
      </label>

      <div className="intake-nav flex-col gap-3">
        <button className="btn btn-primary w-full text-base py-4" onClick={onSubmit} disabled={!agreed || submitting}>
          {submitting ? "Taking you to secure checkout…" : `Pay ${money(quote.dueNowPayable)} and get started`}
        </button>
        <button className="btn btn-glass w-full" onClick={onBack}>← Back</button>
        <p className="text-chrome text-xs text-center">
          Secure payment by Stripe. Cancel the monthly anytime. Questions:{" "}
          <a className="text-ice underline" href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer">Book a free call</a>.
        </p>
      </div>
    </>
  );
}

function QuoteBlock({
  title, lines, regular, payable, suffix,
}: {
  title: string;
  lines: Quote["dueNowLines"];
  regular: number;
  payable: number;
  suffix: string;
}) {
  return (
    <>
      <p className="text-ice font-semibold text-sm mb-2">{title}</p>
      {lines.map((line) => (
        <div key={line.label} className="flex justify-between gap-3 mb-1 text-sm">
          <span className="text-chrome">{line.label}</span>
          <span className={`shrink-0 ${line.payable !== line.regular ? "intake-saved" : "text-ice"}`}>
            {line.payable !== line.regular && (
              <span className="text-chrome line-through mr-2">{money(line.regular)}</span>
            )}
            {money(line.payable)}{suffix}
          </span>
        </div>
      ))}
      <div className="flex justify-between mt-2 pt-2 border-t border-white/10">
        <span className="text-ice font-semibold text-sm">Total</span>
        <span className={`font-semibold ${payable !== regular ? "intake-saved" : "text-ice"}`}>
          {payable !== regular && (
            <span className="text-chrome line-through mr-2 font-normal">{money(regular)}</span>
          )}
          {money(payable)}{suffix}
        </span>
      </div>
    </>
  );
}

function ConfirmationScreen({ data }: { data: IntakeData }) {
  const days = data.delivery === "priority" ? String(PRICING.priorityDays) : `${PRICING.standardDaysMin} to ${PRICING.standardDaysMax}`;
  const website = data.plan !== "ai_only";
  return (
    <div className="pane intake-pane text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="display text-2xl mb-3 text-ice">You&apos;re all set!</h2>
      <p className="text-chrome mb-2">
        Thanks — we&apos;ve got your request for <strong className="text-ice">{data.businessName}</strong>.
      </p>
      <p className="text-chrome mb-6">
        {website
          ? <>Next, we&apos;ll collect your services, team and hours, then build your site. We&apos;ll email
            <strong className="text-ice"> {data.email}</strong> your receipt and the first draft within {days} business days of having your details.</>
          : <>Next, we&apos;ll collect your hours, services and common questions to set up your AI receptionist. We&apos;ll email
            <strong className="text-ice"> {data.email}</strong> your receipt and next steps.</>}{" "}
        <a className="text-ice underline" href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer">Book a free call</a> if you want to talk it through.
      </p>
      <Link href="/onboarding" className="btn btn-primary mb-3">Add my details now →</Link>
      <div>
        <Link href="/demos" className="btn btn-glass">See a demo while you wait</Link>
      </div>
    </div>
  );
}

// ── Shared types ───────────────────────────────────────────────────
interface StepProps {
  data: IntakeData;
  patch: (partial: Partial<IntakeData>) => void;
}
