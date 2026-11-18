"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ONBOARDING_SEED_KEY, parseBusinessTypeSeed } from "@/lib/onboarding";
import { PRICING } from "@/lib/pricing";
import { useOnboardingCopy } from "@/lib/i18n/context";
import {
  DAY_KEYS,
  DEFAULT_HOURS,
  MAX_SERVICES,
  MAX_TEAM,
  cleanOnboarding,
  copyHours,
  copyServices,
  onboardingProblems,
  type DayHours,
  type DayKey,
  type OnboardingDetails,
  type OnboardingService,
  type TeamMember,
} from "@/lib/onboarding-details";

/**
 * Post-payment onboarding (ADR 0011). One tile per team member: their name, their hours and
 * their own services and prices. A new tile starts as a copy of the first one, and any tile can
 * copy hours or services from another, so nobody types the same week twice.
 * The draft is kept in localStorage; on send it is emailed to us through /api/onboarding.
 */

const STARTER_SERVICES: Record<string, OnboardingService[]> = {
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

const STORAGE_KEY = "bookfront_onboarding_v2";

interface Props {
  /** From the payment page, when the customer arrives straight after paying. */
  sessionId?: string;
  paidBusinessName?: string;
  paidEmail?: string;
}

function readIntakeBusinessType(): string {
  if (typeof window === "undefined") return "other";
  try {
    return parseBusinessTypeSeed(localStorage.getItem(ONBOARDING_SEED_KEY));
  } catch {
    return "other";
  }
}

function defaultData(props: Props): OnboardingDetails {
  const businessType = readIntakeBusinessType();
  return {
    businessName: props.paidBusinessName ?? "",
    email: props.paidEmail ?? "",
    businessType,
    team: [{ name: "", hours: copyHours(DEFAULT_HOURS), services: copyServices(STARTER_SERVICES[businessType] ?? []) }],
    notes: "",
  };
}

function loadFromStorage(props: Props): OnboardingDetails {
  const fresh = defaultData(props);
  if (typeof window === "undefined") return fresh;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw) as Partial<OnboardingDetails>;
    if (!Array.isArray(saved.team) || saved.team.length === 0) return fresh;
    return { ...fresh, ...saved, businessName: saved.businessName || fresh.businessName, email: saved.email || fresh.email };
  } catch {
    return fresh;
  }
}

