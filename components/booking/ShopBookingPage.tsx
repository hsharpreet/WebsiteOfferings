"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EmbedBooking } from "@/components/booking/EmbedBooking";
import type { BusyByDate } from "@/lib/booking/get-repo";
import { formatPrice } from "@/lib/site/format";
import type { TenantSite, Weekday } from "@/lib/site/types";
import { formatMinutes, formatMinutesFr, weekdayOf } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";

/**
 * The booking-only product page (P18): what a Bookfront booking client gets. Cover photo, shop card,
 * hours, services with Book buttons, team. Demo data comes from the tenant (`profile`); the booking
 * flow is the same EmbedBooking the embed uses. Brand colours: navy + gold. Gold is only ever a fill
 * or a line (never text on white); text is navy/slate on white, or navy on gold, so AA holds.
 */
export interface ShopProfile {
  cover: string;
  coverAlt: Record<"en" | "fr", string>;
  monogram: string;
  place: string;
  mapQuery: string;
  /** Service ids per group, in the order shown. */
  groups: { key: "cuts" | "beard" | "kids" | "combos"; serviceIds: string[] }[];
  /** What each barber is known for, per language. */
  specialty: Record<string, Record<"en" | "fr", string>>;
}

const NAVY = "#0b1f4b";
const GOLD = "#e0b13a";

const COPY = {
  en: {
    open: "Open now",
    closed: "Closed now",
    call: "Call",
    directions: "Directions",
    hours: "Hours",
    closedDay: "Closed",
    services: "Services",
    groups: { cuts: "Cuts", beard: "Beard", kids: "Kids", combos: "Combos" },
    min: "min",
    book: "Book",
    team: "Our barbers",
    bookWith: "Book with",
    yourTime: "Pick your time",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    powered: "Booking by Bookfront",
    demo: "Demo shop",
  },
  fr: {
    open: "Ouvert",
    closed: "Fermé",
    call: "Appeler",
    directions: "Itinéraire",
    hours: "Heures",
    closedDay: "Fermé",
    services: "Services",
    groups: { cuts: "Coupes", beard: "Barbe", kids: "Enfants", combos: "Combinés" },
    min: "min",
    book: "Réserver",
    team: "Nos barbiers",
    bookWith: "Réserver avec",
    yourTime: "Choisissez l’heure",
    days: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    powered: "Réservation par Bookfront",
    demo: "Boutique de démonstration",
  },
} as const;

const BTN =
  "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b1f4b]";

