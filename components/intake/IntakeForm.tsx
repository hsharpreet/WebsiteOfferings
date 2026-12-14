"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { track } from "@/lib/analytics";
import { initiateCheckoutEvent, leadEvent, trackMeta } from "@/lib/meta-pixel";
import { useState, useEffect, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { NOTES_MAX } from "@/lib/checkout";
import { bundleSavings, bundleTodaySavings } from "@/lib/bundle-savings";
import { ONBOARDING_SEED_KEY } from "@/lib/onboarding";
import { BOOKFRONT_SMS_OPT_IN } from "@/lib/sms-templates";
import { useIntakeCopy } from "@/lib/i18n/context";
import { payRenewalLine } from "@/lib/i18n/intake";
import {
  AI_BOOKING,
  AI_RECEPTIONIST as AI,
  AI_TILE,
  BUNDLE_EXTRA_OFF_PERCENT,
  BOOKING_MONTHLY,
  BOOKING_SETUP,
  CHRISTMAS_PREPAID_MONTHS,
  christmasPromoVisible,
  clampTeamMembers,
  computeQuote,
  firstMonthlyCharge,
  launchPrice,
  longDate,
  PRICING,
  PROMO_CODES,
  RENEWAL,
  renewalMonthly,
  resolvePromoCode,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
  type AnyQuoteLine,
  type Delivery,
  type DomainChoice,
  type Plan,
} from "@/lib/pricing";

// ── Types ──────────────────────────────────────────────────────────
// WEB-053 (3 steps: Plan -> Contact -> Pay).
// The paid intake collects only what we need to choose a plan, reach the owner, and charge them.
// Business type, city, address, Instagram, tax number, languages, domain name, team, hours and
// services are collected after payment on /onboarding (ADR 0011, WEB-053).
interface IntakeData {
  /** Empty until the person picks one: nothing is pre-selected (Twilio 30508). */
  plan: Plan | "";
  /** Preserved from older drafts if present; collected on /onboarding for new orders. */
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
  /** The "Special instructions or requests" box on step 1; sent with the order as part of the notes. */
  customRequest: string;
  /** "ai_receptionist" (website plans). Retired "animated", "ai_premium" and "ai_booking" are stripped. */
  addons: string[];
  /** Extra team members beyond the one included (booking plan only, 0..TEAM_MEMBERS.maxExtra). */
  teamMembers: number;
  /** True once the person has chosen their team size on the Booking tile (Continue waits for it). */
  teamPicked: boolean;
  delivery: Delivery;
  domain: DomainChoice;
  ownDomain: string;
  wantedDomain: string;
  languages: string[];
  otherLanguage: string;
  /** Optional "I'd like another language" checkbox on Step 1 (on request — quoted, no auto add-on). */
  extraLanguageRequested: boolean;
  /** Optional note listing which additional language(s) they want quoted. */
  extraLanguageNote: string;
  referrer: string;
  promoCode: string;
}

/** Longest "Need something else?" text; with the "Custom request: " label it leaves room in NOTES_MAX. */
const CUSTOM_REQUEST_MAX = 600;
const EXTRA_LANG_MAX = 120;

/** The notes sent with the order: their own notes, optional extra-language request, and custom request, trimmed to NOTES_MAX. */
function notesForCheckout(data: IntakeData): string {
  const extras: string[] = [];
  if (data.plan !== "ai_only" && data.extraLanguageRequested) {
    const langNote = data.extraLanguageNote.trim();
    extras.push(langNote ? `Additional language request (to quote): ${langNote}` : "Additional language request (to quote)");
  }
  const custom = data.customRequest.trim();
  if (custom) extras.push(`Custom request: ${custom}`);
  if (extras.length === 0) return data.notes.trim().slice(0, NOTES_MAX);
  const tail = extras.join("\n\n").slice(0, NOTES_MAX);
  const head = data.notes.trim().slice(0, Math.max(0, NOTES_MAX - tail.length - 2));
  return head ? `${head}\n\n${tail}` : tail;
}

const TOTAL_STEPS = 3;
// Kept as v4 so in-progress drafts keep their typed contact/plan fields across the 5->3 step change.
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
  teamPicked: false,
  delivery: "standard",
  domain: "subdomain",
  ownDomain: "",
  wantedDomain: "",
  languages: [],
  otherLanguage: "",
  extraLanguageRequested: false,
  extraLanguageNote: "",
  referrer: "",
  promoCode: "",
});

/**
 * CHRISTMAS50 is pre-applied while the promo is live; step 1 offers the CHRISTMAS60 switch.
 * Reads the clock, so it runs in the browser only (loadFromStorage), never during prerender.
 */
const liveCode = () => (christmasPromoVisible() ? PROMO_CODES.monthly : "");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ── Step validation ────────────────────────────────────────────────
/** True when Booking is ticked, so a team size must be chosen before Continue. */
export function needsTeamPick(data: Pick<IntakeData, "plan">): boolean {
  return data.plan === "website" || data.plan === "booking_only";
}

function stepIsValid(step: number, data: IntakeData): boolean {
  switch (step) {
    case 1:
      return !!data.plan && (!needsTeamPick(data) || data.teamPicked);
    case 2:
      return !!(
        data.ownerName.trim() &&
        data.businessName.trim() &&
        EMAIL_RE.test(data.email.trim()) &&
        data.phone.replace(/\D/g, "").length >= 10
      );
    default:
      return true;
  }
}

