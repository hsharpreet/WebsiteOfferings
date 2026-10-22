"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

/**
 * Post-payment onboarding. After a client pays at intake (ADR 0011), we collect the detail
 * needed to build the site here — services, team and hours — in a relaxed form rather than
 * before payment. Slice 1: client-side only, saved to localStorage. A later slice ties this
 * to the paid request by token and persists it to Supabase.
 */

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

interface OnboardingData {
  businessType: string;
  services: Service[];
  staff: StaffMember[];
  hours: Record<DayKey, DayHours>;
}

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

const STORAGE_KEY = "bookfront_onboarding_v1";
const INTAKE_KEY = "bookfront_intake_v1";

function readIntakeBusinessType(): string {
  if (typeof window === "undefined") return "other";
  try {
    const raw = localStorage.getItem(INTAKE_KEY);
    if (!raw) return "other";
    const parsed = JSON.parse(raw) as { businessType?: string };
    return parsed.businessType || "other";
  } catch {
    return "other";
  }
}

function defaultData(): OnboardingData {
  const businessType = readIntakeBusinessType();
  return {
    businessType,
    services: STARTER_SERVICES[businessType] ?? [],
    staff: [{ name: "" }],
    hours: { ...DEFAULT_HOURS },
  };
}

function loadFromStorage(): OnboardingData {
  if (typeof window === "undefined") return defaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultData(), ...(JSON.parse(raw) as Partial<OnboardingData>) } : defaultData();
  } catch {
    return defaultData();
  }
}

// ── Component ──────────────────────────────────────────────────────
export function OnboardingForm() {
  const [data, setData] = useState<OnboardingData>(() => loadFromStorage());
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const patch = (partial: Partial<OnboardingData>) => setData((d) => ({ ...d, ...partial }));

  const valid =
    data.services.length > 0 &&
    data.services[0].name.trim() !== "" &&
    data.staff.length > 0 &&
    data.staff[0].name.trim() !== "" &&
    Object.values(data.hours).some((h) => h.open);

  const handleSubmit = () => {
    setSubmitted(true);
    localStorage.removeItem(STORAGE_KEY);
  };

  if (submitted) {
    return (
      <div className="pane intake-pane text-center">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="display text-2xl mb-3 text-ice">Thanks — we have what we need</h2>
        <p className="text-chrome mb-6">
          We&apos;ll use these details to build your site and come back to you with the first draft.
        </p>
        <Link href="/#demos" className="btn btn-glass">See a demo while you wait</Link>
      </div>
    );
  }

  return (
    <div className="pane intake-pane">
      <h2 className="display text-2xl mb-1 text-ice">A few details so we can build it</h2>
      <p className="text-chrome mb-6 text-sm">
        You&apos;ve paid — thank you. Tell us your services, team and hours. Nothing here is charged.
      </p>

      <ServicesSection data={data} patch={patch} />
      <TeamSection data={data} patch={patch} />
      <HoursSection data={data} patch={patch} />

      <div className="intake-nav mt-6">
        <span />
        <button className="btn btn-primary" onClick={handleSubmit} disabled={!valid}>
          Send my details →
        </button>
      </div>
    </div>
  );
}

interface SectionProps {
  data: OnboardingData;
  patch: (partial: Partial<OnboardingData>) => void;
}

// ── Services ───────────────────────────────────────────────────────
function ServicesSection({ data, patch }: SectionProps) {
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
    <section className="mb-8">
      <h3 className="text-ice font-semibold mb-1">Your services</h3>
      <p className="text-chrome mb-4 text-sm">We pre-filled common ones. Edit, remove or add your own.</p>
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
              <button className="btn btn-glass self-end text-sm px-3" onClick={() => removeService(i)} aria-label="Remove service">✕</button>
            </div>
          </div>
        ))}
      </div>
      {data.services.length < 10 && (
        <button className="btn btn-glass w-full" onClick={addService}>+ Add a service</button>
      )}
    </section>
  );
}

// ── Team ───────────────────────────────────────────────────────────
function TeamSection({ data, patch }: SectionProps) {
  const updateStaff = (i: number, name: string) => {
    const staff = [...data.staff];
    staff[i] = { name };
    patch({ staff });
  };
  const addStaff = () => patch({ staff: [...data.staff, { name: "" }] });
  const removeStaff = (i: number) => patch({ staff: data.staff.filter((_, idx) => idx !== i) });

  return (
    <section className="mb-8">
      <h3 className="text-ice font-semibold mb-1">Your team</h3>
      <p className="text-chrome mb-4 text-sm">Add the names of your staff. You can add photos later by email.</p>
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
    </section>
  );
}

// ── Hours ──────────────────────────────────────────────────────────
function HoursSection({ data, patch }: SectionProps) {
  const updateDay = (day: DayKey, field: keyof DayHours, value: boolean | string) => {
    patch({ hours: { ...data.hours, [day]: { ...data.hours[day], [field]: value } } });
  };

  return (
    <section className="mb-2">
      <h3 className="text-ice font-semibold mb-1">Your hours</h3>
      <p className="text-chrome mb-4 text-sm">Toggle each day on or off and set your open/close times.</p>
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
                  value={data.hours[day].start} onChange={(e) => updateDay(day, "start", e.target.value)} />
                <span className="text-chrome text-sm">to</span>
                <input className="intake-input text-sm" type="time"
                  value={data.hours[day].end} onChange={(e) => updateDay(day, "end", e.target.value)} />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