export function ShopBookingPage({ site, profile, busy }: { site: TenantSite; profile: ShopProfile; busy?: BusyByDate }) {
  const params = useSearchParams();
  const lang: "en" | "fr" = params.get("lang") === "fr" ? "fr" : "en";
  const t = COPY[lang];
  const fmt = lang === "fr" ? formatMinutesFr : formatMinutes;
  const now = useLocalNow(site.timezone);
  const today: Weekday | null = now ? weekdayOf(now.date) : null;
  const todayHours = today === null ? undefined : site.hours.find((h) => h.weekday === today);
  const isOpen = !!now && !!todayHours && now.minutes >= todayHours.open && now.minutes < todayHours.close;

  const bookRef = useRef<HTMLElement>(null);
  const [pick, setPick] = useState<{ serviceId: string; staffId?: string; n: number } | null>(null);
  function choose(serviceId: string, staffId?: string) {
    setPick((p) => ({ serviceId, staffId, n: (p?.n ?? 0) + 1 }));
    // After the panel mounts, bring it into view.
    window.setTimeout(() => bookRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const phone = site.content.contact.phone ?? "";
  const tel = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.mapQuery)}`;
  const serviceName = (id: string) => site.services.find((s) => s.id === id)?.name ?? id;
  const weekOrder: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div style={{ ["--bf-accent" as string]: site.bookingAccent ?? NAVY }} className="min-h-screen bg-slate-100 pb-6 text-slate-900">
      <div className="mx-auto w-full max-w-[720px] bg-slate-100">
        {/* Cover */}
        <div className="relative h-44 w-full overflow-hidden sm:h-60 sm:rounded-b-3xl">
          <Image src={profile.cover} alt={profile.coverAlt[lang]} fill priority sizes="(min-width: 720px) 720px, 100vw" className="object-cover object-[50%_30%]" />
          <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${NAVY}55 0%, ${NAVY}cc 100%)` }} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: GOLD }} />
        </div>

        {/* Shop card, overlapping the cover */}
        <section aria-label={site.name} className="relative z-10 mx-3 -mt-12 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-slate-200 sm:mx-6">
          <div className="flex items-center gap-3">
            <div
              aria-hidden
              className="grid size-16 shrink-0 place-items-center rounded-full text-xl font-extrabold tracking-wide"
              style={{ background: NAVY, color: GOLD, boxShadow: `0 0 0 3px #fff, 0 0 0 5px ${GOLD}` }}
            >
              {profile.monogram}
            </div>
            <div className="min-w-0">
              <h1 className="m-0 text-xl font-bold leading-tight" style={{ color: NAVY }}>
                {site.name}
              </h1>
              <p className="m-0 mt-0.5 text-sm text-slate-700">
                {profile.place} ·{" "}
                <a href={tel} className="font-semibold underline">
                  {phone}
                </a>
              </p>
              {now && (
                <p
                  className={`m-0 mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isOpen ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-800"
                  }`}
                >
                  {isOpen ? `${t.open} · ${fmt(todayHours!.open)}–${fmt(todayHours!.close)}` : t.closed}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={tel} className={BTN} style={{ background: NAVY, color: "#fff" }}>
              {t.call}
            </a>
            <a href={maps} target="_blank" rel="noopener noreferrer" className={`${BTN} border-2 bg-white`} style={{ borderColor: NAVY, color: NAVY }}>
              {t.directions}
            </a>
          </div>
        </section>

        {/* Hours */}
        <section aria-labelledby="sp-hours" className="mx-3 mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:mx-6">
          <h2 id="sp-hours" className="m-0 mb-2 text-base font-bold" style={{ color: NAVY }}>
            {t.hours}
          </h2>
          <table className="w-full border-collapse text-sm">
            <tbody>
              {weekOrder.map((d) => {
                const h = site.hours.find((x) => x.weekday === d);
                const isToday = d === today;
                return (
                  <tr key={d} aria-current={isToday ? "date" : undefined} className={isToday ? "font-bold" : ""} style={isToday ? { background: "#fbf1d2" } : undefined}>
                    <th scope="row" className="rounded-l-md px-2 py-1.5 text-left font-[inherit]">
                      {t.days[d]}
                    </th>
                    <td className="rounded-r-md px-2 py-1.5 text-right tabular-nums">
                      {h ? `${fmt(h.open)} – ${fmt(h.close)}` : t.closedDay}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Services */}
        <section aria-labelledby="sp-services" className="mx-3 mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:mx-6">
          <h2 id="sp-services" className="m-0 mb-1 text-base font-bold" style={{ color: NAVY }}>
            {t.services}
          </h2>
          {profile.groups.map((g) => (
            <div key={g.key} className="mt-3">
              <h3 className="m-0 mb-1 border-l-4 pl-2 text-sm font-bold uppercase tracking-wide text-slate-800" style={{ borderColor: GOLD }}>
                {t.groups[g.key]}
              </h3>
              <ul className="m-0 list-none p-0">
                {g.serviceIds.map((id) => {
                  const s = site.services.find((x) => x.id === id);
                  if (!s) return null;
                  return (
                    <li key={id} className="flex items-center justify-between gap-3 border-b border-slate-200 py-2.5 last:border-b-0">
                      <div className="min-w-0">
                        <p className="m-0 font-semibold">{s.name}</p>
                        <p className="m-0 text-sm text-slate-700">
                          {s.durationMin} {t.min} · <span className="font-semibold tabular-nums">{formatPrice(s.priceCents)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => choose(id)}
                        aria-label={`${t.book} ${s.name}`}
                        className={`${BTN} shrink-0`}
                        style={{ background: GOLD, color: NAVY }}
                      >
                        {t.book}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        {/* Team */}
        <section aria-labelledby="sp-team" className="mx-3 mt-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:mx-6">
          <h2 id="sp-team" className="m-0 mb-2 text-base font-bold" style={{ color: NAVY }}>
            {t.team}
          </h2>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
            {site.staff.map((m) => {
              const first = m.serviceIds.find((id) => site.services.some((s) => s.id === id));
              return (
                <li key={m.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 sm:flex-col sm:text-center">
                  <div aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold" style={{ background: NAVY, color: GOLD }}>
                    {m.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 font-bold">{m.name}</p>
                    <p className="m-0 text-sm text-slate-700">{profile.specialty[m.id]?.[lang] ?? m.role}</p>
                    <button
                      type="button"
                      onClick={() => first && choose(first, m.id)}
                      className={`${BTN} mt-2 w-full border-2 bg-white`}
                      style={{ borderColor: NAVY, color: NAVY }}
                    >
                      {t.bookWith} {m.name}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Booking panel: opens when a Book button is pressed */}
        {pick && (
          <section ref={bookRef} aria-labelledby="sp-book" className="mx-3 mt-4 scroll-mt-4 rounded-2xl bg-white p-4 ring-2 sm:mx-6" style={{ ["--tw-ring-color" as string]: GOLD }}>
            <h2 id="sp-book" className="m-0 mb-3 text-base font-bold" style={{ color: NAVY }}>
              {t.yourTime} · {serviceName(pick.serviceId)}
            </h2>
            <EmbedBooking key={pick.n} site={site} busy={busy} preset={{ serviceId: pick.serviceId, staffId: pick.staffId }} bare />
          </section>
        )}

        <footer className="mx-3 mt-5 text-center text-xs text-slate-700 sm:mx-6">
          <p className="m-0">
            {t.demo} · {t.powered}
          </p>
        </footer>
      </div>
    </div>
  );
}