// ── Draft & ?plan= loading ─────────────────────────────────────────
function loadFromStorage(): { data: IntakeData; step: number } {
  if (typeof window === "undefined") return { data: defaultData(), step: 1 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const rawStep = localStorage.getItem(STORAGE_KEY + "_step");
    const data = raw ? { ...defaultData(), ...(JSON.parse(raw) as Partial<IntakeData>) } : defaultData();
    // Never restore a ticked SMS box: consent is given fresh, on this visit (Twilio 30508).
    data.smsOptIn = false;
    data.teamMembers = clampTeamMembers(data.teamMembers);
    data.teamPicked = data.teamPicked === true || data.teamMembers > 0;
    // Older drafts saved with no code: the live Christmas code is pre-applied again.
    if (!data.promoCode) data.promoCode = liveCode();
    data.customRequest = typeof data.customRequest === "string" ? data.customRequest.slice(0, CUSTOM_REQUEST_MAX) : "";
    data.extraLanguageRequested = data.extraLanguageRequested === true;
    data.extraLanguageNote = typeof data.extraLanguageNote === "string" ? data.extraLanguageNote.slice(0, EXTRA_LANG_MAX) : "";
    // "animated", "ai_premium" and "ai_booking" are not sent from checkout: drop them from old drafts.
    data.addons = (Array.isArray(data.addons) ? data.addons : []).filter((a) => a !== "animated" && a !== "ai_premium" && a !== AI_BOOKING.key);

    // ?plan=basic|booking|ai (from /pricing and /ai-receptionist) pre-selects that plan and lands on Step 1.
    const wanted = new URLSearchParams(window.location.search).get("plan");
    let fromQuery = false;
    if (wanted === "ai") {
      data.plan = "ai_only";
      fromQuery = true;
    } else if (wanted === "basic") {
      data.plan = "website_basic";
      fromQuery = true;
    } else if (wanted === "booking") {
      data.plan = "booking_only";
      fromQuery = true;
    } else if (wanted === "bundle") {
      // Website + Booking, both ticked (D-030).
      data.plan = "website";
      fromQuery = true;
    }

    if (fromQuery) return { data, step: 1 };

    // Clamp saved step to 1..3 and make sure earlier steps are actually valid (handles older 5-step drafts).
    const parsed = rawStep ? Number(rawStep) : 1;
    let step = Number.isFinite(parsed) ? Math.max(1, Math.min(TOTAL_STEPS, Math.floor(parsed))) : 1;
    if (step >= 2 && !stepIsValid(1, data)) step = 1;
    if (step >= 3 && !stepIsValid(2, data)) step = 2;
    return { data, step };
  } catch {
    return { data: { ...defaultData(), promoCode: liveCode() }, step: 1 };
  }
}

/** The languages carried over from any older draft, with "Other" replaced by what they typed. */
function chosenLanguages(data: IntakeData): string[] {
  return data.languages.map((l) => (l === "Other" ? data.otherLanguage.trim() || "Other" : l));
}

const subscribeNoop = () => () => {};

/**
 * The form reads its saved draft and the ?plan= link from the browser, so it mounts the live state
 * after hydration. The server (and first paint) render Step 1 cleanly with no layout shift.
 */
export function IntakeForm() {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) return <IntakeFirstPaint />;
  return <IntakeFormBody />;
}

function IntakeFirstPaint() {
  const noop = () => {};
  return (
    <div className="pane intake-pane">
      <ProgressBar step={1} />
      <div className="cfg-layout">
        <div className="cfg-main" aria-busy="true">
          <StepSkeleton step={1} />
        </div>
        <div className="cfg-side">
          <PlanSummary data={defaultData()} patch={noop} now={0} />
        </div>
      </div>
      <div className="intake-nav" aria-hidden>
        <span />
        <span className="step-skel-block step-skel-btn" />
      </div>
    </div>
  );
}

/**
 * Grey shimmering placeholder matching the active step's layout (WEB-063).
 * Only replaces the step panel; the header, backdrop, progress bar and Step 1 "Your plan" box stay rendered.
 */
function StepSkeleton({ step }: { step: number }) {
  const c = useIntakeCopy();
  return (
    <div className="step-skel" role="status" aria-label={c.loadingStep}>
      <span className="sr-only">{c.loadingStep}</span>
      <div className="step-skel-block step-skel-h2" />
      <div className="step-skel-block step-skel-lead" />

      {step === 1 && (
        <>
          <div className="cfg-grid cfg-grid-3 step-skel-tiles">
            {[0, 1, 2].map((i) => (
              <div key={i} className="pane step-skel-tile">
                <div className="step-skel-block step-skel-tag" />
                <div className="step-skel-block step-skel-title" />
                <div className="step-skel-block step-skel-line" />
                <div className="step-skel-block step-skel-line is-short" />
                <div className="step-skel-block step-skel-line" />
                <div className="step-skel-block step-skel-line is-short" />
                <div className="step-skel-block step-skel-price" />
              </div>
            ))}
          </div>
          <div className="step-skel-stack">
            <div className="step-skel-block step-skel-bar" />
            <div className="step-skel-block step-skel-bar" />
            <div className="step-skel-block step-skel-bar is-short" />
          </div>
        </>
      )}

      {step === 2 && (
        <div className="step-skel-stack">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="step-skel-field">
              <div className="step-skel-block step-skel-label" />
              <div className="step-skel-block step-skel-input" />
            </div>
          ))}
          <div className="step-skel-block step-skel-optin" />
        </div>
      )}

      {step === 3 && (
        <div className="step-skel-stack">
          <div className="step-skel-field">
            <div className="step-skel-block step-skel-label" />
            <div className="step-skel-block step-skel-input" />
          </div>
          <div className="pane step-skel-card">
            <div className="step-skel-block step-skel-line is-short" />
            <div className="step-skel-block step-skel-line" />
            <div className="step-skel-block step-skel-line" />
            <div className="step-skel-block step-skel-price" />
          </div>
          <div className="pane step-skel-card">
            <div className="step-skel-block step-skel-line is-short" />
            <div className="step-skel-block step-skel-line" />
          </div>
          <div className="step-skel-block step-skel-pay" />
        </div>
      )}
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

