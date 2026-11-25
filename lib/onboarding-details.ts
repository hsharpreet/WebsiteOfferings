/**
 * The details a customer sends after paying: one tile per team member, each with its own hours
 * and its own services and prices. Pure: no network, no env reads.
 * `cleanOnboarding` is the only way submitted JSON gets in; it trims, caps and drops bad values.
 */

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export interface OnboardingService {
  name: string;
  durationMin: number;
  priceCad: number;
}
export interface DayHours {
  open: boolean;
  start: string;
  end: string;
}
export type WeekHours = Record<DayKey, DayHours>;

export interface TeamMember {
  name: string;
  hours: WeekHours;
  services: OnboardingService[];
}

export type DomainPreference = "" | "subdomain" | "own" | "managed";

export interface OnboardingDetails {
  businessName: string;
  email: string;
  businessType: string;
  city: string;
  address: string;
  instagram: string;
  taxInfo: string;
  languages: string[];
  domainPreference: DomainPreference;
  domainName: string;
  referrer: string;
  team: TeamMember[];
  notes: string;
}

export const MAX_TEAM = 12;
export const MAX_SERVICES = 20;

export const DEFAULT_HOURS: WeekHours = {
  mon: { open: true, start: "09:00", end: "17:00" },
  tue: { open: true, start: "09:00", end: "17:00" },
  wed: { open: true, start: "09:00", end: "17:00" },
  thu: { open: true, start: "09:00", end: "17:00" },
  fri: { open: true, start: "09:00", end: "17:00" },
  sat: { open: false, start: "10:00", end: "16:00" },
  sun: { open: false, start: "10:00", end: "16:00" },
};

export function copyHours(hours: WeekHours): WeekHours {
  return Object.fromEntries(DAY_KEYS.map((d) => [d, { ...hours[d] }])) as WeekHours;
}

export function copyServices(services: OnboardingService[]): OnboardingService[] {
  return services.map((s) => ({ ...s }));
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});

function cleanHours(raw: unknown): WeekHours {
  const source = obj(raw);
  return Object.fromEntries(
    DAY_KEYS.map((d) => {
      const day = obj(source[d]);
      const start = typeof day.start === "string" && TIME.test(day.start) ? day.start : DEFAULT_HOURS[d].start;
      const end = typeof day.end === "string" && TIME.test(day.end) ? day.end : DEFAULT_HOURS[d].end;
      return [d, { open: day.open === true, start, end }];
    }),
  ) as WeekHours;
}

function cleanServices(raw: unknown): OnboardingService[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_SERVICES)
    .map((s) => {
      const o = obj(s);
      return { name: text(o.name, 80), durationMin: Math.round(num(o.durationMin, 5, 480, 30)), priceCad: num(o.priceCad, 0, 100000, 0) };
    })
    .filter((s) => s.name !== "");
}

const DOMAIN_PREFS = new Set<DomainPreference>(["subdomain", "own", "managed"]);

/** Normalises untrusted input. Team members with no name are dropped. */
export function cleanOnboarding(raw: unknown): OnboardingDetails {
  const o = obj(raw);
  const team = (Array.isArray(o.team) ? o.team : [])
    .slice(0, MAX_TEAM)
    .map((m) => {
      const member = obj(m);
      return { name: text(member.name, 80), hours: cleanHours(member.hours), services: cleanServices(member.services) };
    })
    .filter((m) => m.name !== "");
  const languages = Array.isArray(o.languages)
    ? [...new Set(o.languages.map((l) => text(l, 40)).filter(Boolean))].slice(0, 4)
    : [];
  const rawDomain = typeof o.domainPreference === "string" ? (o.domainPreference as DomainPreference) : "";
  const domainPreference: DomainPreference = DOMAIN_PREFS.has(rawDomain) ? rawDomain : "";
  return {
    businessName: text(o.businessName, 120),
    email: text(o.email, 200),
    businessType: text(o.businessType, 40),
    city: text(o.city, 120),
    address: text(o.address, 200),
    instagram: text(o.instagram, 100),
    taxInfo: text(o.taxInfo, 100),
    languages,
    domainPreference,
    domainName: domainPreference === "subdomain" ? "" : text(o.domainName, 200),
    referrer: text(o.referrer, 120),
    team,
    notes: text(o.notes, 2000),
  };
}

/** The sentences onboardingProblems uses, so the form can show them in the visitor's language. */
export interface ProblemWords {
  businessName: string;
  email: string;
  noTeam: string;
  noService: (name: string) => string;
  noDay: (name: string) => string;
  badHours: (name: string, day: string) => string;
}

