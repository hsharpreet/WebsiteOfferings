"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { AddressField } from "@/components/intake/AddressField";
import { ONBOARDING_SEED_KEY, parseBusinessTypeSeed } from "@/lib/onboarding";
import { EXTRAS, PRICING, TEAM_MEMBERS } from "@/lib/pricing";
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
  type DomainPreference,
  type OnboardingDetails,
  type OnboardingService,
  type TeamMember,
} from "@/lib/onboarding-details";

/**
 * Post-payment onboarding (ADR 0011, expanded WEB-053).
 * Collects the business details that moved out of /request (business type, city, street address,
 * Instagram, tax/GST number, website languages, web address / domain name, referral) plus one tile
 * per team member with their hours and services.
 * The draft is kept in localStorage; on send it is emailed to us and saved through /api/onboarding.
 */

const BUSINESS_TYPES = [
  { id: "barbershop", icon: "✂️" },
  { id: "hair_salon", icon: "💇" },
  { id: "nail_studio", icon: "💅" },
  { id: "dental", icon: "🦷" },
  { id: "auto_detailing", icon: "🚗" },
  { id: "other", icon: "🏪" },
] as const;

const LANGUAGES = ["English", "French", "Spanish", "Other"] as const;
/** Matches cleanOnboarding's 4-language cap; more than EXTRAS.includedLanguages (1) is quoted on request. */
const MAX_LANGUAGES = 4;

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

/** True when a list of services is empty or matches an unmodified starter preset. */
function isUntouchedPreset(services: OnboardingService[]): boolean {
  if (services.length === 0) return true;
  const sig = JSON.stringify(services);
  return Object.values(STARTER_SERVICES).some((preset) => JSON.stringify(preset) === sig);
}

const STORAGE_KEY = "bookfront_onboarding_v2";

interface Props {
  /** From the payment page, when the customer arrives straight after paying. */
  sessionId?: string;
  paidBusinessName?: string;
  paidEmail?: string;
  paidPlan?: string;
  paidDomain?: string;
  /** Paid extra team members from the Stripe session (booking plan only). Undefined when no paid session. */
  paidExtraTeam?: number;
}

interface OnboardingDraft extends OnboardingDetails {
  /** Free-text language typed when "Other" is picked; resolved into `languages` on submit. */
  otherLanguage: string;
}

function readIntakeBusinessType(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(ONBOARDING_SEED_KEY);
    if (!raw) return "";
    return parseBusinessTypeSeed(raw);
  } catch {
    return "";
  }
}

function initialDomainPref(paidDomain?: string): DomainPreference {
  if (paidDomain === "managed" || paidDomain === "own" || paidDomain === "subdomain") return paidDomain;
  return "";
}

function defaultData(props: Props): OnboardingDraft {
  const businessType = readIntakeBusinessType();
  return {
    businessName: props.paidBusinessName ?? "",
    email: props.paidEmail ?? "",
    businessType,
    city: "",
    address: "",
    instagram: "",
    taxInfo: "",
    languages: [],
    otherLanguage: "",
    domainPreference: initialDomainPref(props.paidDomain),
    domainName: "",
    referrer: "",
    team: [{ name: "", hours: copyHours(DEFAULT_HOURS), services: copyServices(STARTER_SERVICES[businessType] ?? []) }],
    notes: "",
  };
}

function loadFromStorage(props: Props): OnboardingDraft {
  const fresh = defaultData(props);
  if (typeof window === "undefined") return fresh;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw) as Partial<OnboardingDraft>;
    if (!Array.isArray(saved.team) || saved.team.length === 0) return fresh;
    return {
      ...fresh,
      ...saved,
      businessName: saved.businessName || fresh.businessName,
      email: saved.email || fresh.email,
      languages: Array.isArray(saved.languages) ? saved.languages : [],
      otherLanguage: typeof saved.otherLanguage === "string" ? saved.otherLanguage : "",
      domainPreference: saved.domainPreference || fresh.domainPreference,
    };
  } catch {
    return fresh;
  }
}

const subscribeNoop = () => () => {};

export function OnboardingForm(props: Props) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) {
    return <div className="pane intake-pane text-chrome">Loading…</div>;
  }
  return <OnboardingFormBody {...props} />;
}