export function OnboardingForm(props: Props) {
  const o = useOnboardingCopy();
  const [data, setData] = useState<OnboardingDetails>(() => loadFromStorage(props));
  const [openTile, setOpenTile] = useState(0);
  const [state, setState] = useState<"editing" | "sending" | "sent" | "failed">("editing");
  const [showProblems, setShowProblems] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const patch = (partial: Partial<OnboardingDetails>) => setData((d) => ({ ...d, ...partial }));
  const patchMember = (i: number, partial: Partial<TeamMember>) =>
    setData((d) => ({ ...d, team: d.team.map((m, idx) => (idx === i ? { ...m, ...partial } : m)) }));

  const addMember = () => {
    setData((d) => {
      const first = d.team[0];
      return { ...d, team: [...d.team, { name: "", hours: copyHours(first.hours), services: copyServices(first.services) }] };
    });
    setOpenTile(data.team.length);
  };
  const removeMember = (i: number) => {
    setData((d) => ({ ...d, team: d.team.filter((_, idx) => idx !== i) }));
    setOpenTile(Math.max(0, i - 1));
  };

  // Unnamed tiles are dropped by cleanOnboarding, so check names here, tile by tile.
  const unnamed = data.team.map((m, i) => (m.name.trim() === "" ? i + 1 : 0)).filter(Boolean);
  const problems = [
    ...unnamed.map((n) => o.unnamed(n)),
    ...onboardingProblems(cleanOnboarding(data), o.problems, o.days).filter((p) => !(unnamed.length > 0 && p === o.problems.noTeam)),
  ];

  const handleSubmit = async () => {
    if (problems.length > 0) {
      setShowProblems(true);
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, sessionId: props.sessionId ?? "" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      localStorage.removeItem(STORAGE_KEY);
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  if (state === "sent") {
    return (
      <div className="pane intake-pane text-center">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="display text-2xl mb-3 text-ice">{o.sentTitle}</h2>
        <p className="text-chrome mb-6">{o.sentBody}</p>
        <Link href="/demos" className="btn btn-glass">{o.seeDemo}</Link>
      </div>
    );
  }

  return (
    <div className="pane intake-pane">
      <h2 className="display text-2xl mb-1 text-ice">{o.title}</h2>
      <p className="text-chrome mb-6 text-sm">{o.lead}</p>
      <TalkToPerson />

      <div className="onb-two">
        <div className="intake-field">
          <label className="intake-label" htmlFor="onb-business">{o.businessName}</label>
          <input id="onb-business" className="intake-input" type="text" autoComplete="organization"
            value={data.businessName} onChange={(e) => patch({ businessName: e.target.value })} />
        </div>
        <div className="intake-field">
          <label className="intake-label" htmlFor="onb-email">{o.email}</label>
          <input id="onb-email" className="intake-input" type="email" autoComplete="email"
            value={data.email} onChange={(e) => patch({ email: e.target.value })} />
        </div>
      </div>

      <h3 className="text-ice font-semibold mb-1 mt-2">{o.teamTitle}</h3>
      <p className="text-chrome mb-4 text-sm">{o.teamLead}</p>

      <div className="onb-tiles">
        {data.team.map((member, i) => (
          <MemberTile
            key={i}
            index={i}
            member={member}
            team={data.team}
            open={openTile === i}
            onToggle={() => setOpenTile(openTile === i ? -1 : i)}
            onChange={(partial) => patchMember(i, partial)}
            onRemove={data.team.length > 1 ? () => removeMember(i) : undefined}
          />
        ))}
        {data.team.length < MAX_TEAM && (
          <button type="button" className="onb-add-tile" onClick={addMember}>
            <span className="onb-add-plus" aria-hidden>+</span>
            <span>{o.addMember(data.team.length + 1)}</span>
            <small>{o.startsWith(data.team[0].name.trim() || o.member(1))}</small>
          </button>
        )}
      </div>

      <div className="intake-field mt-6">
        <label className="intake-label" htmlFor="onb-notes">{o.notes}</label>
        <textarea id="onb-notes" className="intake-input" rows={3} maxLength={2000}
          placeholder={o.notesPh}
          value={data.notes} onChange={(e) => patch({ notes: e.target.value })} />
      </div>

      {showProblems && problems.length > 0 && (
        <ul className="onb-problems" role="alert">
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
      {state === "failed" && (
        <p className="onb-problems" role="alert">
          {o.failed}
        </p>
      )}

      <div className="intake-nav mt-6">
        <span />
        <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={state === "sending"}>
          {state === "sending" ? o.sending : o.send}
        </button>
      </div>
    </div>
  );
}

/** For owners who would sooner tell a person than fill in a form. */
export function TalkToPerson() {
  const o = useOnboardingCopy();
  return (
    <p className="onb-human">
      <strong>{o.personStrong}</strong> {o.person1}{" "}
      <a href="mailto:hello@bookfront.ca?subject=My%20details%20for%20Bookfront">hello@bookfront.ca</a>, {o.person2}{" "}
      <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" data-track="book_call_click">{o.personCall}</a>{" "}
      {o.person3}
    </p>
  );
}

// ── One team member ────────────────────────────────────────────────
interface TileProps {
  index: number;
  member: TeamMember;
  team: TeamMember[];
  open: boolean;
  onToggle: () => void;
  onChange: (partial: Partial<TeamMember>) => void;
  onRemove?: () => void;
}

function tileLabel(member: TeamMember, index: number, o: { member: (n: number) => string }): string {
  return member.name.trim() || o.member(index + 1);
}

function MemberTile({ index, member, team, open, onToggle, onChange, onRemove }: TileProps) {
  const o = useOnboardingCopy();
  const others = team.map((m, i) => ({ m, i })).filter(({ i }) => i !== index);
  const openDays = DAY_KEYS.filter((d) => member.hours[d].open).length;

  return (
    <section className={`onb-tile${open ? " is-open" : ""}`}>
      <button type="button" className="onb-tile-head" onClick={onToggle} aria-expanded={open}>
        <span className="onb-tile-num">{index + 1}</span>
        <span className="onb-tile-title">
          <strong>{tileLabel(member, index, o)}</strong>
          <small>{o.summary(openDays, member.services.length)}</small>
        </span>
        <span className="onb-tile-chevron" aria-hidden>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="onb-tile-body">
          <div className="intake-field">
            <label className="intake-label" htmlFor={`onb-name-${index}`}>{o.name}</label>
            <input id={`onb-name-${index}`} className="intake-input" type="text"
              placeholder={index === 0 ? o.ownerPh : o.theirPh}
              value={member.name} onChange={(e) => onChange({ name: e.target.value })} />
          </div>

          <HoursEditor
            index={index}
            hours={member.hours}
            others={others}
            onChange={(hours) => onChange({ hours })}
          />
          <ServicesEditor
            index={index}
            services={member.services}
            others={others}
            onChange={(services) => onChange({ services })}
          />

          {onRemove && (
            <button type="button" className="btn btn-glass text-sm mt-4" onClick={onRemove}>{o.remove(tileLabel(member, index, o))}</button>
          )}
        </div>
      )}
    </section>
  );
}

/** "Same as …" tick box with a picker: ticking it copies from the chosen tile; the copy stays editable. */
function CopyFrom({ id, what, others, onCopy }: { id: string; what: string; others: { m: TeamMember; i: number }[]; onCopy: (from: TeamMember) => void }) {
  const o = useOnboardingCopy();
  const [from, setFrom] = useState(others[0]?.i ?? 0);
  const [done, setDone] = useState(false);
  if (others.length === 0) return null;
  const source = others.find((o) => o.i === from) ?? others[0];
  return (
    <label className="onb-copy" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={done}
        onChange={(e) => {
          setDone(e.target.checked);
          if (e.target.checked) onCopy(source.m);
        }}
      />
      <span>{o.copyFrom(what)}</span>
      <select
        className="intake-input onb-copy-select"
        value={source.i}
        aria-label={o.copyFrom(what)}
        onClick={(e) => e.preventDefault()}
        onChange={(e) => {
          const next = Number(e.target.value);
          setFrom(next);
          const picked = others.find((o) => o.i === next);
          if (done && picked) onCopy(picked.m);
        }}
      >
        {others.map(({ m, i }) => <option key={i} value={i}>{i + 1}. {tileLabel(m, i, o)}</option>)}
      </select>
      {done && <small>{o.copied}</small>}
    </label>
  );
}

function HoursEditor({ index, hours, others, onChange }: { index: number; hours: TeamMember["hours"]; others: { m: TeamMember; i: number }[]; onChange: (h: TeamMember["hours"]) => void }) {
  const o = useOnboardingCopy();
  const updateDay = (day: DayKey, partial: Partial<DayHours>) => onChange({ ...hours, [day]: { ...hours[day], ...partial } });
  const firstOpen = DAY_KEYS.find((d) => hours[d].open);

  return (
    <div className="onb-block">
      <h4 className="onb-block-title">{o.hours}</h4>
      <CopyFrom id={`onb-copy-hours-${index}`} what={o.hoursWord} others={others} onCopy={(from) => onChange(copyHours(from.hours))} />
      <div className="onb-days">
        {DAY_KEYS.map((day) => (
          <div key={day} className={`onb-day${hours[day].open ? "" : " is-closed"}`}>
            <label className="onb-day-name">
              <input type="checkbox" checked={hours[day].open} onChange={(e) => updateDay(day, { open: e.target.checked })} />
              <span>{o.days[day]}</span>
            </label>
            {hours[day].open ? (
              <span className="onb-day-times">
                <input className="intake-input" type="time" aria-label={o.opens(o.days[day])}
                  value={hours[day].start} onChange={(e) => updateDay(day, { start: e.target.value })} />
                <span className="text-chrome text-sm">{o.to}</span>
                <input className="intake-input" type="time" aria-label={o.closes(o.days[day])}
                  value={hours[day].end} onChange={(e) => updateDay(day, { end: e.target.value })} />
              </span>
            ) : (
              <span className="text-chrome text-sm">{o.closed}</span>
            )}
          </div>
        ))}
      </div>
      {firstOpen && (
        <button
          type="button"
          className="btn btn-glass text-sm mt-3"
          onClick={() =>
            onChange(Object.fromEntries(DAY_KEYS.map((d) => [d, hours[d].open ? { ...hours[d], start: hours[firstOpen].start, end: hours[firstOpen].end } : hours[d]])) as TeamMember["hours"])
          }
        >
          {o.sameTimes(o.days[firstOpen])}
        </button>
      )}
    </div>
  );
}

function ServicesEditor({ index, services, others, onChange }: { index: number; services: OnboardingService[]; others: { m: TeamMember; i: number }[]; onChange: (s: OnboardingService[]) => void }) {
  const o = useOnboardingCopy();
  const update = (i: number, partial: Partial<OnboardingService>) => onChange(services.map((s, idx) => (idx === i ? { ...s, ...partial } : s)));

  return (
    <div className="onb-block">
      <h4 className="onb-block-title">{o.servicesTitle}</h4>
      <CopyFrom id={`onb-copy-services-${index}`} what={o.servicesWord} others={others} onCopy={(from) => onChange(copyServices(from.services))} />
      <div className="flex flex-col gap-3 mb-3">
        {services.map((s, i) => (
          <div key={i} className="onb-service">
            <input className="intake-input" type="text" placeholder={o.serviceName} aria-label={o.serviceName}
              value={s.name} onChange={(e) => update(i, { name: e.target.value })} />
            <div className="onb-service-row">
              <label>
                <span className="intake-label text-xs">{o.minutes}</span>
                <input className="intake-input" type="number" min={5} max={480} step={5}
                  value={s.durationMin} onChange={(e) => update(i, { durationMin: Number(e.target.value) })} />
              </label>
              <label>
                <span className="intake-label text-xs">{o.price}</span>
                <input className="intake-input" type="number" min={0} step={1}
                  value={s.priceCad} onChange={(e) => update(i, { priceCad: Number(e.target.value) })} />
              </label>
              <button type="button" className="btn btn-glass text-sm px-3" onClick={() => onChange(services.filter((_, idx) => idx !== i))} aria-label={o.removeService(s.name)}>✕</button>
            </div>
          </div>
        ))}
      </div>
      {services.length < MAX_SERVICES && (
        <button type="button" className="btn btn-glass w-full" onClick={() => onChange([...services, { name: "", durationMin: 30, priceCad: 0 }])}>{o.addService}</button>
      )}
    </div>
  );
}
