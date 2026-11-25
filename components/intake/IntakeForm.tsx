"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { track } from "@/lib/analytics";
import { useState, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { NOTES_MAX } from "@/lib/checkout";
import { ONBOARDING_SEED_KEY } from "@/lib/onboarding";
import { BOOKFRONT_SMS_OPT_IN } from "@/lib/sms-templates";
import { useIntakeCopy } from "@/lib/i18n/context";
import {
  AI_BOOKING,
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CHRISTMAS_PREPAID_MONTHS,
  clampTeamMembers,
  computeQuote,
  EXTRAS,
  firstMonthlyCharge,
  isChristmasCode,
  launchPrice,
  longDate,
  PRICING,
  RENEWAL,
  renewalMonthly,
  renewalPrice,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
  type AnyQuoteLine,
  type Delivery,
  type DomainChoice,
  type Plan,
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
  /** The "Need something else?" box on step 2; sent with the order as part of the notes. Old drafts lack it. */
  customRequest: string;
  /** "ai_receptionist" (website plans) and "ai_premium". The retired "animated" and "ai_booking" are stripped. */
  addons: string[];
  /** Extra team members beyond the one included (booking plan only, 0..TEAM_MEMBERS.maxExtra). */
  teamMembers: number;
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

/** Longest "Need something else?" text; with the "Custom request: " label it leaves room in NOTES_MAX. */
const CUSTOM_REQUEST_MAX = 600;

/** The notes sent with the order: their own notes, then the custom request, trimmed to NOTES_MAX. */
function notesForCheckout(data: IntakeData): string {
  const custom = data.customRequest.trim();
  if (!custom) return data.notes.trim().slice(0, NOTES_MAX);
  const tail = `Custom request: ${custom}`.slice(0, NOTES_MAX);
  const head = data.notes.trim().slice(0, Math.max(0, NOTES_MAX - tail.length - 2));
  return head ? `${head}\n\n${tail}` : tail;
}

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
  customRequest: "",
  addons: [],
  teamMembers: 0,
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
    data.teamMembers = clampTeamMembers(data.teamMembers);
    data.customRequest = typeof data.customRequest === "string" ? data.customRequest.slice(0, CUSTOM_REQUEST_MAX) : "";
    // "animated" is no longer offered and "ai_booking" is part of the AI plan: drop them from old drafts.
    data.addons = (Array.isArray(data.addons) ? data.addons : []).filter((a) => a !== "animated" && a !== AI_BOOKING.key);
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
  const c = useIntakeCopy();
  const noop = () => {};
  return (
    <div className="pane intake-pane">
      <ProgressBar step={1} />
      <StepContact data={defaultData()} patch={noop} />
      <div className="intake-nav">
        <span />
        <button className="btn btn-primary" disabled>{c.continue}</button>
      </div>
    </div>
  );
}

function ProgressBar({ step }: { step: number }) {
  const c = useIntakeCopy();
  return (
    <>
      <div className="intake-progress" role="progressbar" aria-valuenow={step} aria-valuemax={TOTAL_STEPS}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div key={i} className={`intake-progress-dot${i < step ? " active" : ""}`} />
        ))}
      </div>
      <p className="text-chrome text-sm mb-1">{c.stepOf(step, TOTAL_STEPS)}</p>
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
  const c = useIntakeCopy();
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
          notes: notesForCheckout(data),
          addons: data.addons.filter((a) => a !== "animated" && a !== AI_BOOKING.key),
          teamMembers: data.plan === "website" ? data.teamMembers : 0,
          delivery: data.delivery,
          domain: data.domain,
          ownDomain: data.ownDomain,
          wantedDomain: data.wantedDomain,
          languages: chosenLanguages(data),
          code: data.promoCode,
          referrer: data.referrer,
        }),
      });
      if (res.status === 409) {
        // The CHRISTMAS offer is full (first 1,000 businesses): drop the code and say so.
        patch({ promoCode: "" });
        setSubmitting(false);
        window.alert(c.s5.offerFull);
        return;
      }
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
            <button className="btn btn-glass" onClick={back}>{c.back}</button>
          ) : (
            <span />
          )}
          <button className="btn btn-primary" onClick={next} disabled={!stepIsValid(step, data)}>
            {step === TOTAL_STEPS - 1 ? c.reviewPay : c.continue}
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
      style={selected ? { borderColor: "var(--accent)", boxShadow: "0 0 0 2px var(--accent)" } : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** A price, with the regular price crossed out beside it when the code lowers it. */
function Price({ regular, payable, suffix = "", plus = false }: { regular: number; payable: number; suffix?: string; plus?: boolean }) {
  const c = useIntakeCopy();
  const unit = suffix === "/mo" ? c.perMonth : suffix;
  return (
    <span className="intake-price">
      {payable !== regular && <Was>{plus ? "+" : ""}{c.$(regular)}{unit}</Was>}
      <span className="intake-price-now">{plus ? "+" : ""}{c.$(payable)}{unit}</span>
    </span>
  );
}

/** What a price becomes with the code the person has applied (if any). */
function withCode(data: IntakeData, regular: number): number {
  return isChristmasCode(data.promoCode) ? launchPrice(regular) : regular;
}

/** The quote for everything chosen so far, with the given code (the person's own by default). */
function quoteOf(data: IntakeData, code: string = data.promoCode) {
  return computeQuote({
    plan: (data.plan || "website") as Plan,
    addons: data.addons,
    delivery: data.delivery,
    domain: data.domain,
    teamMembers: data.teamMembers,
    code,
  });
}

const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * A quote line's label in this language, with "× 3" for several extra team members. Once the
 * business name is known, the AI lines read "Custom AI receptionist for {name}" (Harry, 2026-11-19).
 */
function lineLabel(c: ReturnType<typeof useIntakeCopy>, l: AnyQuoteLine, business: string, codeApplied = false): string {
  const biz = business.trim();
  const base =
    codeApplied && l.key === "aiBundle" ? c.linesCode.aiBundle
    : codeApplied && l.key === "aiAlone" ? c.linesCode.aiAlone
    : c.lines[l.key];
  const text = biz && base.startsWith(c.planNames.ai) ? c.aiFor(biz) + base.slice(c.planNames.ai.length) : base;
  return `${text}${(l.quantity ?? 1) > 1 ? ` × ${l.quantity}` : ""}`;
}

/** Steps 2 to 4: what the choices so far add up to. */
function RunningTotal({ data }: { data: IntakeData }) {
  const c = useIntakeCopy();
  if (!data.plan) return null;
  const quote = quoteOf(data);
  const from = longDate(firstMonthlyCharge(quote), c.dateLocale);
  return (
    <div className="intake-running" aria-live="polite">
      <span>
        <span className="intake-running-label">{c.running.today}</span>
        <Price regular={quote.todayRegular} payable={quote.todayPayable} />
      </span>
      {quote.codeApplied ? (
        <span>
          <span className="intake-running-label">{c.running.perMonthCode}</span>
          <Price regular={cents(quote.todayPayable / quote.prepaidMonths)} payable={cents(quote.todayPayable / quote.prepaidMonths)} suffix="/mo" />
        </span>
      ) : (
        <span>
          <span className="intake-running-label">{c.running.from(from)}</span>
          <Price regular={quote.monthlyLater} payable={quote.monthlyLater} suffix="/mo" />
        </span>
      )}
    </div>
  );
}

/** Street address with suggestions from Google (Canada). Typing freely always works. */
function AddressField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const c = useIntakeCopy();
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
      <input id="address" className="intake-input" type="text" placeholder={c.s3.addressPh} maxLength={200}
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

/**
 * What the order includes, built from what is ticked (Harry, 2026-11-20): the Business website
 * leaves out online booking and reminders, the booking plan shows them without "(with the
 * booking plan)", changes match the plan, and the AI receptionist's first two rows join when it
 * is ticked.
 */
function websiteIncluded(c: ReturnType<typeof useIntakeCopy>, booking: boolean, ai: boolean): [string, string, string][] {
  const rows = c.includedWebsite
    .filter(([icon]) => booking || (icon !== "📅" && icon !== "✉️"))
    .map(([icon, title, body]): [string, string, string] =>
      icon === "✏️" ? [icon, title, booking ? c.changesBooking : c.changesBasic] : [icon, title.replace(/\s*\([^)]*\)$/, ""), body]);
  return ai ? [...rows, ...c.includedAi.slice(0, 2)] : rows;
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
  const c = useIntakeCopy();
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
        {c.s4.detailsToggle} <span aria-hidden>{open ? "▲" : "▼"}</span>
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
// A build-your-plan grid, like a computer maker's configurator (Harry, 2026-11-17): one row per
// product, the plain version on the left and its upgrade on the right, with a summary beside it
// that says what is paid today and from which date the monthly fee runs (ADR 0020).

/**
 * One price line on a tile: a label ("Setup, one time", "Monthly"), the price, and with CHRISTMAS
 * the regular price crossed out before it. Always the tile's OWN price, never a running total.
 */
interface TilePriceRow {
  label: string;
  now: string;
  was?: string;
  note?: string;
}

/** A regular price, crossed out, that screen readers announce as the regular price. */
function Was({ children, className = "intake-price-was" }: { children: ReactNode; className?: string }) {
  const c = useIntakeCopy();
  return <s className={className}><span className="sr-only">{c.regularSr} </span>{children}</s>;
}

const SELECT_BAR_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * One of the three vertical plan tiles (radio behaviour, Run 9b): when selected, a small bar at the
 * top of the tile shows "What's included" (expands details inline) and "See the demos" (opens the
 * matching demo in a new tab), with subtle motion respecting prefers-reduced-motion.
 */
function ConfigTile({
  id, on, onClick, tag, name, body, pointsTitle, points, rows, sub,
  detailsTitle, details, detailsOpen, onToggleDetails, demoHref,
  whatsIncludedLabel, hideDetailsLabel, seeDemosLabel, barLabel,
}: {
  id: string;
  on: boolean;
  onClick: () => void;
  tag: string;
  name: string;
  body: string;
  pointsTitle?: string;
  points?: string[];
  rows: TilePriceRow[];
  sub?: string;
  detailsTitle: string;
  details: string[];
  detailsOpen: boolean;
  onToggleDetails: () => void;
  demoHref: string;
  whatsIncludedLabel: string;
  hideDetailsLabel: string;
  seeDemosLabel: string;
  barLabel: string;
}) {
  const reduce = useReducedMotion();
  const isDetailsOpen = on && detailsOpen;
  return (
    <div className="cfg-cell">
      <div
        data-tile={id}
        className={`pane cfg-tile${on ? " is-on" : ""}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          onClick();
        }}
      >
        <AnimatePresence initial={false}>
          {on && (
            <motion.div
              key="bar"
              className="cfg-bar"
              role="group"
              aria-label={barLabel}
              initial={reduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: SELECT_BAR_EASE }}
            >
              <button
                type="button"
                className={`cfg-bar-link${isDetailsOpen ? " is-open" : ""}`}
                aria-expanded={isDetailsOpen}
                aria-controls={`cfg-details-${id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDetails();
                }}
              >
                <span>{isDetailsOpen ? hideDetailsLabel : whatsIncludedLabel}</span>
                <span className="cfg-bar-chev" aria-hidden>▾</span>
              </button>
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="cfg-bar-link"
                onClick={(e) => e.stopPropagation()}
              >
                {seeDemosLabel} →
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {isDetailsOpen && (
            <motion.div
              key="details"
              id={`cfg-details-${id}`}
              className="cfg-details"
              role="region"
              aria-label={detailsTitle}
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.18, ease: SELECT_BAR_EASE }}
            >
              <ul className="cfg-details-list">
                {details.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className="cfg-tile-body"
          aria-pressed={on}
          onClick={onClick}
        >
          <span className="cfg-tick" aria-hidden>✓</span>
          <span className="cfg-tag">{tag}</span>
          <span className="cfg-name">{name}</span>
          <span className="cfg-body">{body}</span>
          {points && (
            <span className="cfg-points">
              {pointsTitle && <span className="cfg-points-title">{pointsTitle}</span>}
              {points.map((p) => <span key={p}>✓ {p}</span>)}
            </span>
          )}
          <span className="cfg-price">
            {rows.map((row) => (
              <span key={row.label} className="cfg-price-row">
                <span className="cfg-price-note">{row.label}</span>
                <span className="cfg-price-val">
                  {row.was && <Was className="cfg-price-was">{row.was}</Was>}
                  <span className={`cfg-price-main${row.was ? " is-deal" : ""}`}>{row.now}</span>
                  {row.note && <span className="cfg-price-rownote">{row.note}</span>}
                </span>
              </span>
            ))}
            {sub && <span className="cfg-price-sub">{sub}</span>}
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * The order summary beside the grid (ADR 0021): "Today" and "Monthly" without a code (setup +
 * first month, then monthly from next month); "Today" and "From month 13" with CHRISTMAS (setup +
 * 12 prepaid months), with the first-year saving. The CHRISTMAS box here sets the same code as the
 * field on the last step. Then the price lock and the bonuses. Dates are worked out from today.
 */
function PlanSummary({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  const $ = c.$;
  const offerOpen = isChristmasCode("CHRISTMAS");
  const months = CHRISTMAS_PREPAID_MONTHS;
  const coded = isChristmasCode(data.promoCode);
  const toggleCode = () => patch({ promoCode: coded ? "" : "CHRISTMAS" });
  if (!data.plan) {
    // The code box stays here with nothing picked, so a ticked code can always be unticked.
    return (
      <aside className="pane cfg-summary">
        <p className="cfg-sum-title">{c.sum.yourPlan}</p>
        <p className="text-chrome text-sm m-0 mb-3">{c.sum.pick}</p>
        {offerOpen && (
          <label className={`cfg-sum-code${coded ? " is-on" : ""}`}>
            <input type="checkbox" checked={coded} onChange={toggleCode} />
            <span><strong>{c.sum.codeToggle}</strong> {c.sum.codeHintEmpty(months)}</span>
          </label>
        )}
        <Bonuses website />
      </aside>
    );
  }
  const plan = data.plan as Plan;
  const website = plan !== "ai_only";
  const q = quoteOf(data);
  const offer = quoteOf(data, "CHRISTMAS");
  const today = new Date();
  const next = firstMonthlyCharge(q, today);
  const includes = [
    q.textsMonthly > 0 ? c.sum.texts(q.textsMonthly) : "",
    q.aiMinutesMonthly > 0
      ? q.codeApplied
        ? c.sum.minutesCode(AI.baseMinutes, AI.bonusMinutes)
        : c.sum.minutes(AI.baseMinutes)
      : "",
  ].filter(Boolean);
  /** Every line of the order with its own price: setups, then monthly fees per month. */
  const label = (l: AnyQuoteLine) => lineLabel(c, l, data.businessName, q.codeApplied);
  const lines = [
    ...q.allDueNowLines.map((l) => ({ key: l.key, label: label(l), regular: l.regular, payable: l.payable, suffix: "" })),
    ...q.allMonthlyLines.map((l) => ({ key: l.key, label: label(l), regular: l.regular, payable: l.payable, suffix: "/mo" })),
  ];
  const discount = cents(q.todayRegular - q.todayPayable);

  return (
    <aside className="pane cfg-summary" aria-live="polite">
      <p className="cfg-sum-title">{c.sum.yourPlan}</p>
      <ul className="cfg-sum-lines">
        {lines.map((l) => (
          <li key={l.key}>
            <span>{l.label}</span>
            <Price regular={l.regular} payable={l.payable} suffix={l.suffix} />
          </li>
        ))}
      </ul>

      {q.codeApplied && discount > 0 && (
        <div className="cfg-sum-row cfg-sum-discount">
          <span className="cfg-sum-label">{c.sum.codeApplied}</span>
          <span className="deal-now">−{$(discount)}</span>
        </div>
      )}
      <div className="cfg-sum-row">
        <span>
          <span className="cfg-sum-label">{q.codeApplied ? c.sum.todayCode(months) : c.sum.today}</span>
          {!q.codeApplied && <span className="cfg-sum-small">{c.sum.todaySmall}</span>}
        </span>
        <Price regular={q.todayRegular} payable={q.todayPayable} />
      </div>
      {q.codeApplied && (
        <p className="cfg-sum-permonth">{c.sum.perMonthYear($(cents(q.todayPayable / months)))}</p>
      )}
      {!q.codeApplied && (
        <div className="cfg-sum-row">
          <span>
            <span className="cfg-sum-label">{c.sum.monthly}</span>
            <span className="cfg-sum-small">{c.sum.monthlySmall}</span>
          </span>
          <Price regular={q.monthlyLater} payable={q.monthlyLater} suffix="/mo" />
        </div>
      )}
      {includes.length > 0 && <p className="cfg-sum-includes">{includes.join(" · ")}</p>}

      <ol className="cfg-sum-dates">
        <li><strong>{longDate(today, c.dateLocale)}</strong>{q.codeApplied ? c.sum.todayLineCode($(q.todayPayable), months) : c.sum.todayLine($(q.todayPayable))}</li>
        {!q.codeApplied && <li><strong>{longDate(next, c.dateLocale)}</strong>{c.sum.starts($(q.monthlyLater))}</li>}
      </ol>

      {offerOpen && (
        <label className={`cfg-sum-code${q.codeApplied ? " is-on" : ""}`}>
          <input type="checkbox" checked={q.codeApplied} onChange={toggleCode} />
          <span>
            <strong>{c.sum.codeToggle}</strong>{" "}
            {q.codeApplied ? c.sum.codeOn($(q.yearSavings), months) : c.sum.codeHint($(offer.todayPayable), $(offer.yearSavings), months)}
          </span>
        </label>
      )}

      {q.codeApplied && <p className="cfg-sum-lock">{c.sum.yearTwo($(renewalMonthly(q)), $(q.monthlyLater), RENEWAL.offPercent)}</p>}

      <Bonuses website={website} />
      <p className="text-chrome text-xs m-0 mt-3">{c.sum.cad}</p>
    </aside>
  );
}

/** The bonus box: styled like the upgrade tiles so it stands apart from the prices. */
function Bonuses({ website }: { website: boolean }) {
  const c = useIntakeCopy();
  return (
    <div className="cfg-bonus">
      <p className="cfg-bonus-title">{c.sum.bonusTitle}</p>
      <ul>
        {website && <li><strong>{c.sum.bilingualStrong}</strong> {c.sum.bilingual}</li>}
        <li>
          <strong>{c.sum.cancelStrong}</strong> {c.sum.cancel}{" "}
          <Link href="/refund" target="_blank" className="underline">{c.sum.details}</Link>
        </li>
        <li><strong>{c.sum.anytimeStrong}</strong> {c.sum.anytime}</li>
      </ul>
    </div>
  );
}

type TileId = "basic" | "booking" | "ai";
const TILE_PLAN: Record<TileId, Plan> = { basic: "website_basic", booking: "website", ai: "ai_only" };

function StepPlanAndType({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  const t = c.s2;
  const $ = c.$;
  const [customOpen, setCustomOpen] = useState(() => data.customRequest !== "");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const site: "" | "website" | "website_basic" = data.plan === "website" || data.plan === "website_basic" ? data.plan : "";
  const wantsWebsite = site !== "";
  const wantsAI = data.plan === "ai_only" || (wantsWebsite && data.addons.includes("ai_receptionist"));
  const premium = wantsAI && data.addons.includes("ai_premium");
  const code = isChristmasCode(data.promoCode);
  const offerOpen = isChristmasCode("CHRISTMAS");
  const months = CHRISTMAS_PREPAID_MONTHS;

  /**
   * Every choice writes the whole selection, so the plan and add-ons can never disagree.
   * The retired "animated" and "ai_booking" add-ons are always dropped (the AI plan includes booking).
   */
  const set = (next: { site: "" | "website" | "website_basic"; ai: boolean; premium: boolean }) => {
    const keep = data.addons.filter((a) => !["animated", "ai_receptionist", "ai_premium", AI_BOOKING.key].includes(a));
    const addons = [
      ...keep,
      ...(next.site && next.ai ? ["ai_receptionist"] : []),
      ...(next.ai && next.premium ? ["ai_premium"] : []),
    ];
    const teamMembers = next.site === "website" ? data.teamMembers : 0;
    if (next.site) patch({ plan: next.site, addons, teamMembers });
    else if (next.ai) patch({ plan: "ai_only", addons, teamMembers: 0 });
    else patch({ plan: "", addons: [], teamMembers: 0 });
  };
  const pickTile = (id: TileId) => {
    if (data.plan === TILE_PLAN[id]) return;
    setDetailsOpen(false);
    if (id === "ai") set({ site: "", ai: true, premium });
    else set({ site: TILE_PLAN[id] as "website" | "website_basic", ai: wantsWebsite && wantsAI, premium: wantsWebsite && premium });
  };

  const mo = c.perMonth;
  /**
   * A tile's own price (ADR 0021), the same whatever else is ticked. Without the code: setup, then
   * monthly, and what the first year costs with CHRISTMAS. With the code: each line crossed out ->
   * discounted, then what the tile adds to today's charge (setup + 12 months) and the fee from month 13.
   */
  const tilePrice = (setup: number, monthly: number, plus = false): { rows: TilePriceRow[]; sub?: string } => {
    const sign = plus ? "+" : "";
    const setupLabel = plus ? t.noteSetupAdd : t.noteSetup;
    return code
      ? {
          rows: [
            { label: setupLabel, was: `${sign}${$(setup)}`, now: `${sign}${$(launchPrice(setup))}` },
            { label: t.monthlyLabel, was: `${sign}${$(monthly)}${mo}`, now: `${sign}${$(launchPrice(monthly))}${mo}`, note: t.monthsPaid(months) },
          ],
          sub: t.laterCode($(renewalPrice(monthly)), RENEWAL.offPercent),
        }
      : {
          rows: [
            { label: setupLabel, now: `${sign}${$(setup)}` },
            { label: t.monthlyLabel, now: `${sign}${$(monthly)}${mo}` },
          ],
          sub: offerOpen ? t.yearHint(PRICING.launchOffPercent) : undefined,
        };
  };

  const aiSetup = site === "website_basic" ? AI.setupWithBasic : AI.setupWithBooking;
  const team = data.teamMembers;
  const setTeam = (n: number) => patch({ teamMembers: clampTeamMembers(n) });
  const addAiPrice = tilePrice(aiSetup, AI.bundleMonthly, true);
  const toggleCustom = () => {
    if (customOpen) patch({ customRequest: "" });
    setCustomOpen(!customOpen);
  };
  const toggleDetails = () => setDetailsOpen((open) => !open);

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
      <p className="text-chrome mb-5 text-sm">{t.lead}</p>

      <div className="cfg-layout">
        <div className="cfg-main">
          <div className="cfg-grid cfg-grid-3" role="group" aria-label={t.title}>
            <ConfigTile id="basic" on={data.plan === "website_basic"} onClick={() => pickTile("basic")}
              tag={t.tagBasic} name={t.websiteName} body={t.basicBody} points={t.basicPoints}
              detailsTitle={c.info.basic.title} details={c.info.basic.items}
              detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#website"
              whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
              barLabel={t.tileBarLabel(t.websiteName)}
              {...tilePrice(PRICING.basicSetupRegular, PRICING.basicMonthlyRegular)} />
            <ConfigTile id="booking" on={data.plan === "website"} onClick={() => pickTile("booking")}
              tag={t.tagBooking} name={t.onlineBookingName} body={t.onlineBookingSub} points={t.bookingPoints}
              detailsTitle={c.info.booking.title} details={c.info.booking.items}
              detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#booking"
              whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
              barLabel={t.tileBarLabel(t.onlineBookingName)}
              {...tilePrice(PRICING.setupRegular, PRICING.monthlyRegular)} />
            <ConfigTile id="ai" on={data.plan === "ai_only"} onClick={() => pickTile("ai")}
              tag={t.tagAlone} name={t.aiTileName} body={t.aiTileBody}
              pointsTitle={t.aiSetupTitle} points={[...t.aiSetupItems, t.aiTileTexts(AI_TILE.texts)]}
              detailsTitle={c.info.aiTile.title} details={c.info.aiTile.items}
              detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#ai"
              whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
              barLabel={t.tileBarLabel(t.aiTileName)}
              {...tilePrice(AI_TILE.setup, AI_TILE.monthly)} />
          </div>
          <p className="cfg-row-foot">
            {t.textsNote(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember, $(SMS_ALLOWANCE.blockPrice), SMS_ALLOWANCE.blockSize, SMS_ALLOWANCE.oneTextChars)}{" "}
            {wantsAI && <>{t.overage(AI.extraPackMinutes, $(AI.extraPackPrice))}{" "}</>}
            {t.carrierShort}
          </p>

          {data.plan && (
            <section className="cfg-addons" aria-label={t.addonsTitle}>
              <h3 className="cfg-row-title">{t.addonsTitle}</h3>
              {wantsWebsite && (
                <label className={`cfg-check${wantsAI ? " is-on" : ""}`}>
                  <input type="checkbox" checked={wantsAI} onChange={() => set({ site, ai: !wantsAI, premium: false })} />
                  <span className="cfg-check-text">
                    <strong>{t.addAi}</strong>
                    <span>{t.addAiBody(AI.bundleOffPercent)}</span>
                    <span className="cfg-check-price">
                      {addAiPrice.rows.map((row) => (
                        <span key={row.label} className="nowrap">
                          {row.label}: {row.was && <Was className="cfg-price-was">{row.was}</Was>} <strong>{row.now}</strong>
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              )}
              {wantsAI && (
                <label className={`cfg-check${premium ? " is-on" : ""}`}>
                  <input type="checkbox" checked={premium} onChange={() => set({ site, ai: true, premium: !premium })} />
                  <span className="cfg-check-text">
                    <strong>{t.addPremium}</strong>
                    <span>{t.addPremiumBody}</span>
                    <span className="cfg-check-price">
                      <span className="nowrap"><strong>{t.premiumPrice}</strong></span>
                    </span>
                  </span>
                </label>
              )}
              {site === "website" && (
                <div className="cfg-team">
                  <div>
                    <p className="cfg-team-title">{t.teamTitle}</p>
                    <p className="cfg-team-body">
                      {t.teamBody($(TEAM_MEMBERS.setupFee), $(TEAM_MEMBERS.monthly), TEAM_MEMBERS.textsEach, TEAM_MEMBERS.maxExtra)}
                    </p>
                    {code && (
                      <p className="cfg-team-code">
                        {t.teamCode}{" "}
                        <span className="nowrap"><Was>+{$(TEAM_MEMBERS.setupFee)}</Was> <span className="deal-now">+{$(TEAM_MEMBERS.setupLaunch)}</span> {t.setupWord}</span>
                        {" · "}
                        <span className="nowrap"><Was>{$(TEAM_MEMBERS.monthly)}{mo}</Was> <span className="deal-now">{$(TEAM_MEMBERS.monthlyLaunch)}{mo}</span></span>
                      </p>
                    )}
                  </div>
                  <div className="cfg-stepper" role="group" aria-label={t.teamTitle}>
                    <button type="button" aria-label={t.teamLess} disabled={team <= 0} onClick={() => setTeam(team - 1)}>−</button>
                    <output aria-live="polite">{t.teamCount(team)}</output>
                    <button type="button" aria-label={t.teamMore} disabled={team >= TEAM_MEMBERS.maxExtra} onClick={() => setTeam(team + 1)}>+</button>
                  </div>
                </div>
              )}
            </section>
          )}

          <section className="cfg-custom">
            <label className={`cfg-check${customOpen ? " is-on" : ""}`}>
              <input type="checkbox" checked={customOpen} onChange={toggleCustom} />
              <span className="cfg-check-text">
                <strong>{t.customLabel}</strong>
              </span>
            </label>
            <div className={`cfg-expand${customOpen ? " is-open" : ""}`} inert={!customOpen}>
              <div className="cfg-expand-inner">
                <div className="cfg-custom-body">
                  <label className="cfg-custom-help" htmlFor="custom-request">{t.customBody}</label>
                  <textarea id="custom-request" className="intake-input" rows={3} maxLength={CUSTOM_REQUEST_MAX}
                    placeholder={t.customPh} value={data.customRequest}
                    onChange={(e) => patch({ customRequest: e.target.value })} />
                  <Link href="/about#contact" target="_blank" className="cfg-custom-link">{t.customContact} ↗</Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="cfg-side">
          <PlanSummary data={data} patch={patch} />
        </div>
      </div>

      <h3 className="text-ice font-semibold mb-1 mt-6">{t.typeTitle}</h3>
      <p className="text-chrome mb-4 text-sm">{t.typeLead}</p>
      <div className="intake-type-grid">
        {BUSINESS_TYPES.map((bt) => (
          <button
            key={bt.id}
            className={`intake-type-btn${data.businessType === bt.id ? " selected" : ""}`}
            onClick={() => patch({ businessType: bt.id })}
          >
            <span className="intake-type-icon">{bt.icon}</span>
            {c.types[bt.id]}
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
  const c = useIntakeCopy();
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{c.s1.title}</h2>
      <p className="text-chrome mb-6 text-sm">{c.s1.lead}</p>
      <div className="intake-field">
        <label className="intake-label" htmlFor="owner-name">{c.s1.name}</label>
        <input id="owner-name" className="intake-input" type="text" placeholder={c.s1.namePh}
          value={data.ownerName} onChange={(e) => patch({ ownerName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="email">{c.s1.email}</label>
        <input id="email" className="intake-input" type="email" placeholder="you@example.com"
          value={data.email} onChange={(e) => patch({ email: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="phone">{c.s1.phone}</label>
        <input id="phone" className="intake-input" type="tel" placeholder={c.s1.phonePh}
          value={data.phone} onChange={(e) => patch({ phone: e.target.value })} />
        {/* SMS opt-in: optional and unticked; signing up never requires it (carrier rule). */}
        <label className="sms-optin-panel mt-3">
          <input type="checkbox" className="sms-optin-box" checked={data.smsOptIn}
            onChange={(e) => patch({ smsOptIn: e.target.checked })} />
          <span>
            {BOOKFRONT_SMS_OPT_IN}{" "}
            <Link href="/terms" target="_blank" className="underline">{c.s1.terms}</Link>
            {" · "}
            <Link href="/privacy" target="_blank" className="underline">{c.s1.privacy}</Link>
            {" · "}
            <Link href="/messaging" target="_blank" className="underline">{c.s1.messaging}</Link>
          </span>
        </label>
      </div>
    </>
  );
}

// ── Step 3: Business info ──────────────────────────────────────────
function StepBusinessInfo({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{c.s3.title}</h2>
      <p className="text-chrome mb-6 text-sm">{c.s3.lead}</p>

      <div className="intake-field">
        <label className="intake-label" htmlFor="biz-name">{c.s3.name}</label>
        <input id="biz-name" className="intake-input" type="text" placeholder={c.s3.namePh}
          value={data.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="city">{c.s3.city}</label>
        <input id="city" className="intake-input" type="text" placeholder={c.s3.cityPh}
          value={data.city} onChange={(e) => patch({ city: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="address">{c.s3.address}</label>
        <AddressField value={data.address} onChange={(address) => patch({ address })} />
        <span className="text-chrome text-xs">{c.s3.addressNote}</span>
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="tax-info">{c.s3.tax}</label>
        <input id="tax-info" className="intake-input" type="text" placeholder="123456789 RT0001" maxLength={100}
          value={data.taxInfo} onChange={(e) => patch({ taxInfo: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="instagram">{c.s3.instagram}</label>
        <input id="instagram" className="intake-input" type="text" placeholder="@yourbusiness"
          value={data.instagram} onChange={(e) => patch({ instagram: e.target.value })} />
      </div>
    </>
  );
}

// ── Step 4a: Website options ───────────────────────────────────────
function StepWebsiteOptions({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  const t = c.s4;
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
      <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
      <p className="text-chrome mb-4 text-sm">
        {t.lead}{" "}
        <Link href="/services" target="_blank" className="text-ice underline">{t.seeAll}</Link>
      </p>
      <IncludedList items={websiteIncluded(c, data.plan === "website", data.addons.includes("ai_receptionist"))} />

      {/* Languages */}
      <h3 className="text-ice font-semibold text-sm mb-1 mt-6">{t.langTitle}</h3>
      <p className="text-chrome text-xs mb-2">{t.langBody}</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {LANGUAGES.map((lang) => {
          const on = data.languages.includes(lang);
          const full = !on && data.languages.length >= EXTRAS.includedLanguages;
          return (
            <button key={lang} type="button" aria-pressed={on} disabled={full}
              className={`btn text-sm ${on ? "btn-primary" : "btn-glass"}`} onClick={() => toggleLanguage(lang)}>
              {on ? "✓ " : ""}{c.langNames[lang] ?? lang}
            </button>
          );
        })}
      </div>
      {data.languages.includes("Other") && (
        <input className="intake-input mb-2" placeholder={t.otherLangPh} value={data.otherLanguage}
          onChange={(e) => patch({ otherLanguage: e.target.value })} />
      )}

      {/* Web address */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">{t.addrTitle}</h3>
      <div className="grid gap-3 mb-2">
        <Choice selected={data.domain === "subdomain"} onClick={() => patch({ domain: "subdomain" })}>
          <span className="text-ice font-semibold text-sm block">{t.free}</span>
          <span className="text-chrome text-sm">{t.freeBody}</span>
        </Choice>
        <Choice selected={data.domain === "own"} onClick={() => patch({ domain: "own" })}>
          <span className="text-ice font-semibold text-sm block">{t.own}</span>
          <span className="text-chrome text-sm">{t.ownBody}</span>
        </Choice>
        <Choice selected={data.domain === "managed"} onClick={() => patch({ domain: "managed" })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">{t.ca}</span>
              <span className="text-chrome text-sm">{t.caBody}</span>
            </span>
            <span className="shrink-0"><Price plus regular={EXTRAS.managedDomainMonthly} payable={withCode(data, EXTRAS.managedDomainMonthly)} suffix="/mo" /></span>
          </span>
        </Choice>
      </div>
      {data.domain === "own" && (
        <input className="intake-input mb-2" placeholder={t.ownPh} value={data.ownDomain}
          onChange={(e) => patch({ ownDomain: e.target.value })} />
      )}
      {data.domain === "managed" && (
        <>
          <input className="intake-input mb-1" placeholder={t.wantedPh} maxLength={200}
            value={data.wantedDomain} onChange={(e) => patch({ wantedDomain: e.target.value })} />
          <p className="text-chrome text-xs mb-2">{t.wantedNote}</p>
        </>
      )}

      {/* AI receptionist */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">{t.addonsTitle}</h3>
      <AddonCard
        title={t.aiTitle}
        summary={t.aiSummary}
        price={
          <span className="flex flex-col items-end gap-1">
            <Price plus regular={data.plan === "website_basic" ? AI.setupWithBasic : AI.setupWithBooking}
              payable={withCode(data, data.plan === "website_basic" ? AI.setupWithBasic : AI.setupWithBooking)} suffix={` ${c.s2.setupWord}`} />
            <Price plus regular={AI.bundleMonthly} payable={withCode(data, AI.bundleMonthly)} suffix="/mo" />
          </span>
        }
        checked={hasAI}
        onToggle={() => toggle("ai_receptionist")}
        details={c.aiDetails}
      >
        <label className="intake-addon-upgrade">
          <input type="checkbox" checked={hasPremium} onChange={() => toggle("ai_premium")} disabled={!hasAI} />
          <span>
            <span className="text-ice font-semibold">{t.premiumUp}</span>
            <span className="block text-chrome">{t.premiumUpBody}</span>
          </span>
        </label>
        <Link href="/ai-receptionist" target="_blank" className="text-ice underline text-xs">{t.howAi}</Link>
      </AddonCard>
      <p className="text-chrome text-xs mt-3 mb-0">
        {t.aiLower} {t.soonPrefix} {c.soon.join(" · ")}.
      </p>
      <p className="text-chrome text-xs mt-2 mb-0">
        {t.logoAds}
      </p>

      {/* Delivery */}
      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">{t.speedTitle}</h3>
      <div className="grid gap-3 mb-6">
        <Choice selected={data.delivery === "standard"} onClick={() => patch({ delivery: "standard" })}>
          <span className="text-ice font-semibold text-sm block">{t.standard}</span>
          <span className="text-chrome text-sm">{t.standardBody}</span>
        </Choice>
        <Choice selected={data.delivery === "priority"} onClick={() => patch({ delivery: "priority" })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">{t.priority}</span>
              <span className="text-chrome text-sm">{t.priorityBody}</span>
            </span>
            <span className="shrink-0"><Price plus regular={PRICING.priorityFee} payable={PRICING.priorityFee} /></span>
          </span>
        </Choice>
      </div>

      <Referral data={data} patch={patch} />
    </>
  );
}

// ── Step 4b: AI receptionist only ──────────────────────────────────
function StepAIOptions({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  const t = c.s4ai;
  const hasPremium = data.addons.includes("ai_premium");
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
      <p className="text-chrome mb-4 text-sm">
        {t.lead}{" "}
        <Link href="/ai-receptionist" target="_blank" className="text-ice underline">{t.how}</Link>
      </p>
      <IncludedList items={c.includedAi} />

      <h3 className="text-ice font-semibold text-sm mb-2 mt-6">{t.which}</h3>
      <div className="grid gap-3 mb-6">
        <Choice selected={!hasPremium} onClick={() => patch({ addons: data.addons.filter((a) => a !== "ai_premium") })}>
          <span className="text-ice font-semibold text-sm block">{t.standard}</span>
          <span className="text-chrome text-sm">{t.standardBody}</span>
        </Choice>
        <Choice selected={hasPremium} onClick={() => patch({ addons: [...data.addons.filter((a) => a !== "ai_premium"), "ai_premium"] })}>
          <span className="flex items-center justify-between gap-3">
            <span>
              <span className="text-ice font-semibold text-sm block">{t.premium}</span>
              <span className="text-chrome text-sm">{t.premiumBody}</span>
            </span>
            <span className="intake-price-now shrink-0">{c.s2.premiumPrice}</span>
          </span>
        </Choice>
      </div>
      <Referral data={data} patch={patch} />
    </>
  );
}

function Referral({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  return (
    <label className="block">
      <span className="text-ice font-semibold text-sm">{c.referral.title}</span>
      <input
        className="intake-input mt-2"
        value={data.referrer}
        placeholder={c.referral.ph}
        onChange={(e) => patch({ referrer: e.target.value })}
      />
      <span className="text-chrome text-xs">
        {c.referral.note}
      </span>
    </label>
  );
}

// ── Step 5: Review & pay ───────────────────────────────────────────
function StepReviewPay({ data, patch, onSubmit, onBack, submitting }: StepProps & { onSubmit: () => void; onBack: () => void; submitting: boolean }) {
  const c = useIntakeCopy();
  const t = c.s5;
  const $ = c.$;
  const [agreed, setAgreed] = useState(false);
  const [draftCode, setDraftCode] = useState(data.promoCode);
  const [codeRejected, setCodeRejected] = useState(false);
  const website = data.plan !== "ai_only";
  const hasAI = !website || data.addons.includes("ai_receptionist");
  const quote = quoteOf(data);
  const months = quote.prepaidMonths;
  const nextCharge = longDate(firstMonthlyCharge(quote), c.dateLocale);
  /** A line's label in this language, with "× 3" for several extra team members. */
  const label = (l: AnyQuoteLine) => lineLabel(c, l, data.businessName, quote.codeApplied);
  // Today: one-time lines, then each monthly line for the first month, or for the 12 prepaid months.
  const todayLines = [
    ...quote.allDueNowLines.map((l) => ({ label: label(l), regular: l.regular, payable: l.payable })),
    ...quote.allMonthlyLines.map((l) =>
      months > 0
        ? { label: c.prepaidOf(label(l), months), regular: cents(l.regular * months), payable: cents(l.payable * months) }
        : { label: c.firstMonthOf(label(l)), regular: l.regular, payable: l.payable },
    ),
  ];
  const monthlyLines = quote.allMonthlyLines.map((l) => ({ label: label(l), regular: l.later, payable: l.later }));

  const applyCode = () => {
    const code = draftCode.trim();
    setCodeRejected(code !== "" && !isChristmasCode(code));
    patch({ promoCode: isChristmasCode(code) ? "CHRISTMAS" : "" });
  };

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
      <p className="text-chrome mb-6 text-sm">{quote.codeApplied ? t.leadCode(nextCharge, months) : t.lead(nextCharge)}</p>

      {/* Promo code */}
      <div className="intake-field">
        <label className="intake-label" htmlFor="promo">{t.code}</label>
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
          <button type="button" className="btn btn-glass" onClick={applyCode}>{t.apply}</button>
        </div>
        <p className="text-chrome text-xs mt-2 mb-0">{t.codeHelp(CHRISTMAS_PREPAID_MONTHS)}</p>
        {quote.codeApplied ? (
          <p className="intake-promo is-on mt-2" role="status">
            {t.applied($(quote.yearSavings), months)}
          </p>
        ) : codeRejected ? (
          <span className="text-chrome text-xs">
            {t.unknown}
          </span>
        ) : null}
      </div>

      {/* Quote */}
      <div className="pane p-4 mb-4">
        <QuoteBlock title={t.today(longDate(new Date(), c.dateLocale))} lines={todayLines} regular={quote.todayRegular} payable={quote.todayPayable} suffix=""
          discount={quote.codeApplied ? cents(quote.todayRegular - quote.todayPayable) : 0} />
        <div className="h-px bg-[var(--frost-edge)] my-3" />
        <QuoteBlock title={t.monthlyFrom(nextCharge)} lines={monthlyLines} regular={quote.monthlyLater} payable={quote.monthlyLater} suffix="/mo" />
        <p className="text-chrome text-xs mt-3 m-0">
          {t.next} <strong className="text-ice">{nextCharge}</strong>{t.nextAfter}
          {hasAI && (quote.codeApplied ? t.aiMinutesCode : t.aiMinutes)}
          {quote.textsMonthly > 0 && t.texts(quote.textsMonthly)}
        </p>
        <p className="text-chrome text-xs mt-2 m-0">
          {t.cad}
          {quote.codeApplied && t.codeLater(months, $(quote.monthlyLater), $(renewalMonthly(quote)), RENEWAL.offPercent)}
          {website && t.changes}
          {website && data.languages.length > 0 && t.languages(chosenLanguages(data).map((l) => c.langNames[l] ?? l).join(t.and))}
        </p>
      </div>

      {/* When it will be ready */}
      <div className="pane p-4 mb-4 text-sm text-chrome">
        <p className="text-ice font-semibold m-0 mb-1">{t.readyTitle}</p>
        <ul className="portal-list portal-list-yes m-0">
          {website && (
            <li>
              {t.readyWeb(data.delivery === "priority" ? t.readyPriority : t.readyStandard)}
            </li>
          )}
          {hasAI && (
            <li>{t.readyAi(t.readyStandard)}</li>
          )}
          {(hasAI || quote.textsMonthly > 0) && <li>{t.readyCarrier}</li>}
        </ul>
      </div>

      <div className="intake-field">
        <label className="intake-label" htmlFor="notes">{t.notes}</label>
        <textarea id="notes" className="intake-input" rows={4} maxLength={NOTES_MAX}
          placeholder={t.notesPh}
          value={data.notes} onChange={(e) => patch({ notes: e.target.value })} />
        <span className="text-chrome text-xs">{t.notesNote}</span>
      </div>

      <div className="pane p-4 mb-4 text-sm text-chrome">
        <p className="m-0">
          <strong className="text-ice">{t.cancelStrong}</strong> {t.cancel}{" "}
          <Link href="/refund" target="_blank" className="text-ice underline">{t.refund}</Link>
        </p>
      </div>

      <label className="flex items-start gap-3 mb-4 text-sm text-chrome">
        <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          {t.agree1}{" "}
          <Link href={website ? "/services" : "/ai-receptionist"} target="_blank" className="text-ice underline">{t.agree2}</Link>{" "}
          {t.agree3} <Link href="/pricing" target="_blank" className="text-ice underline">{t.agree4}</Link>{t.agree5}{" "}
          <Link href="/terms" target="_blank" className="text-ice underline">{t.terms}</Link> {t.agree6}{" "}
          <Link href="/privacy" target="_blank" className="text-ice underline">{t.privacy}</Link>.
        </span>
      </label>

      <div className="intake-nav flex-col gap-3">
        <button className="btn btn-primary w-full text-base py-4" onClick={onSubmit} disabled={!agreed || submitting}>
          {submitting ? t.paying : t.pay($(quote.todayPayable))}
        </button>
        <button className="btn btn-glass w-full" onClick={onBack}>{c.back}</button>
        <p className="text-chrome text-xs text-center">
          {t.secure}{" "}
          <a className="text-ice underline" href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer">{t.bookCall}</a>.
        </p>
      </div>
    </>
  );
}

function QuoteBlock({
  title, lines, regular, payable, suffix, discount = 0,
}: {
  title: string;
  lines: { label: string; regular: number; payable: number }[];
  regular: number;
  payable: number;
  suffix: string;
  /** What CHRISTMAS takes off this block, shown as its own line before the total. */
  discount?: number;
}) {
  const c = useIntakeCopy();
  const unit = suffix === "/mo" ? c.perMonth : suffix;
  return (
    <>
      <p className="text-ice font-semibold text-sm mb-2">{title}</p>
      {lines.map((line) => (
        <div key={line.label} className="flex justify-between gap-3 mb-1 text-sm">
          <span className="text-chrome">{line.label}</span>
          <span className={`shrink-0 ${line.payable !== line.regular ? "intake-saved" : "text-ice"}`}>
            {line.payable !== line.regular && (
              <Was className="text-chrome line-through mr-2">{c.$(line.regular)}</Was>
            )}
            {c.$(line.payable)}{unit}
          </span>
        </div>
      ))}
      {discount > 0 && (
        <div className="flex justify-between gap-3 mt-2 text-sm">
          <span className="text-ice font-semibold">{c.sum.codeApplied}</span>
          <span className="shrink-0 intake-saved">−{c.$(discount)}</span>
        </div>
      )}
      <div className="flex justify-between mt-2 pt-2 border-t border-[var(--frost-edge)]">
        <span className="text-ice font-semibold text-sm">{c.s5.total}</span>
        <span className={`font-semibold ${payable !== regular ? "intake-saved" : "text-ice"}`}>
          {payable !== regular && (
            <Was className="text-chrome line-through mr-2 font-normal">{c.$(regular)}</Was>
          )}
          {c.$(payable)}{unit}
        </span>
      </div>
    </>
  );
}

function ConfirmationScreen({ data }: { data: IntakeData }) {
  const c = useIntakeCopy();
  const t = c.done;
  const days = data.delivery === "priority" ? t.daysPriority : t.daysStandard;
  const website = data.plan !== "ai_only";
  return (
    <div className="pane intake-pane text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="display text-2xl mb-3 text-ice">{t.title}</h2>
      <p className="text-chrome mb-2">
        {t.thanks} <strong className="text-ice">{data.businessName}</strong>.
      </p>
      <p className="text-chrome mb-6">
        {website
          ? <>{t.nextWeb(days)} <strong className="text-ice">{data.email}</strong>.</>
          : <>{t.nextAi} <strong className="text-ice">{data.email}</strong>.</>}{" "}
        <a className="text-ice underline" href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer">{t.bookCall}</a> {t.talk}
      </p>
      <Link href="/onboarding" className="btn btn-primary mb-3">{t.addDetails}</Link>
      <div>
        <Link href="/demos" className="btn btn-glass">{t.seeDemo}</Link>
      </div>
    </div>
  );
}

// ── Shared types ───────────────────────────────────────────────────
interface StepProps {
  data: IntakeData;
  patch: (partial: Partial<IntakeData>) => void;
}
