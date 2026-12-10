/**
 * Intake -> TenantSite (WEB-085 step 5). Pure: no fs, no network. `scripts/new-client.mjs` bundles
 * this file, runs it and writes `lib/clients/<slug>.ts`. Hero, about, FAQ and service blurbs get
 * plain placeholders from the intake; `scripts/draft-copy.mjs` (step 8) replaces them with a draft.
 */

import { DAY_KEYS, type DayKey, type TeamMember } from "@/lib/onboarding-details";
import type { ClientIntake } from "./intake";
import { paletteLook, PALETTES_BY_KIND, type PaletteId } from "./palettes";
import type { OpeningWindow, Service, SimpleLook, StaffMember, TenantSite, Weekday } from "./types";

const WEEKDAY: Record<DayKey, Weekday> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

/** Kinds that have a palette class in the animated template. */
const THEMED_KINDS: ReadonlySet<TenantSite["kind"]> = new Set(["barbershop", "salon", "dental", "nail_studio", "auto_detailing"]);

/** Free-text business type -> template kind. Unknown types fall back to "other". */
export function kindFromBusinessType(businessType: string): TenantSite["kind"] {
  const t = businessType.toLowerCase();
  if (/barber/.test(t)) return "barbershop";
  if (/nail/.test(t)) return "nail_studio";
  if (/salon|hair|beauty|spa|lash|brow/.test(t)) return "salon";
  if (/dent|ortho/.test(t)) return "dental";
  if (/auto|detail|car wash|mechanic|garage/.test(t)) return "auto_detailing";
  if (/real estate|realtor/.test(t)) return "real_estate";
  return "other";
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Shop hours = the widest open window across the team, per day. */
function shopHours(team: TeamMember[]): OpeningWindow[] {
  const out: OpeningWindow[] = [];
  for (const day of DAY_KEYS) {
    const open = team.map((m) => m.hours[day]).filter((d) => d.open);
    if (open.length === 0) continue;
    out.push({
      weekday: WEEKDAY[day],
      open: Math.min(...open.map((d) => toMinutes(d.start))),
      close: Math.max(...open.map((d) => toMinutes(d.end))),
    });
  }
  return out.sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7));
}