function OnboardingFormBody(props: Props) {
  const o = useOnboardingCopy();
  const [data, setData] = useState<OnboardingDraft>(() => loadFromStorage(props));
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

  const patch = (partial: Partial<OnboardingDraft>) => setData((d) => ({ ...d, ...partial }));
  const patchMember = (i: number, partial: Partial<TeamMember>) =>
    setData((d) => ({ ...d, team: d.team.map((m, idx) => (idx === i ? { ...m, ...partial } : m)) }));

  const pickBusinessType = (typeId: string) => {
    setData((d) => {
      const canPrefill = d.team.length === 1 && isUntouchedPreset(d.team[0].services);
      const nextTeam = canPrefill
        ? [{ ...d.team[0], services: copyServices(STARTER_SERVICES[typeId] ?? []) }]
        : d.team;
      return { ...d, businessType: typeId, team: nextTeam };
    });
  };

  const toggleLanguage = (lang: string) => {
    if (data.languages.includes(lang)) {
      patch({ languages: data.languages.filter((l) => l !== lang) });
    } else if (data.languages.length < MAX_LANGUAGES) {
      patch({ languages: [...data.languages, lang] });
    }
  };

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

  const resolvedLanguages = data.languages.map((l) => (l === "Other" ? data.otherLanguage.trim() || "Other" : l));
  const payloadForValidation: OnboardingDetails = { ...data, languages: resolvedLanguages };

  // Unnamed tiles are dropped by cleanOnboarding, so check names here, tile by tile.
  const unnamed = data.team.map((m, i) => (m.name.trim() === "" ? i + 1 : 0)).filter(Boolean);
  const problems = [
    ...unnamed.map((n) => o.unnamed(n)),
    ...onboardingProblems(cleanOnboarding(payloadForValidation), o.problems, o.days).filter(
      (p) => !(unnamed.length > 0 && p === o.problems.noTeam),
    ),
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
        body: JSON.stringify({ ...payloadForValidation, sessionId: props.sessionId ?? "" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ONBOARDING_SEED_KEY);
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

  const showWebsitePrefs = props.paidPlan !== "ai_only";
  const hasPaidTeam = typeof props.paidExtraTeam === "number";
  const paidExtra = hasPaidTeam ? (props.paidExtraTeam as number) : 0;
  const paidTeamTotal = hasPaidTeam ? TEAM_MEMBERS.included + paidExtra : null;
  const overPaidTeam = paidTeamTotal !== null && data.team.length > paidTeamTotal;

  return (
    <div className="pane intake-pane">
      <h2 className="display text-2xl mb-1 text-ice">{o.title}</h2>
      <p className="text-chrome mb-6 text-sm">{o.lead}</p>
      <TalkToPerson />

      {/* Business identity */}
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

      {/* About your business (moved from /request, WEB-053) */}
      <h3 className="text-ice font-semibold mb-1 mt-4">{o.businessTitle}</h3>
      <p className="text-chrome mb-3 text-sm">{o.businessTypeLead}</p>
      <div className="intake-type-grid mb-5" role="group" aria-label={o.businessTypeLabel}>
        {BUSINESS_TYPES.map((bt) => (
          <button
            key={bt.id}
            type="button"
            aria-pressed={data.businessType === bt.id}
            className={`intake-type-btn${data.businessType === bt.id ? " selected" : ""}`}
            onClick={() => pickBusinessType(bt.id)}
          >
            <span className="intake-type-icon">{bt.icon}</span>
            {o.types[bt.id]}
          </button>
        ))}
      </div>

      <div className="onb-two">
        <div className="intake-field">
          <label className="intake-label" htmlFor="onb-city">{o.city}</label>
          <input id="onb-city" className="intake-input" type="text" placeholder={o.cityPh} maxLength={120}
            value={data.city} onChange={(e) => patch({ city: e.target.value })} />
        </div>
        <div className="intake-field">
          <label className="intake-label" htmlFor="onb-instagram">{o.instagram}</label>
          <input id="onb-instagram" className="intake-input" type="text" placeholder={o.instagramPh} maxLength={100}
            value={data.instagram} onChange={(e) => patch({ instagram: e.target.value })} />
        </div>
      </div>

      <div className="intake-field">
        <label className="intake-label" htmlFor="onb-address">{o.address}</label>
        <AddressField id="onb-address" value={data.address} placeholder={o.addressPh} onChange={(address) => patch({ address })} />
        <span className="text-chrome text-xs">{o.addressNote}</span>
      </div>

      <div className="intake-field">
        <label className="intake-label" htmlFor="onb-tax">{o.taxInfo}</label>
        <input id="onb-tax" className="intake-input" type="text" placeholder={o.taxInfoPh} maxLength={100}
          value={data.taxInfo} onChange={(e) => patch({ taxInfo: e.target.value })} />
      </div>

      {/* Website preferences (moved from /request, WEB-053) */}
      {showWebsitePrefs && (
        <>
          <h3 className="text-ice font-semibold mb-1 mt-6">{o.websiteTitle}</h3>
          <p className="text-ice font-semibold text-sm mb-1 mt-3">{o.langTitle}</p>
          <p className="text-chrome text-xs mb-2">{o.langBody}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {LANGUAGES.map((lang) => {
              const on = data.languages.includes(lang);
              const full = !on && data.languages.length >= MAX_LANGUAGES;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={on}
                  disabled={full}
                  className={`btn text-sm ${on ? "btn-primary" : "btn-glass"}`}
                  onClick={() => toggleLanguage(lang)}
                >
                  {on ? "✓ " : ""}{o.langNames[lang] ?? lang}
                </button>
              );
            })}
          </div>
          {data.languages.length > EXTRAS.includedLanguages && (
            <p className="text-chrome text-xs mb-3" role="note">{o.langQuoteNote}</p>
          )}
          {data.languages.includes("Other") && (
            <input
              className="intake-input mb-3"
              placeholder={o.otherLangPh}
              maxLength={40}
              value={data.otherLanguage}
              onChange={(e) => patch({ otherLanguage: e.target.value })}
            />
          )}

          <p className="text-ice font-semibold text-sm mb-2 mt-4">{o.domainTitle}</p>
          <div className="grid gap-3 mb-3">
            <Choice selected={data.domainPreference === "subdomain"} onClick={() => patch({ domainPreference: "subdomain", domainName: "" })}>
              <span className="text-ice font-semibold text-sm block">{o.domainSubdomain}</span>
              <span className="text-chrome text-sm">{o.domainSubdomainBody}</span>
            </Choice>
            <Choice selected={data.domainPreference === "own"} onClick={() => patch({ domainPreference: "own" })}>
              <span className="text-ice font-semibold text-sm block">{o.domainOwn}</span>
              <span className="text-chrome text-sm">{o.domainOwnBody}</span>
            </Choice>
            <Choice selected={data.domainPreference === "managed"} onClick={() => patch({ domainPreference: "managed" })}>
              <span className="text-ice font-semibold text-sm block">{o.domainManaged}</span>
              <span className="text-chrome text-sm">{o.domainManagedBody}</span>
            </Choice>
          </div>
          {data.domainPreference === "own" && (
            <input
              id="onb-domain-own"
              className="intake-input mb-3"
              placeholder={o.domainOwnPh}
              maxLength={200}
              value={data.domainName}
              onChange={(e) => patch({ domainName: e.target.value })}
            />
          )}
          {data.domainPreference === "managed" && (
            <div className="mb-3">
              <input
                id="onb-domain-wanted"
                className="intake-input mb-1"
                placeholder={o.domainWantedPh}
                maxLength={200}
                value={data.domainName}
                onChange={(e) => patch({ domainName: e.target.value })}
              />
              <p className="text-chrome text-xs m-0">{o.domainWantedNote}</p>
            </div>
          )}
        </>
      )}

      {/* Team, hours, services and prices */}
      <h3 className="text-ice font-semibold mb-1 mt-6">{o.teamTitle}</h3>
      <p className="text-chrome mb-4 text-sm">{o.teamLead}</p>
      {paidTeamTotal !== null && (
        <p className="onb-team-note" role="note">
          {o.teamPlanNote(paidTeamTotal, TEAM_MEMBERS.included, paidExtra)}
        </p>
      )}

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
      {overPaidTeam && paidTeamTotal !== null && (
        <p className="onb-team-warn" role="status" aria-live="polite">
          {o.teamOverWarning(data.team.length, paidTeamTotal)}
        </p>
      )}

      {/* Referral (moved from /request, WEB-053) */}
      <div className="intake-field mt-6">
        <label className="intake-label" htmlFor="onb-referrer">{o.referrer}</label>
        <input id="onb-referrer" className="intake-input" type="text" placeholder={o.referrerPh} maxLength={120}
          value={data.referrer} onChange={(e) => patch({ referrer: e.target.value })} />
        <span className="text-chrome text-xs">{o.referrerNote}</span>
      </div>

      <div className="intake-field mt-4">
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
  const source = others.find((item) => item.i === from) ?? others[0];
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
          const picked = others.find((item) => item.i === next);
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