function IntakeFormBody() {
  const c = useIntakeCopy();
  const [initial] = useState(() => loadFromStorage());
  const [step, setStep] = useState(initial.step);
  const [data, setData] = useState<IntakeData>(initial.data);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // WEB-063: show a brief step-panel-only skeleton on arrival and on every Next/Back step change.
  const [stepLoading, setStepLoading] = useState(true);
  const [loadToken, setLoadToken] = useState(0);

  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStepLoading(false), reduce ? 400 : 1200);
    return () => window.clearTimeout(timer);
  }, [loadToken]);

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

  const goTo = (nextStep: number) => {
    setStep(nextStep);
    setStepLoading(true);
    setLoadToken((n) => n + 1);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };
  const next = () => {
    if (step === 1 && stepIsValid(1, data)) trackMeta(leadEvent());
    goTo(Math.min(step + 1, TOTAL_STEPS));
  };
  const back = () => goTo(Math.max(step - 1, 1));

  const clearStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + "_step");
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    // If an older draft carried a businessType, keep seeding /onboarding; otherwise leave onboarding to ask.
    if (data.businessType) {
      try {
        localStorage.setItem(ONBOARDING_SEED_KEY, JSON.stringify({ businessType: data.businessType }));
      } catch {
        // storage blocked — onboarding falls back cleanly
      }
    }
    try {
      track("begin_checkout", { plan: String(data.plan) });
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: data.plan as Plan, // step 1 cannot be passed without a plan
          businessName: data.businessName.trim(),
          businessType: data.businessType,
          ownerName: data.ownerName.trim(),
          email: data.email.trim(),
          phone: data.phone.trim(),
          smsOptIn: data.smsOptIn,
          city: data.city,
          instagram: data.instagram,
          address: data.address,
          taxInfo: data.taxInfo,
          notes: notesForCheckout(data),
          addons: data.addons.filter((a) => a !== "animated" && a !== "ai_premium" && a !== AI_BOOKING.key),
          teamMembers: data.plan === "website" ? data.teamMembers : 0,
          delivery: data.plan === "ai_only" ? "standard" : data.delivery,
          domain: data.plan === "ai_only" ? "subdomain" : data.domain,
          ownDomain: data.ownDomain,
          wantedDomain: data.wantedDomain,
          languages: chosenLanguages(data),
          code: data.promoCode,
          referrer: data.referrer,
        }),
      });
      if (res.status === 409) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        patch({ promoCode: "" });
        setSubmitting(false);
        // code_ended: the date has passed. offer_full: the first 100 businesses. Either way the code is off.
        window.alert(body.error === "code_ended" ? c.s5.codeEnded : c.s5.offerFull);
        return;
      }
      if (res.ok) {
        const { url } = (await res.json()) as { url?: string };
        if (url) {
          trackMeta(initiateCheckoutEvent(quoteOf(data).todayPayable));
          clearStorage();
          window.location.href = url; // off to Stripe-hosted checkout
          return;
        }
      }
      // 501 (Stripe not configured yet) or any error -> show the local confirmation.
    } catch {
      // network error -> fall back too
    }
    clearStorage();
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) return <ConfirmationScreen data={data} />;

  return (
    <div className="pane intake-pane">
      <ProgressBar step={step} />

      {step === 1 && <StepPlan data={data} patch={patch} loading={stepLoading} />}
      {step === 2 && (
        stepLoading ? <StepSkeleton step={2} /> : (
          <>
            <StepContact data={data} patch={patch} />
            <RunningTotal data={data} />
          </>
        )
      )}
      {step === 3 && (
        stepLoading ? <StepSkeleton step={3} /> : (
          <StepReviewPay data={data} patch={patch} onSubmit={handleSubmit} onBack={back} submitting={submitting} />
        )
      )}

      {step < TOTAL_STEPS && (
        stepLoading ? (
          <div className="intake-nav" aria-hidden>
            {step > 1 ? <span className="step-skel-block step-skel-btn is-back" /> : <span />}
            <span className="step-skel-block step-skel-btn" />
          </div>
        ) : (
          <>
          {step === 1 && needsTeamPick(data) && !data.teamPicked && (
            <p className="cfg-team-hint" role="status" data-team-hint>{c.s2.teamPickHint}</p>
          )}
          <div className="intake-nav">
            {step > 1 ? (
              <button type="button" className="btn btn-glass" onClick={back}>{c.back}</button>
            ) : (
              <span />
            )}
            <button type="button" className="btn btn-primary" onClick={next} disabled={!stepIsValid(step, data)}>
              {step === TOTAL_STEPS - 1 ? c.reviewPay : c.continue}
            </button>
          </div>
          </>
        )
      )}
    </div>
  );
}

// ── Shared pricing helpers ─────────────────────────────────────────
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

/** The quote for everything chosen so far, with the given code (the person's own by default). */
function quoteOf(data: IntakeData, code: string = data.promoCode) {
  return computeQuote({
    plan: (data.plan || "website") as Plan,
    addons: data.addons,
    delivery: data.plan === "ai_only" ? "standard" : data.delivery,
    domain: data.plan === "ai_only" ? "subdomain" : data.domain,
    teamMembers: data.teamMembers,
    code,
  });
}

const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * A quote line's label in this language, with "× 3" for several extra team members. Once the
 * business name is known, the AI lines read "Custom AI Receptionist for {name}" (Harry, 2026-11-19).
 */
/**
 * P19: the AI receptionist is shown as ONE price. The quote keeps the "Phone bookings" lines
 * (Stripe keeps two prices); here they are folded into the Custom AI Receptionist line.
 */
function foldAiBooking(lines: readonly AnyQuoteLine[]): AnyQuoteLine[] {
  const host = (key: string) => (key === "aiBookingSetup" ? ["aiSetup"] : ["aiAlone", "aiBundle"]);
  const out: AnyQuoteLine[] = lines.filter((l) => l.key !== "aiBookingSetup" && l.key !== "aiBookingMonthly").map((l) => ({ ...l }));
  for (const extra of lines.filter((l) => l.key === "aiBookingSetup" || l.key === "aiBookingMonthly")) {
    const target = out.find((l) => host(extra.key).includes(l.key));
    if (!target) {
      out.push({ ...extra });
      continue;
    }
    target.regular = cents(target.regular + extra.regular);
    target.payable = cents(target.payable + extra.payable);
    if ("later" in target && "later" in extra) (target as { later: number }).later = cents(target.later + extra.later);
  }
  return out;
}

function lineLabel(c: ReturnType<typeof useIntakeCopy>, l: AnyQuoteLine, business: string, codeApplied = false): string {
  const biz = business.trim();
  const base =
    codeApplied && l.key === "aiBundle" ? c.linesCode.aiBundle
    : codeApplied && l.key === "aiAlone" ? c.linesCode.aiAlone
    : c.lines[l.key];
  const text = biz && base.startsWith(c.planNames.ai) ? c.aiFor(biz) + base.slice(c.planNames.ai.length) : base;
  return `${text}${(l.quantity ?? 1) > 1 ? ` × ${l.quantity}` : ""}`;
}

/** Step 2: what the choices on Step 1 add up to. */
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
      {quote.prepaidMonths > 0 ? (
        <span>
          <span className="intake-running-label">{c.running.perMonthCode}</span>
          <Price regular={cents(quote.todayPayable / quote.prepaidMonths)} payable={cents(quote.todayPayable / quote.prepaidMonths)} suffix="/mo" />
        </span>
      ) : (
        <span>
          <span className="intake-running-label">{c.running.from(from)}</span>
          <Price regular={quote.monthlyRegular} payable={quote.monthlyPayable} suffix="/mo" />
        </span>
      )}
    </div>
  );
}

