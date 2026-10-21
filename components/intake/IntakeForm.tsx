"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { money, PRICING } from "@/lib/pricing";

// ── Types ──────────────────────────────────────────────────────────
interface Service {
  name: string;
  durationMin: number;
  priceCad: number;
}

interface StaffMember {
  name: string;
}

interface DayHours {
  open: boolean;
  start: string;
  end: string;
}

type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

interface IntakeData {
  businessType: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  instagram: string;
  services: Service[];
  staff: StaffMember[];
  hours: Record<DayKey, DayHours>;
  addons: string[];
  delivery: "standard" | "priority";
  referrer: string;
}

const BUSINESS_TYPES = [
  { id: "barbershop", label: "Barbershop", icon: "✂️" },
  { id: "hair_salon", label: "Hair Salon", icon: "💇" },
  { id: "nail_studio", label: "Nail Studio", icon: "💅" },
  { id: "dental", label: "Dental", icon: "🦷" },
  { id: "auto_detailing", label: "Auto Detailing", icon: "🚗" },
  { id: "other", label: "Other", icon: "🏪" },
];

const STARTER_SERVICES: Record<string, Service[]> = {
  barbershop: [
    { name: "Haircut", durationMin: 30, priceCad: 35 },
    { name: "Skin fade", durationMin: 45, priceCad: 45 },
    { name: "Beard trim", durationMin: 15, priceCad: 20 },
    { name: "Cut + beard", durationMin: 45, priceCad: 55 },
  ],
  hair_salon: [
    { name: "Women's cut", durationMin: 45, priceCad: 65 },
    { name: "Colour", durationMin: 120, priceCad: 120 },
    { name: "Blow-dry", durationMin: 30, priceCad: 45 },
  ],
  nail_studio: [
    { name: "Manicure", durationMin: 45, priceCad: 45 },
    { name: "Pedicure", durationMin: 60, priceCad: 55 },
    { name: "Gel nails", durationMin: 60, priceCad: 65 },
  ],
  dental: [
    { name: "Checkup + clean", durationMin: 60, priceCad: 180 },
    { name: "Whitening", durationMin: 90, priceCad: 350 },
  ],
  auto_detailing: [
    { name: "Interior detail", durationMin: 120, priceCad: 150 },
    { name: "Full detail", durationMin: 240, priceCad: 300 },
  ],
  other: [],
};

const DEFAULT_HOURS: Record<DayKey, DayHours> = {
  mon: { open: true, start: "09:00", end: "17:00" },
  tue: { open: true, start: "09:00", end: "17:00" },
  wed: { open: true, start: "09:00", end: "17:00" },
  thu: { open: true, start: "09:00", end: "17:00" },
  fri: { open: true, start: "09:00", end: "17:00" },
  sat: { open: false, start: "10:00", end: "16:00" },
  sun: { open: false, start: "10:00", end: "16:00" },
};

const DAY_LABELS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

const TOTAL_STEPS = 6;
const STORAGE_KEY = "bookfront_intake_v1";

