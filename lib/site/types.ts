/**
 * Shapes for one tenant's public site.
 * Mirrors docs/04-data-model.md: hours, services and staff come from their own tables;
 * `content` is the `sites.content` JSONB (v1). Until Supabase is wired (week 1-2),
 * the demo tenant in lib/demo supplies these objects directly.
 */

/** 0 = Sunday ... 6 = Saturday, matching availability_rules.weekday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Minutes after local midnight, e.g. 9:30 am = 570 */
export type Minutes = number;

export interface OpeningWindow {
  weekday: Weekday;
  open: Minutes;
  close: Minutes;
}

export interface Service {
  id: string;
  name: string;
  durationMin: number;
  bufferMin: number;
  priceCents: number | null;
  /** Short line under the name; AI-written from the wizard in production */
  blurb?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string | null;
  serviceIds: string[];
  /** Personal hours; falls back to shop hours when omitted */
  hours?: OpeningWindow[];
}

export interface SiteContent {
  version: 1;
  hero: { headline: string; subheadline: string; ctaLabel: string };
  about: { body: string };
  reviews: { items: { name: string; text: string; rating: number }[] };
  faq: { items: { q: string; a: string }[] };
  contact: { address: string; phone: string; instagram?: string; mapQuery: string };
}

export interface TenantSite {
  slug: string;
  name: string;
  /** Short form used in the wordmark when the name is long */
  wordmark: string;
  kind: "barbershop" | "salon" | "dental" | "nail_studio" | "auto_detailing" | "real_estate" | "other";
  timezone: string;
  theme: "glass";
  isDemo: boolean;
  hours: OpeningWindow[];
  /** ISO local dates (YYYY-MM-DD) the shop is closed, e.g. statutory holidays */
  closedDates: string[];
  services: Service[];
  staff: StaffMember[];
  content: SiteContent;
}