const ENGLISH_PROBLEMS: ProblemWords = {
  businessName: "Add your business name.",
  email: "Add the email you signed up with.",
  noTeam: "Add at least one team member with a name.",
  noService: (name) => `Add at least one service for ${name}.`,
  noDay: (name) => `Mark at least one day open for ${name}.`,
  badHours: (name, day) => `${name}: ${day} closes before it opens.`,
};

/** What is still missing, in the customer's words. Empty when the details can be sent. */
export function onboardingProblems(d: OnboardingDetails, words: ProblemWords = ENGLISH_PROBLEMS, days: Record<DayKey, string> = DAY_LABELS): string[] {
  const problems: string[] = [];
  if (d.businessName === "") problems.push(words.businessName);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) problems.push(words.email);
  if (d.team.length === 0) problems.push(words.noTeam);
  for (const m of d.team) {
    if (m.services.length === 0) problems.push(words.noService(m.name));
    if (!DAY_KEYS.some((day) => m.hours[day].open)) problems.push(words.noDay(m.name));
    for (const day of DAY_KEYS) {
      const h = m.hours[day];
      if (h.open && h.start >= h.end) problems.push(words.badHours(m.name, days[day]));
    }
  }
  return problems;
}

/** "09:00" -> "9:00 am" */
function clock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function hoursLines(hours: WeekHours): string[] {
  return DAY_KEYS.map((d) => `  ${DAY_LABELS[d].padEnd(10)} ${hours[d].open ? `${clock(hours[d].start)} to ${clock(hours[d].end)}` : "closed"}`);
}

export interface PaidContext {
  /** Verified from Stripe when the customer arrives from the payment page. */
  stripeSession?: string;
  paidBusinessName?: string;
  paidEmail?: string;
  test?: boolean;
  /** The paid sign-up as "Label: value" lines, so this one email is the complete record. */
  signupLines?: string[];
  /** The subject of the sign-up email, reused so the two emails thread together. */
  subject?: string;
  /** Total team members covered by the paid order (1 included + paid extras). Undefined when unmatched or non-booking plan. */
  paidTeamCount?: number;
}

/** The one email we get with everything the customer entered. */
export function buildOnboardingEmail(d: OnboardingDetails, paid: PaidContext = {}): { subject: string; text: string } {
  const test = paid.test ? "[TEST] " : "";
  const domainLine =
    d.domainPreference === "managed"
      ? `Web address: Register .ca domain — ${d.domainName || "(name not given)"}`
      : d.domainPreference === "own"
        ? `Web address: Connect own domain — ${d.domainName || "(not given)"}`
        : d.domainPreference === "subdomain"
          ? "Web address: Free bookfront.ca address"
          : d.domainName
            ? `Web address: ${d.domainName}`
            : "";
  const lines: string[] = [
    `${test}${d.businessName} sent the details for their build.`,
    "",
    `Business: ${d.businessName}`,
    `Email: ${d.email}`,
  ];
  if (d.businessType) lines.push(`Type: ${d.businessType}`);
  if (d.city) lines.push(`City: ${d.city}`);
  if (d.address) lines.push(`Address: ${d.address}`);
  if (d.instagram) lines.push(`Instagram: ${d.instagram}`);
  if (d.taxInfo) lines.push(`Tax / GST number: ${d.taxInfo}`);
  if (d.languages.length > 0) lines.push(`Languages: ${d.languages.join(", ")}`);
  if (domainLine) lines.push(domainLine);
  if (d.referrer) lines.push(`Referred by: ${d.referrer}`);
  const teamLine =
    typeof paid.paidTeamCount === "number"
      ? `Team members: paid for ${paid.paidTeamCount}, sent ${d.team.length}${d.team.length > paid.paidTeamCount ? " ⚠️ follow up" : ""}`
      : `Team members: ${d.team.length}`;
  lines.push(
    paid.stripeSession
      ? `Matched to the paid sign-up: ${paid.paidBusinessName ?? ""} <${paid.paidEmail ?? ""}> (Stripe session ${paid.stripeSession})`
      : "Not matched to a payment automatically: check the business name and email against the sign-up sheet.",
    "",
    teamLine,
  );

  d.team.forEach((m, i) => {
    lines.push("", `--- Team member ${i + 1}: ${m.name} ---`, "Hours:", ...hoursLines(m.hours), "Services:");
    for (const s of m.services) lines.push(`  ${s.name}: ${s.durationMin} min, $${s.priceCad.toFixed(2)}`);
  });
  if (d.notes) lines.push("", "Notes from the customer:", d.notes);
  if (paid.signupLines?.length) lines.push("", "--- What they ordered and paid (from the sign-up) ---", ...paid.signupLines);

  if (paid.subject) return { subject: paid.subject, text: lines.join("\n") };
  return { subject: `${test}Build details: ${d.businessName} (${d.team.length} team member${d.team.length === 1 ? "" : "s"})`, text: lines.join("\n") };
}