const defaultData = (): IntakeData => ({
  businessType: "",
  businessName: "",
  ownerName: "",
  email: "",
  phone: "",
  city: "",
  instagram: "",
  services: [],
  staff: [{ name: "" }],
  hours: { ...DEFAULT_HOURS },
  addons: [],
  delivery: "standard",
  referrer: "",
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(STORAGE_KEY + "_step", String(step));
    } catch {
      // ignore quota errors
    }
  }, [data, step]);

  const patch = (partial: Partial<IntakeData>) =>
    setData((d) => ({ ...d, ...partial }));

  const next = () => setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = () => {
    // Stripe payment would happen here. For now, show confirmation.
    setSubmitted(true);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + "_step");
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
      {step === 3 && <StepServices data={data} patch={patch} />}
      {step === 4 && <StepTeam data={data} patch={patch} />}
      {step === 5 && <StepHours data={data} patch={patch} />}
      {step === 6 && <StepAddons data={data} patch={patch} onSubmit={handleSubmit} onBack={back} />}

      {step < TOTAL_STEPS && (
        <div className="intake-nav">
          {step > 1 ? (
            <button className="btn btn-glass" onClick={back}>
              ← Back
            </button>
          ) : (
            <span />
          )}
          <button
            className="btn btn-primary"
            onClick={next}
            disabled={!stepIsValid(step, data)}
          >
            {step === TOTAL_STEPS - 1 ? "Review request →" : "Continue →"}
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
    case 3: return data.services.length > 0 && data.services[0].name.trim() !== "";
    case 4: return data.staff.length > 0 && data.staff[0].name.trim() !== "";
    case 5: return Object.values(data.hours).some((h) => h.open);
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
            onClick={() => {
              patch({
                businessType: t.id,
                services: STARTER_SERVICES[t.id] ?? [],
              });
            }}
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
      <p className="text-chrome mb-6 text-sm">We&apos;ll use this for the draft, and to email you the contract and the Stripe link.</p>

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

// ── Step 3: Services ───────────────────────────────────────────────
function StepServices({ data, patch }: StepProps) {
  const updateService = (i: number, field: keyof Service, value: string | number) => {
    const services = [...data.services];
    services[i] = { ...services[i], [field]: value };
    patch({ services });
  };

  const addService = () =>
    patch({ services: [...data.services, { name: "", durationMin: 30, priceCad: 0 }] });

  const removeService = (i: number) =>
    patch({ services: data.services.filter((_, idx) => idx !== i) });

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Your services</h2>
      <p className="text-chrome mb-6 text-sm">
        We pre-filled common services for you. Edit, remove or add your own.
      </p>
      <div className="flex flex-col gap-3 mb-4">
        {data.services.map((s, i) => (
          <div key={i} className="pane p-3 flex flex-col gap-2">
            <input className="intake-input" type="text" placeholder="Service name"
              value={s.name} onChange={(e) => updateService(i, "name", e.target.value)} />
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="intake-label text-xs">Duration (min)</label>
                <input className="intake-input" type="number" min={5} max={480} step={5}
                  value={s.durationMin} onChange={(e) => updateService(i, "durationMin", Number(e.target.value))} />
              </div>
              <div className="flex-1">
                <label className="intake-label text-xs">Price (CAD)</label>
                <input className="intake-input" type="number" min={0} step={5}
                  value={s.priceCad} onChange={(e) => updateService(i, "priceCad", Number(e.target.value))} />
              </div>
              <button
                className="btn btn-glass self-end text-sm px-3"
                onClick={() => removeService(i)}
                aria-label="Remove service"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
      {data.services.length < 10 && (
        <button className="btn btn-glass w-full" onClick={addService}>+ Add a service</button>
      )}
    </>
  );
}

// ── Step 4: Team ───────────────────────────────────────────────────
function StepTeam({ data, patch }: StepProps) {
  const updateStaff = (i: number, name: string) => {
    const staff = [...data.staff];
    staff[i] = { name };
    patch({ staff });
  };
  const addStaff = () => patch({ staff: [...data.staff, { name: "" }] });
  const removeStaff = (i: number) => patch({ staff: data.staff.filter((_, idx) => idx !== i) });

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Your team</h2>
      <p className="text-chrome mb-6 text-sm">
        Add the names of your staff. You can add photos later by email.
      </p>
      <div className="flex flex-col gap-3 mb-4">
        {data.staff.map((s, i) => (
          <div key={i} className="flex gap-2">
            <input className="intake-input" type="text"
              placeholder={i === 0 ? "Your name (owner)" : `Staff member ${i + 1}`}
              value={s.name} onChange={(e) => updateStaff(i, e.target.value)} />
            {i > 0 && (
              <button className="btn btn-glass px-3" onClick={() => removeStaff(i)} aria-label="Remove">✕</button>
            )}
          </div>
        ))}
      </div>
      {data.staff.length < 8 && (
        <button className="btn btn-glass w-full" onClick={addStaff}>+ Add team member</button>
      )}
    </>
  );
}

// ── Step 5: Hours ──────────────────────────────────────────────────
function StepHours({ data, patch }: StepProps) {
  const updateDay = (day: DayKey, field: keyof DayHours, value: boolean | string) => {
    patch({ hours: { ...data.hours, [day]: { ...data.hours[day], [field]: value } } });
  };

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Your hours</h2>
      <p className="text-chrome mb-6 text-sm">Toggle each day on or off and set your open/close times.</p>
      <div className="flex flex-col gap-2">
        {(Object.entries(DAY_LABELS) as [DayKey, string][]).map(([day, label]) => (
          <div key={day} className={`pane p-3 flex flex-col gap-2${!data.hours[day].open ? " opacity-50" : ""}`}>
            <div className="flex items-center justify-between">
              <label className="text-sm text-ice font-medium">{label}</label>
              <button
                className={`btn text-xs px-3 py-1 ${data.hours[day].open ? "btn-primary" : "btn-glass"}`}
                onClick={() => updateDay(day, "open", !data.hours[day].open)}
              >
                {data.hours[day].open ? "Open" : "Closed"}
              </button>
            </div>
            {data.hours[day].open && (
              <div className="flex gap-2 items-center">
                <input className="intake-input text-sm" type="time"
                  value={data.hours[day].start}
                  onChange={(e) => updateDay(day, "start", e.target.value)} />
                <span className="text-chrome text-sm">to</span>
                <input className="intake-input text-sm" type="time"
                  value={data.hours[day].end}
                  onChange={(e) => updateDay(day, "end", e.target.value)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

// ── Step 6: Add-ons + payment ──────────────────────────────────────
function StepAddons({ data, patch, onSubmit, onBack }: StepProps & { onSubmit: () => void; onBack: () => void }) {
  const toggle = (id: string) => {
    const addons = data.addons.includes(id)
      ? data.addons.filter((a) => a !== id)
      : [...data.addons, id];
    patch({ addons });
  };

  const hasAI = data.addons.includes("ai_receptionist");
  const [agreed, setAgreed] = useState(false);
  const referred = data.referrer.trim().length > 1;
  const setup = referred ? PRICING.referralSetup : PRICING.setupLaunch;
  const monthBase = referred ? PRICING.referralMonthly : PRICING.monthlyLaunch;
  const priority = data.delivery === "priority" ? PRICING.priorityFee : 0;
  const dueNow = setup + priority;
  const monthlyTotal = monthBase + (hasAI ? 99 : 0);
  const days = data.delivery === "priority" ? PRICING.priorityDays : PRICING.standardDays;

  return (
    <>
      <h2 className="display text-2xl mb-1 text-ice">Add-ons and your quote</h2>
      <p className="text-chrome mb-6 text-sm">
        Optionally add services now. You can add them any time after launch too.
        This form does not charge a card. After you send it, we email a contract and a Stripe payment link.
      </p>

      {/* AI Receptionist */}
      <div
        className={`pane p-4 mb-3 cursor-pointer${hasAI ? " border-pole-red/40" : ""}`}
        style={hasAI ? { borderColor: "rgba(255,77,94,0.4)" } : undefined}
        onClick={() => toggle("ai_receptionist")}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-ice font-semibold text-sm mb-1">📞 AI Receptionist</p>
            <p className="text-chrome text-sm">
              An Alberta number, day and night, in English, French or Spanish.
              It books visits and answers prices and hours. 250 minutes included.
              The $99 holiday rate is with your website, until 31 December.
              On its own, call us for a price.
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-pole-red font-semibold text-sm">+$99/mo</p>
            <p className="text-chrome text-xs">With your website</p>
            <div className={`mt-2 w-5 h-5 rounded border flex items-center justify-center text-xs
              ${hasAI ? "bg-pole-red border-pole-red text-white" : "border-chrome"}`}
              style={hasAI ? { background: "var(--pole-red)", borderColor: "var(--pole-red)" } : { borderColor: "var(--chrome)" }}>
              {hasAI && "✓"}
            </div>
          </div>
        </div>
      </div>

      {/* Google Calendar */}
      <div className="pane p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-ice font-semibold text-sm mb-1">📆 Google Calendar sync</p>
          <p className="text-chrome text-sm">Bookings sync to your Google Calendar automatically.</p>
        </div>
        <p className="text-chrome text-sm font-semibold shrink-0">Free — included</p>
      </div>

      <h3 className="text-ice font-semibold text-sm mb-2">When should it go live?</h3>
      <div className="grid gap-3 mb-4">
        <button
          type="button"
          className={`pane p-4 text-left${data.delivery === "standard" ? " border-pole-red/40" : ""}`}
          onClick={() => patch({ delivery: "standard" })}
        >
          <p className="text-ice font-semibold text-sm">7 business days · included</p>
          <p className="text-chrome text-sm m-0">The usual pace. No extra fee.</p>
        </button>
        <button
          type="button"
          className={`pane p-4 text-left${data.delivery === "priority" ? " border-pole-red/40" : ""}`}
          onClick={() => patch({ delivery: "priority" })}
        >
          <p className="text-ice font-semibold text-sm">2 business days · {money(PRICING.priorityFee)} once</p>
          <p className="text-chrome text-sm m-0">Priority build, on top of the setup fee.</p>
        </button>
      </div>

      <label className="block mb-6">
        <span className="text-ice font-semibold text-sm">Referred by another shop?</span>
        <input
          className="intake-input mt-2"
          value={data.referrer}
          placeholder="Their business name"
          onChange={(e) => patch({ referrer: e.target.value })}
        />
        <span className="text-chrome text-xs">
          A confirmed referral is another 15% off: {money(PRICING.referralSetup)} to set up and {money(PRICING.referralMonthly)} a month.
        </span>
      </label>

      <div className="pane p-4 mb-4">
        <div className="flex justify-between mb-2">
          <span className="text-chrome text-sm">Setup, launch rate</span>
          <span className="text-ice font-semibold">{money(setup)}</span>
        </div>
        {priority > 0 && (
          <div className="flex justify-between mb-2">
            <span className="text-chrome text-sm">Priority</span>
            <span className="text-ice font-semibold">{money(priority)}</span>
          </div>
        )}
        <div className="flex justify-between mb-2">
          <span className="text-chrome text-sm">Quoted, paid later by Stripe</span>
          <span className="text-ice font-semibold">{money(dueNow)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-chrome text-sm">Monthly, after go-live</span>
          <span className="text-ice font-semibold">{money(monthlyTotal)}/mo</span>
        </div>
        <p className="text-chrome text-xs mt-2 m-0">
          Regular rate after this offer: {money(PRICING.setupRegular)} and {money(PRICING.monthlyRegular)}/mo.
          The {days} business days start after the contract is accepted and Stripe confirms payment.
        </p>
      </div>

      <label className="flex items-start gap-3 mb-4 text-sm text-chrome">
        <input
          type="checkbox"
          className="mt-1"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span>
          I agree to the <Link href="/terms" className="text-ice underline">terms</Link> and the{" "}
          <Link href="/privacy" className="text-ice underline">privacy policy</Link>.
        </span>
      </label>

      <div className="intake-nav flex-col gap-3">
        <button className="btn btn-primary w-full text-base py-4" onClick={onSubmit} disabled={!agreed}>
          Submit request
        </button>
        <button className="btn btn-glass w-full" onClick={onBack}>
          ← Back
        </button>
        <p className="text-chrome text-xs text-center">
          Questions: <a className="text-ice underline" href={PRICING.phoneHref}>{PRICING.phoneDisplay}</a>.
          No payment is taken here. The setup is not refundable once the build has started.
        </p>
      </div>
    </>
  );
}

function ConfirmationScreen({ data }: { data: IntakeData }) {
  const days = data.delivery === "priority" ? PRICING.priorityDays : PRICING.standardDays;
  return (
    <div className="pane intake-pane text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="display text-2xl mb-3 text-ice">Request received!</h2>
      <p className="text-chrome mb-2">
        We&apos;ve received your request for <strong className="text-ice">{data.businessName}</strong>.
      </p>
      <p className="text-chrome mb-6">
        This is a request only. No payment was taken, and it is not a contract.
        We will email a contract and a Stripe payment link to <strong className="text-ice">{data.email}</strong>.
        {" "}The {days} business days start after you accept the contract and Stripe confirms the payment.
        Call <a className="text-ice underline" href={PRICING.phoneHref}>{PRICING.phoneDisplay}</a> if you want to talk it through.
      </p>
      <Link href="/#demos" className="btn btn-glass">
        See a demo site while you wait
      </Link>
    </div>
  );
}

// ── Shared types ───────────────────────────────────────────────────
interface StepProps {
  data: IntakeData;
  patch: (partial: Partial<IntakeData>) => void;
}