function idFrom(name: string, taken: Set<string>): string {
  const base =
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "item";
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

function buildServices(intake: ClientIntake): { services: Service[]; idsByName: Map<string, string> } {
  const taken = new Set<string>();
  const idsByName = new Map<string, string>();
  const services: Service[] = [];
  for (const member of intake.team) {
    for (const s of member.services) {
      const key = s.name.toLowerCase();
      if (idsByName.has(key)) continue;
      const id = idFrom(s.name, taken);
      idsByName.set(key, id);
      const blurb = intake.serviceBlurbs[key];
      services.push({
        id,
        name: s.name,
        durationMin: s.durationMin,
        bufferMin: intake.booking.bufferMin,
        priceCents: s.priceCad > 0 ? Math.round(s.priceCad * 100) : null,
        ...(blurb ? { blurb } : {}),
      });
    }
  }
  return { services, idsByName };
}

function buildStaff(intake: ClientIntake, idsByName: Map<string, string>): StaffMember[] {
  const taken = new Set<string>();
  return intake.team.map((m) => {
    const role = intake.roles[m.name.toLowerCase()];
    return {
      id: idFrom(m.name, taken),
      name: m.name,
      role: role ?? "Team member",
      serviceIds: m.services.map((s) => idsByName.get(s.name.toLowerCase())).filter((id): id is string => Boolean(id)),
    };
  });
}

/** Palette to use: the one picked at intake, else the default for the business type. */
export function pickPalette(intake: ClientIntake, kind: TenantSite["kind"]): PaletteId {
  if (intake.palette !== "") return intake.palette;
  return (PALETTES_BY_KIND[kind] ?? PALETTES_BY_KIND.other)[0];
}

/** `simple` look for the Website plan; animated look for Booking and AI when the type has a theme. */
export function wantsSimpleLook(intake: ClientIntake, kind: TenantSite["kind"]): boolean {
  return intake.plan === "website" || !THEMED_KINDS.has(kind);
}

function buildSimple(intake: ClientIntake, palette: PaletteId, kind: TenantSite["kind"]): SimpleLook {
  const city = intake.city || "your area";
  const isFr = intake.languages.some((l) => /^fr/i.test(l)) && !intake.languages.some((l) => /^en/i.test(l));
  return {
    ...paletteLook(palette),
    booking: intake.plan !== "website",
    eyebrow: `${intake.businessType || "Local business"} in ${city}`,
    servicesTitle: kind === "other" ? "What we offer" : "Services and prices",
    highlights: [
      { title: "Easy to reach", body: `Call, text or visit us in ${city}.` },
      { title: "Clear prices", body: "See what each service costs before you come in." },
      { title: "Local and friendly", body: `${intake.businessName} is a small shop that knows its regulars.` },
    ],
    ...(intake.email ? { email: intake.email } : {}),
    glyph: "leaf",
    ...(isFr ? { lang: "fr" as const } : {}),
  };
}

export interface BuiltClient {
  site: TenantSite;
  /** Name of the exported constant, e.g. `sampleSalon`. */
  exportName: string;
  /** Assets the intake names, relative to public/clients/<slug>/. */
  assets: { logo: string; photos: string[] };
}

export function exportNameOf(slug: string): string {
  const camel = slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return /^[0-9]/.test(camel) ? `site${camel}` : camel;
}

export function buildClient(intake: ClientIntake): BuiltClient {
  const kind = kindFromBusinessType(intake.businessType);
  const palette = pickPalette(intake, kind);
  const { services, idsByName } = buildServices(intake);
  const city = intake.city || "town";
  const headline = intake.tagline || `${intake.businessName}, ${city}`;
  const bookingPlan = intake.plan !== "website";

  const site: TenantSite = {
    slug: intake.slug,
    name: intake.businessName,
    wordmark: intake.wordmark,
    kind,
    timezone: "America/Edmonton",
    theme: "glass",
    isDemo: false,
    hours: shopHours(intake.team),
    closedDates: intake.closedDates,
    services,
    staff: buildStaff(intake, idsByName),
    content: {
      version: 1,
      hero: {
        headline,
        subheadline: `${intake.businessType || "Local business"} in ${city}. ${bookingPlan ? "Book online in under a minute." : "Call us to book."}`,
        ctaLabel: bookingPlan ? "Book now" : "Call us",
      },
      about: { body: `${intake.businessName} is a ${(intake.businessType || "local business").toLowerCase()} in ${city}, Alberta. DRAFT: replace with the owner's story.` },
      reviews: { items: intake.reviews },
      faq: {
        items: [
          { q: "Where are you?", a: intake.address || `In ${city}, Alberta.` },
          { q: "How do I pay?", a: intake.booking.payOnline ? "You can pay online when you book." : "Pay in the shop. Nothing is charged online." },
          ...(bookingPlan
            ? [{ q: "How do I move or cancel my booking?", a: `Use the link in your confirmation text. Please give ${intake.booking.cancelNoticeHours} hours' notice.` }]
            : []),
        ],
      },
      contact: {
        address: intake.address,
        phone: intake.phone,
        ...(intake.instagram ? { instagram: intake.instagram } : {}),
        mapQuery: [intake.address, intake.city, "AB"].filter(Boolean).join(", "),
      },
    },
    ...(wantsSimpleLook(intake, kind) ? { simple: buildSimple(intake, palette, kind) } : {}),
    palette,
    ...(intake.bookingUrl ? { bookingUrl: intake.bookingUrl } : {}),
    ...(intake.phoneE164 ? { phoneE164: intake.phoneE164 } : {}),
    ...(intake.smsSenderName ? { smsSenderName: intake.smsSenderName } : {}),
    ...(intake.googleReviewUrl ? { googleReviewUrl: intake.googleReviewUrl } : {}),
    // `indexable` is left unset on purpose: a new site is a noindex preview until Harry flips it at go-live.
  };

  return { site, exportName: exportNameOf(intake.slug), assets: { logo: intake.logo, photos: intake.photos } };
}

/** The `lib/clients/<slug>.ts` file text. */
export function renderClientFile(built: BuiltClient): string {
  return [
    `import type { TenantSite } from "@/lib/site/types";`,
    ``,
    `/** Generated by scripts/new-client.mjs. Review the DRAFT copy, then set \`indexable: true\` at go-live. */`,
    `export const ${built.exportName}: TenantSite = ${JSON.stringify(built.site, null, 2)};`,
    ``,
  ].join("\n");
}

/** The two lines to add to lib/site/get-site.ts (printed, never applied automatically). */
export function registryLines(built: BuiltClient): [string, string] {
  return [
    `import { ${built.exportName} } from "@/lib/clients/${built.site.slug}";`,
    `  [${built.exportName}.slug]: ${built.exportName},   // inside CLIENT_TENANTS`,
  ];
}