// ── Step 1: Plan ───────────────────────────────────────────────────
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
 * One of the three vertical plan tiles (radio behaviour, WEB-074): the tile box itself never
 * changes size or shifts when selected. "What's included" (expands details below) and "See the
 * demos" (opens the matching demo in a new tab) sit outside the tile in a reserved slot directly
 * underneath it, revealed one tile at a time with a short ease-out fade/slide (instant under
 * prefers-reduced-motion).
 */
function ConfigTile({
  id, on, onClick, tag, name, body, pointsTitle, points, rows, sub,
  detailsTitle, details, detailsOpen, onToggleDetails, demoHref,
  whatsIncludedLabel, hideDetailsLabel, seeDemosLabel, barLabel, extra,
}: {
  /** Controls shown right under the tile while it is ticked (the Booking team size). */
  extra?: ReactNode;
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
    <div className="cfg-cell" data-tile-cell={id}>
      <div
        data-tile={id}
        className={`pane cfg-tile${on ? " is-on" : ""}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          onClick();
        }}
      >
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

      {on && extra}

      <div
        className="cfg-bar-slot"
        data-tile-bar={id}
        aria-hidden={!on || undefined}
        inert={!on}
      >
        <div
          className={`cfg-bar${on ? " is-on" : ""}`}
          role="group"
          aria-label={barLabel}
        >
          <button
            type="button"
            className={`cfg-bar-link${isDetailsOpen ? " is-open" : ""}`}
            aria-expanded={isDetailsOpen}
            aria-controls={`cfg-details-${id}`}
            onClick={onToggleDetails}
          >
            <span>{isDetailsOpen ? hideDetailsLabel : whatsIncludedLabel}</span>
            <span className="cfg-bar-chev" aria-hidden>▾</span>
          </button>
          <a
            href={demoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="cfg-bar-link"
          >
            {seeDemosLabel} →
          </a>
        </div>
      </div>

      <div className="cfg-details-slot">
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
      </div>
    </div>
  );
}

/**
 * The order summary beside the grid (ADR 0021, WEB-114): shows regular prices by default so no
 * code is pre-filled before the Pay step. If a code is applied (CHRISTMAS50 monthly or CHRISTMAS60
 * prepaid year), reflects that mode accurately.
 */
function PlanSummary({ data, patch, now }: StepProps & { now?: number }) {
  const c = useIntakeCopy();
  const $ = c.$;
  const offerOpen = christmasPromoVisible(now);
  const months = CHRISTMAS_PREPAID_MONTHS;
  if (!data.plan) {
    return (
      <aside className="pane cfg-summary">
        <p className="cfg-sum-title">{c.sum.yourPlan}</p>
        <p className="text-chrome text-sm m-0 mb-3">{c.sum.pick}</p>
        {offerOpen && <p className="cfg-sum-note">{c.sum.codePromptPayStep}</p>}
        <IncludedGuarantees />
      </aside>
    );
  }
  const q = quoteOf(data);
  const today = new Date();
  const next = firstMonthlyCharge(q, today);
  const isPrepaid = q.prepaidMonths > 0;
  const isMonthlyPromo = q.promoKind === "monthly_50";
  const includes = [
    q.textsMonthly > 0 ? c.sum.texts(q.textsMonthly) : "",
    q.aiMinutesMonthly > 0
      ? q.codeApplied
        ? c.sum.minutesCode(AI.baseMinutes, AI.bonusMinutes)
        : c.sum.minutes(AI.baseMinutes)
      : "",
  ].filter(Boolean);
  const label = (l: AnyQuoteLine) => lineLabel(c, l, data.businessName, q.codeApplied);
  const lines = [
    ...foldAiBooking(q.allDueNowLines).map((l) => ({ key: l.key, label: label(l), regular: l.regular, payable: l.payable, suffix: "" })),
    ...foldAiBooking(q.allMonthlyLines).map((l) => ({ key: l.key, label: label(l), regular: l.regular, payable: l.payable, suffix: "/mo" })),
  ];
  const discount = cents(q.todayRegular - q.todayPayable);
  const bundleToday = bundleTodaySavings(q);
  const yearTwo = c.sum.yearTwoParts($(renewalMonthly(q)), $(q.monthlyLater), RENEWAL.offPercent);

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

      {q.codeApplied && discount - bundleToday > 0 && (
        <div className="cfg-sum-discount">
          <span>{q.promoCode ? c.sum.codeAppliedNamed(q.promoCode) : c.sum.codeApplied}</span>
          <span className="deal-now">−{$(cents(discount - bundleToday))}</span>
        </div>
      )}
      {bundleToday > 0 && (
        <div className="cfg-sum-discount cfg-sum-bundle" data-bundle-line="true">
          <span>{c.sum.bundleOff(2, BUNDLE_EXTRA_OFF_PERCENT)}</span>
          <span className="deal-now">−{$(bundleToday)}</span>
        </div>
      )}
      <div className="cfg-sum-row cfg-sum-total">
        <span>
          <span className="cfg-sum-label">
            {isPrepaid ? c.sum.todayCode(months) : isMonthlyPromo ? c.sum.todayMonthlyPromo : c.sum.today}
          </span>
          {!isPrepaid && !isMonthlyPromo && <span className="cfg-sum-small">{c.sum.todaySmall}</span>}
        </span>
        <Price regular={q.todayRegular} payable={q.todayPayable} />
      </div>
      {!isPrepaid && (
        <div className="cfg-sum-row cfg-sum-monthly">
          <span>
            <span className="cfg-sum-label">{c.sum.monthly}</span>
            <span className="cfg-sum-small">
              {isMonthlyPromo ? c.sum.monthlyPromoSub(q.discountedMonths) : c.sum.monthlySmall}
            </span>
          </span>
          <Price regular={q.monthlyRegular} payable={q.monthlyPayable} suffix="/mo" />
        </div>
      )}
      {includes.length > 0 && <p className="cfg-sum-includes">{includes.join(" · ")}</p>}

      {offerOpen && <SummaryCodeBox data={data} patch={patch} now={now} />}

      {offerOpen && !q.codeApplied && <p className="cfg-sum-note">{c.sum.codePromptPayStep}</p>}

      {isPrepaid ? (
        <div className="cfg-sum-years">
          <p className="cfg-sum-year1">
            <strong>{c.sum.yearOneLabel}:</strong> {longDate(today, c.dateLocale)}{c.sum.todayLineCode($(q.todayPayable), months)}
          </p>
          <p className="cfg-sum-permonth">{c.sum.perMonthYear($(cents(q.todayPayable / months)))}</p>
          <p className="cfg-sum-lock">
            {yearTwo.before}
            <span className="deal-now">{yearTwo.highlight}</span>
            {yearTwo.after}
          </p>
        </div>
      ) : (
        <ol className="cfg-sum-dates">
          <li><strong>{longDate(today, c.dateLocale)}</strong>{c.sum.todayLine($(q.todayPayable))}</li>
          <li>
            <strong>{longDate(next, c.dateLocale)}</strong>
            {isMonthlyPromo
              ? c.sum.startsPromo($(q.monthlyPayable), $(q.monthlyLater), q.discountedMonths)
              : c.sum.starts($(q.monthlyLater))}
          </li>
        </ol>
      )}

      <IncludedGuarantees />
      <p className="text-chrome text-xs m-0 mt-3">{c.sum.cad}</p>
    </aside>
  );
}

/**
 * P12: the promo code box in the "Your plan" summary. A text box shows the applied code (CHRISTMAS50
 * is pre-filled while the offer runs) with an Apply button for other codes; right under it sits the
 * switch to the other Christmas code, with the same wording as before.
 */
function SummaryCodeBox({ data, patch, now }: StepProps & { now?: number }) {
  const c = useIntakeCopy();
  const t = c.s2;
  const months = CHRISTMAS_PREPAID_MONTHS;
  const promo = resolvePromoCode(data.promoCode, now);
  const [typed, setTyped] = useState<string | null>(null);
  const [unknown, setUnknown] = useState(false);
  const value = typed ?? (promo ? promo.code : data.promoCode);
  const apply = () => {
    const word = value.trim();
    if (word === "") {
      patch({ promoCode: "" });
      setUnknown(false);
    } else if (resolvePromoCode(word, now)) {
      patch({ promoCode: word.toUpperCase() });
      setUnknown(false);
    } else {
      setUnknown(true);
    }
    setTyped(null);
  };
  const other = promo?.prepaid ? PROMO_CODES.monthly : PROMO_CODES.prepaid;
  return (
    <div className={`cfg-code-box${promo?.prepaid ? " is-prepaid" : ""}`} data-code-applied={promo?.code ?? ""}>
      <label className="cfg-sum-label" htmlFor="sum-promo-code">{c.sum.codeBoxLabel}</label>
      <div className="cfg-code-row">
        <input
          id="sum-promo-code"
          className={`cfg-code-input${promo ? " is-applied" : ""}`}
          type="text"
          value={value}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setTyped(e.target.value);
            setUnknown(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
        />
        <button type="button" className="btn btn-glass cfg-code-apply" onClick={apply}>{c.sum.codeApply}</button>
      </div>
      {promo && typed === null && (
        <p className="cfg-code-applied" role="status">
          ✓ {promo.prepaid ? `${promo.code} ${c.sum.codeBoxApplied}: ${t.code60Applied(promo.offPercent, months)}` : t.code50Applied(promo.code, promo.offPercent, months)}
        </p>
      )}
      {unknown && <p className="cfg-code-unknown" role="alert">{c.sum.codeUnknown}</p>}
      {data.plan && (
        <button
          type="button"
          className="btn btn-glass cfg-code-switch"
          data-promo-choice={other}
          onClick={() => patch({ promoCode: other })}
        >
          {promo?.prepaid
            ? t.switchTo50(PROMO_CODES.monthly, PRICING.monthlyOffPercent)
            : t.switchTo60(PROMO_CODES.prepaid, PRICING.prepaidOffPercent, months)}
        </button>
      )}
    </div>
  );
}

/** The guarantee box inside PlanSummary. */
function IncludedGuarantees() {
  const c = useIntakeCopy();
  return (
    <div className="cfg-included ah-guarantee-box">
      <p className="cfg-included-title">{c.sum.includedTitle}</p>
      <ul>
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

function StepPlan({ data, patch, now, loading = false }: StepProps & { now?: number; loading?: boolean }) {
  const c = useIntakeCopy();
  const t = c.s2;
  const $ = c.$;
  const [customOpen, setCustomOpen] = useState(() => data.customRequest !== "");
  const [detailsOpen, setDetailsOpen] = useState(false);
  // D-030: three products ticked in any mix (at least one). Website, Booking system, AI Receptionist.
  const hasW = data.plan === "website" || data.plan === "website_basic";
  const hasB = data.plan === "website" || data.plan === "booking_only";
  const wantsAI = data.plan === "ai_only" || (data.plan !== "" && data.addons.includes("ai_receptionist"));
  const wantsWebsite = hasW || hasB;
  const priority = wantsWebsite && data.delivery === "priority";
  const managedDomain = hasW && data.domain === "managed";
  const promo = resolvePromoCode(data.promoCode, now);
  const offerOpen = christmasPromoVisible(now);
  const months = CHRISTMAS_PREPAID_MONTHS;
  const quote = quoteOf(data);
  const bundleOff = bundleSavings(quote);
  // The 10% bundle is for Website + Booking only (D-032), so it counts those two.
  const productCount = [hasW, hasB].filter(Boolean).length;

  const set = (next: { w: boolean; b: boolean; ai: boolean }) => {
    const keep = data.addons.filter((a) => !["animated", "ai_receptionist", "ai_premium", AI_BOOKING.key].includes(a));
    // Plan from the ticks: Website + Booking = "website", Website = "website_basic", Booking = "booking_only", AI alone = "ai_only".
    const plan: Plan | "" = next.w && next.b ? "website" : next.w ? "website_basic" : next.b ? "booking_only" : next.ai ? "ai_only" : "";
    const addons = [...keep, ...(plan && plan !== "ai_only" && next.ai ? ["ai_receptionist"] : [])];
    const teamMembers = next.b ? data.teamMembers : 0;
    const teamPicked = next.b ? data.teamPicked : false;
    if (plan === "ai_only") patch({ plan, addons, teamMembers: 0, teamPicked: false, delivery: "standard", domain: "subdomain", extraLanguageRequested: false, extraLanguageNote: "" });
    else if (plan) patch({ plan, addons, teamMembers, teamPicked, ...(next.w ? {} : { domain: "subdomain" as const }) });
    else patch({ plan: "", addons: [], teamMembers: 0, teamPicked: false });
  };
  const pickTile = (id: TileId) => {
    const next = { w: hasW, b: hasB, ai: wantsAI };
    if (id === "basic") next.w = !next.w;
    else if (id === "booking") next.b = !next.b;
    else next.ai = !next.ai;
    if (!next.w && !next.b && !next.ai) return; // at least one product stays ticked
    setDetailsOpen(false);
    set(next);
  };

  const mo = c.perMonth;
  const tilePrice = (setup: number, monthly: number, plus = false): { rows: TilePriceRow[]; sub?: string } => {
    const sign = plus ? "+" : "";
    const setupLabel = plus ? t.noteSetupAdd : t.noteSetup;
    return promo
      ? {
          rows: [
            { label: setupLabel, was: `${sign}${$(setup)}`, now: `${sign}${$(launchPrice(setup, promo.offPercent))}` },
            {
              label: t.monthlyLabel,
              was: `${sign}${$(monthly)}${mo}`,
              now: `${sign}${$(launchPrice(monthly, promo.offPercent))}${mo}`,
              note: promo.prepaid ? t.monthsPaid(months) : t.monthsMonthly(months),
            },
          ],
        }
      : {
          rows: [
            { label: setupLabel, now: `${sign}${$(setup)}` },
            { label: t.monthlyLabel, now: `${sign}${$(monthly)}${mo}` },
          ],
          sub: offerOpen ? t.yearHint(PRICING.monthlyOffPercent, PRICING.prepaidOffPercent) : undefined,
        };
  };

  const team = data.teamMembers;
  const setTeam = (n: number) => patch({ teamMembers: clampTeamMembers(n), teamPicked: true });
  // Team size sits on the Booking tile: total people = 1 included + the extras.
  const teamPicker = (
    <div className="cfg-team cfg-team-tile" data-team-picker>
      <div>
        <p className="cfg-team-title">{t.teamAsk}</p>
        <p className="cfg-team-body">{t.teamIncluded($(TEAM_MEMBERS.setupFee), $(TEAM_MEMBERS.monthly))}</p>
      </div>
      <div className="cfg-stepper" role="group" aria-label={t.teamAsk}>
        <button type="button" aria-label={t.teamLess} disabled={!data.teamPicked || team <= 0} onClick={() => setTeam(team - 1)}>−</button>
        <output aria-live="polite">{data.teamPicked ? t.teamTotal(team + 1) : t.teamUnpicked}</output>
        <button
          type="button"
          aria-label={t.teamMore}
          disabled={data.teamPicked && team >= TEAM_MEMBERS.maxExtra}
          onClick={() => setTeam(data.teamPicked ? team + 1 : 0)}
        >+</button>
      </div>
    </div>
  );
  const toggleCustom = () => {
    if (customOpen) patch({ customRequest: "" });
    setCustomOpen(!customOpen);
  };
  const toggleDetails = () => setDetailsOpen((open) => !open);

  const aiCustomNote = (
    <p className="cfg-ai-note">
      {t.aiCustomNote}{" "}
      <Link href="/about#contact" target="_blank" className="cfg-custom-link">{t.aiCustomLink}</Link>.
    </p>
  );

  // Short names of the add-ons chosen, for the collapsed "Add-ons" summary (WEB-134 step 5).
  const extras: string[] = [
    ...(wantsAI ? [t.addAiShort] : []),
    ...(hasB && team > 0 ? [t.teamShort(team)] : []),
    ...(priority ? [t.priorityShort] : []),
    ...(managedDomain ? [t.domainShort] : []),
    ...(data.extraLanguageRequested ? [t.langShort] : []),
  ];
  const footNote = (
    <p className="cfg-row-foot">
      {t.textsNote(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember, $(SMS_ALLOWANCE.blockPrice), SMS_ALLOWANCE.blockSize, SMS_ALLOWANCE.oneTextChars)}{" "}
      {wantsAI && <>{t.overage(AI.extraPackMinutes, $(AI.extraPackPrice))}{" "}</>}
      {t.carrierShort}
    </p>
  );

  return (
    <div className="cfg-layout">
      <div className="cfg-main" aria-busy={loading || undefined}>
        {loading ? (
          <StepSkeleton step={1} />
        ) : (
          <>
            <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
            <p className="text-chrome mb-5 text-sm">{offerOpen ? t.lead : t.leadRegular}</p>

            <div className="cfg-grid cfg-grid-3 cfg-grid-plans" role="group" aria-label={t.title}>
              <ConfigTile id="basic" on={hasW} onClick={() => pickTile("basic")}
                tag={t.tagBasic} name={t.websiteName} body={t.basicBody} points={t.basicPoints}
                detailsTitle={c.info.basic.title} details={c.info.basic.items}
                detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#website"
                whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
                barLabel={t.tileBarLabel(t.websiteName)}
                {...tilePrice(PRICING.basicSetupRegular, PRICING.basicMonthlyRegular)} />
              <ConfigTile id="booking" on={hasB} onClick={() => pickTile("booking")}
                tag={t.tagBooking} name={t.onlineBookingName} body={t.onlineBookingSub} points={t.bookingPoints}
                detailsTitle={c.info.booking.title} details={c.info.booking.items}
                detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#booking"
                whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
                barLabel={t.tileBarLabel(t.onlineBookingName)}
                extra={hasB ? teamPicker : undefined}
                {...tilePrice(BOOKING_SETUP, BOOKING_MONTHLY)} />
              <ConfigTile id="ai" on={wantsAI} onClick={() => pickTile("ai")}
                tag={t.tagAlone} name={t.aiTileName} body={t.aiTileBody}
                pointsTitle={t.aiSetupTitle} points={[...t.aiSetupItems, t.aiTileTexts(AI_TILE.texts)]}
                detailsTitle={c.info.aiTile.title} details={c.info.aiTile.items}
                detailsOpen={detailsOpen} onToggleDetails={toggleDetails} demoHref="/demos#ai"
                whatsIncludedLabel={t.included} hideDetailsLabel={t.hideDetails} seeDemosLabel={t.seeDemos}
                barLabel={t.tileBarLabel(t.aiTileName)}
                {...tilePrice(AI_TILE.setup, AI_TILE.monthly)} />
            </div>
            {data.plan === "ai_only" && footNote}

            {data.plan === "ai_only" && aiCustomNote}

            {/* P12: the applied-code block moved to the "Your plan" summary (SummaryCodeBox). */}

            {quote.bundle && (
              <div className="cfg-bundle" data-bundle="true">
                <p className="cfg-bundle-line">
                  {t.bundleLine(productCount, BUNDLE_EXTRA_OFF_PERCENT, $(bundleOff.setup), $(bundleOff.monthly))}
                </p>
                <p className="cfg-bundle-note">{t.bundleWhy(BUNDLE_EXTRA_OFF_PERCENT, productCount)}</p>
              </div>
            )}

            {wantsWebsite && (
              <section className="cfg-addons" aria-label={t.addonsFold}>
                <details className="cfg-addons-fold">
                  <summary>
                    <span className="cfg-addons-fold-title">{t.addonsSummary(extras.join(", "))}</span>
                  </summary>
                  <div className="cfg-addons-body">
                <p className="cfg-row-foot">{c.s4.aiLower}</p>
                {aiCustomNote}
                <label className={`cfg-check${priority ? " is-on" : ""}`}>
                  <input
                    type="checkbox"
                    checked={priority}
                    onChange={() => patch({ delivery: priority ? "standard" : "priority" })}
                  />
                  <span className="cfg-check-text">
                    <strong>{t.addPriority}</strong>
                    <span>{t.addPriorityBody}</span>
                    <span className="cfg-check-price">
                      <span className="nowrap"><strong>+{$(PRICING.priorityFee)}</strong></span>
                    </span>
                  </span>
                </label>
                <label className={`cfg-check${managedDomain ? " is-on" : ""}`}>
                  <input
                    type="checkbox"
                    checked={managedDomain}
                    onChange={() => patch({ domain: managedDomain ? "subdomain" : "managed" })}
                  />
                  <span className="cfg-check-text">
                    <strong>{t.addDomain}</strong>
                    <span>{t.addDomainBody}</span>
                  </span>
                </label>
                <div>
                  <label className={`cfg-check${data.extraLanguageRequested ? " is-on" : ""}`}>
                    <input
                      type="checkbox"
                      checked={data.extraLanguageRequested}
                      onChange={() =>
                        patch(
                          data.extraLanguageRequested
                            ? { extraLanguageRequested: false, extraLanguageNote: "" }
                            : { extraLanguageRequested: true },
                        )
                      }
                    />
                    <span className="cfg-check-text">
                      <strong>{t.addLangLabel}</strong>
                      <span>{t.addLangBody}</span>
                    </span>
                  </label>
                  <div className={`cfg-expand${data.extraLanguageRequested ? " is-open" : ""}`} inert={!data.extraLanguageRequested}>
                    <div className="cfg-expand-inner">
                      <div className="cfg-custom-body">
                        <input
                          id="extra-language-note"
                          type="text"
                          className="intake-input"
                          maxLength={EXTRA_LANG_MAX}
                          placeholder={t.addLangPh}
                          aria-label={t.addLangPh}
                          value={data.extraLanguageNote}
                          onChange={(e) => patch({ extraLanguageNote: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                {footNote}
                  </div>
                </details>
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
          </>
        )}
      </div>

      <div className="cfg-side">
        <PlanSummary data={data} patch={patch} now={now} />
      </div>
    </div>
  );
}

// ── Step 2: Contact details + optional SMS opt-in ──────────────────
// Name, business name, email, mobile phone, and the existing unticked SMS opt-in box
// right below the mobile field (Twilio-approved wording, docs/19).
function StepContact({ data, patch }: StepProps) {
  const c = useIntakeCopy();
  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{c.s1.title}</h2>
      <p className="text-chrome mb-6 text-sm">{c.s1.lead}</p>
      <div className="intake-field">
        <label className="intake-label" htmlFor="owner-name">{c.s1.name}</label>
        <input id="owner-name" className="intake-input" type="text" autoComplete="name" placeholder={c.s1.namePh}
          value={data.ownerName} onChange={(e) => patch({ ownerName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="biz-name">{c.s1.businessName}</label>
        <input id="biz-name" className="intake-input" type="text" autoComplete="organization" placeholder={c.s1.businessNamePh}
          value={data.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="email">{c.s1.email}</label>
        <input id="email" className="intake-input" type="email" autoComplete="email" placeholder="you@example.com"
          value={data.email} onChange={(e) => patch({ email: e.target.value })} />
      </div>
      <div className="intake-field">
        <label className="intake-label" htmlFor="phone">{c.s1.phone}</label>
        <input id="phone" className="intake-input" type="tel" autoComplete="tel" placeholder={c.s1.phonePh}
          value={data.phone} onChange={(e) => patch({ phone: e.target.value })} />
        {/* SMS opt-in: optional and unticked; signing up never requires it (carrier rule, docs/19). */}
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

// ── Step 3: Review & pay ───────────────────────────────────────────
function StepReviewPay({ data, patch, onSubmit, onBack, submitting }: StepProps & { onSubmit: () => void; onBack: () => void; submitting: boolean }) {
  const c = useIntakeCopy();
  const t = c.s5;
  const $ = c.$;
  const [agreed, setAgreed] = useState(false);
  const website = data.plan !== "ai_only";
  const hasAI = !website || data.addons.includes("ai_receptionist");
  const quote = quoteOf(data);
  const isPrepaid = quote.prepaidMonths > 0;
  const isMonthlyPromo = quote.promoKind === "monthly_50";
  const months = quote.prepaidMonths;
  const nextCharge = longDate(firstMonthlyCharge(quote), c.dateLocale);
  const label = (l: AnyQuoteLine) => lineLabel(c, l, data.businessName, quote.codeApplied);
  const todayLines = [
    ...foldAiBooking(quote.allDueNowLines).map((l) => ({ label: label(l), regular: l.regular, payable: l.payable })),
    ...foldAiBooking(quote.allMonthlyLines).map((l) =>
      isPrepaid
        ? { label: c.prepaidOf(label(l), months), regular: cents(l.regular * months), payable: cents(l.payable * months) }
        : { label: c.firstMonthOf(label(l)), regular: l.regular, payable: l.payable },
    ),
  ];
  const monthlyLines = foldAiBooking(quote.allMonthlyLines).map((l) =>
    isMonthlyPromo
      ? { label: label(l), regular: l.later, payable: l.payable }
      : { label: label(l), regular: l.later, payable: l.later },
  );

  const discountLabel = quote.promoCode ? c.sum.codeAppliedNamed(quote.promoCode) : c.sum.codeApplied;
  const bundleToday = bundleTodaySavings(quote);

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">{t.title}</h2>
      <p className="text-chrome mb-6 text-sm">
        {isPrepaid
          ? t.leadCode(nextCharge, months, quote.promoCode ?? PROMO_CODES.prepaid)
          : isMonthlyPromo
            ? t.leadMonthlyCode(nextCharge, quote.promoCode ?? PROMO_CODES.monthly, quote.discountedMonths)
            : t.lead(nextCharge)}
      </p>

      {/* Promo code field + Available codes chooser (WEB-114) */}
      {/* Summary only: the code is chosen on step 1 (P8). No code buttons or field here. */}
      {quote.codeApplied && (
        <div className="intake-field">
          <p className="intake-promo is-on m-0" role="status" data-applied-code={quote.promoCode ?? ""}>
            {isPrepaid
              ? t.appliedPrepaid(quote.promoCode ?? PROMO_CODES.prepaid, $(quote.yearSavings), months)
              : t.appliedMonthly(quote.promoCode ?? PROMO_CODES.monthly, $(quote.yearSavings), quote.discountedMonths)}
          </p>
        </div>
      )}

      {/* Quote */}
      <div className="pane p-4 mb-4">
        {quote.bundle && <p className="intake-billing-mode is-prepaid" data-bundle="true">{c.s4.bundleLine}</p>}
        <p className={`intake-billing-mode${isPrepaid ? " is-prepaid" : ""}`} data-billing-mode={isPrepaid ? "prepaid_year" : "monthly"}>
          {isPrepaid ? t.billingModePrepaid(months) : t.billingModeMonthly}
        </p>
        <QuoteBlock
          title={t.today(longDate(new Date(), c.dateLocale))}
          lines={todayLines}
          regular={quote.todayRegular}
          payable={quote.todayPayable}
          suffix=""
          discount={quote.codeApplied ? cents(quote.todayRegular - quote.todayPayable - bundleToday) : 0}
          discountLabel={discountLabel}
          bundleDiscount={bundleToday}
          bundleLabel={c.sum.bundleOff(2, BUNDLE_EXTRA_OFF_PERCENT)}
        />
        <div className="h-px bg-[var(--frost-edge)] my-3" />
        <QuoteBlock
          title={isMonthlyPromo ? t.monthlyPromoFrom(nextCharge, quote.discountedMonths) : t.monthlyFrom(nextCharge)}
          lines={monthlyLines}
          regular={isMonthlyPromo ? quote.monthlyRegular : quote.monthlyLater}
          payable={isMonthlyPromo ? quote.monthlyPayable : quote.monthlyLater}
          suffix="/mo"
        />
        <p className="text-chrome text-xs mt-3 m-0">
          {t.next} <strong className="text-ice">{nextCharge}</strong>{t.nextAfter}
          {hasAI && (quote.codeApplied ? t.aiMinutesCode : t.aiMinutes)}
          {quote.textsMonthly > 0 && t.texts(quote.textsMonthly)}
        </p>
        <p className="text-chrome text-xs mt-2 m-0">
          {t.cad}
          {isPrepaid && t.codeLater(months, $(quote.monthlyLater), $(renewalMonthly(quote)), RENEWAL.offPercent)}
          {isMonthlyPromo && t.codeLaterMonthly(quote.discountedMonths, $(quote.monthlyLater), $(renewalMonthly(quote)), RENEWAL.offPercent)}
          {website && t.changes}
          {website && data.languages.length > 0 && t.languages(chosenLanguages(data).map((l) => c.langNames[l] ?? l).join(t.and))}
          {website && data.extraLanguageRequested && t.extraLang(data.extraLanguageNote.trim())}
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
          <Link href="/what-you-get" target="_blank" className="text-ice underline">{t.whatYouGet}</Link>,{" "}
          <Link href={website ? "/services" : "/ai-receptionist"} target="_blank" className="text-ice underline">{t.agree2}</Link>{" "}
          {t.agree3} <Link href="/pricing" target="_blank" className="text-ice underline">{t.agree4}</Link>{t.agree5}{" "}
          <Link href="/terms" target="_blank" className="text-ice underline">{t.terms}</Link> {t.agree6}{" "}
          <Link href="/privacy" target="_blank" className="text-ice underline">{t.privacy}</Link>.
        </span>
      </label>

      <div className="intake-nav flex-col gap-3">
        <p className="text-chrome text-xs text-center m-0">{payRenewalLine(c, quote)}</p>
        <button type="button" className="btn btn-primary w-full text-base py-4" onClick={onSubmit} disabled={!agreed || submitting}>
          {submitting ? t.paying : t.pay($(quote.todayPayable))}
        </button>
        <button type="button" className="btn btn-glass w-full" onClick={onBack}>{c.back}</button>
        <p className="text-chrome text-xs text-center">
          {t.secure}{" "}
          <a className="text-ice underline" href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer">{t.bookCall}</a>.
        </p>
      </div>
    </>
  );
}

function QuoteBlock({
  title, lines, regular, payable, suffix, discount = 0, discountLabel, bundleDiscount = 0, bundleLabel,
}: {
  bundleDiscount?: number;
  bundleLabel?: string;
  title: string;
  lines: { label: string; regular: number; payable: number }[];
  regular: number;
  payable: number;
  suffix: string;
  discount?: number;
  discountLabel?: string;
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
          <span className="text-ice font-semibold">{discountLabel ?? c.sum.codeApplied}</span>
          <span className="shrink-0 intake-saved">−{c.$(discount)}</span>
        </div>
      )}
      {bundleDiscount > 0 && (
        <div className="flex justify-between gap-3 mt-2 text-sm" data-bundle-line="true">
          <span className="font-semibold text-[var(--teal,#2dd4bf)]">{bundleLabel}</span>
          <span className="shrink-0 intake-saved">−{c.$(bundleDiscount)}</span>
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
