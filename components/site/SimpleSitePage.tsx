"use client";

import type { CSSProperties, ReactNode } from "react";
import { BookButton, BookingProvider, type BookingPreset } from "@/components/booking/BookingContext";
import { DemoPortalTop } from "@/components/site/DemoPortalTop";
import { safeBookingUrl } from "@/lib/site/booking-action";
import { readableAccent, textOn } from "@/lib/site/contrast";
import { openStatus } from "@/lib/site/open-status";
import type { SimpleLook, TenantSite, Weekday } from "@/lib/site/types";
import { formatMinutes, formatMinutesFr } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";

/**
 * The simple template: the look of the plain "Website" plan. Clean type, soft colour blocks,
 * hover states only, no scroll scenes. With `simple.booking` the same page carries online
 * booking (the "Website with booking" plan in its simple look).
 */
export function SimpleSitePage({ site }: { site: TenantSite & { simple: SimpleLook } }) {
  const look = site.simple;
  const w = wordsFor(look);
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
  const readable =
    hex.test(look.accent) && hex.test(look.tint)
      ? { "--ss-on-accent": textOn(look.accent), "--ss-accent-text": readableAccent(look.accent, ["#ffffff", look.tint]) }
      : ({} as Record<string, string>);
  const style = { "--ss-accent": look.accent, "--ss-tint": look.tint, "--ss-ink": look.ink, ...readable } as Record<string, string> as CSSProperties;
  const page = (
    <div className="ss tenant-site-root" style={style}>
      {site.isDemo && <DemoPortalTop partial={false} />}
      <Header site={site} />
      <main id="top">
        <Hero site={site} />
        <Highlights look={look} />
        <ServicesGrid site={site} />
        {site.staff.length > 0 && <TeamRow site={site} />}
        <AboutReviews site={site} />
        <VisitBlock site={site} />
        <FaqBlock site={site} />
      </main>
      <footer className="ss-footer">
        <div className="ss-wrap ss-footer-row">
          <span>© {site.name}</span>
          <span>{w.by} <a href="https://bookfront.ca" target="_blank" rel="noopener">Bookfront</a></span>
        </div>
      </footer>
      <MobileBar site={site} />
    </div>
  );
  const needsDemoSheet = !safeBookingUrl(site.bookingUrl) && look.booking && site.isDemo;
  return needsDemoSheet ? <BookingProvider site={site}>{page}</BookingProvider> : page;
}

type Props = { site: TenantSite & { simple: SimpleLook } };

/** The template's own words, per site language (the business's text comes from the site data). */
const WORDS = {
  en: {
    by: "Website by", treatments: "Treatments", shop: "Shop", about: "About", visit: "Visit", book: "Book", call: "Call",
    checking: "Checking today's hours", bookOnline: "Book online", walkIns: "Walk-ins welcome", anyTime: "Any time, in a minute",
    reviews: (n: number) => `${n} Google reviews`, directions: "Get directions", bookThese: "Book any of these online",
    inStore: "In store every day", bookArrow: "Book →", whoYouSee: "Who you will see", team: "Our team",
    bookWith: (name: string) => `Book with ${name} →`, aboutUs: "About us", outOf: (n: number) => `${n} out of 5`,
    hoursTitle: "Hours and location", openingHours: "Opening hours", to: "to", closed: "Closed",
    address: "Address", phone: "Phone", email: "Email", callNum: (p: string) => `Call ${p}`,
    questions: "Questions", goodToKnow: "Good to know", directionsShort: "Directions",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    price: (n: number, from?: boolean) => { const t = Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`; return from ? `from ${t}` : t; },
    other: "Français",
  },
  fr: {
    by: "Site web par", treatments: "Soins", shop: "Boutique", about: "À propos", visit: "Nous visiter", book: "Réserver", call: "Appeler",
    checking: "Vérification des heures du jour", bookOnline: "Réserver en ligne", walkIns: "Sans rendez-vous", anyTime: "En tout temps, en une minute",
    reviews: (n: number) => `${n} avis Google`, directions: "Itinéraire", bookThese: "Réservez en ligne",
    inStore: "En magasin tous les jours", bookArrow: "Réserver →", whoYouSee: "Qui vous verrez", team: "Notre équipe",
    bookWith: (name: string) => `Réserver avec ${name} →`, aboutUs: "À propos de nous", outOf: (n: number) => `${n} sur 5`,
    hoursTitle: "Heures et adresse", openingHours: "Heures d'ouverture", to: "à", closed: "Fermé",
    address: "Adresse", phone: "Téléphone", email: "Courriel", callNum: (p: string) => `Appeler le ${p}`,
    questions: "Questions", goodToKnow: "Bon à savoir", directionsShort: "Itinéraire",
    days: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    price: (n: number, from?: boolean) => { const t = `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} $`; return from ? `à partir de ${t}` : t; },
    other: "English",
  },
};
const wordsFor = (look: SimpleLook) => WORDS[look.lang ?? "en"];


const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, "").slice(-10)}`;
const dirHref = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

/** Booking CTA inside the simple template: external Cal.com link when set, else demo sheet when `isDemo`. */
function SimpleBookCta({
  site,
  className = "ss-btn",
  preset,
  children,
}: Props & { className?: string; preset?: BookingPreset; children: ReactNode }) {
  const bookingUrl = safeBookingUrl(site.bookingUrl);
  if (bookingUrl) {
    return (
      <a className={className} href={bookingUrl} target="_blank" rel="noopener">
        {children}
      </a>
    );
  }
  return (
    <BookButton className={className} preset={preset}>
      {children}
    </BookButton>
  );
}

/** True when the simple site should show booking buttons (either external bookingUrl or demo sheet). */
function hasSimpleBooking(site: TenantSite & { simple: SimpleLook }): boolean {
  return Boolean(safeBookingUrl(site.bookingUrl)) || (site.simple.booking && site.isDemo);
}

/** The main call to action: book online (Cal.com or demo sheet), or call when absent. */
function MainAction({ site, className = "ss-btn", children }: Props & { className?: string; children?: ReactNode }) {
  if (hasSimpleBooking(site)) {
    return (
      <SimpleBookCta site={site} className={className}>
        {children ?? site.content.hero.ctaLabel}
      </SimpleBookCta>
    );
  }
  return (
    <a className={className} href={telHref(site.content.contact.phone)}>
      {children ?? site.content.hero.ctaLabel}
    </a>
  );
}

function Header({ site }: Props) {
  const w = wordsFor(site.simple);
  const canBook = hasSimpleBooking(site);
  return (
    <header className="ss-header">
      <div className="ss-wrap ss-header-row">
        <a href="#top" className="ss-brand">
          <span className="ss-brand-mark" aria-hidden>{site.wordmark.charAt(0)}</span>
          {site.wordmark}
        </a>
        <nav className="ss-nav" aria-label="Sections">
          <a href="#services">{canBook ? w.treatments : w.shop}</a>
          <a href="#about">{w.about}</a>
          <a href="#visit">{w.visit}</a>
          {site.simple.altLangHref && <a href={site.simple.altLangHref} lang={site.simple.lang === "fr" ? "en" : "fr"}>{w.other}</a>}
        </nav>
        <MainAction site={site} className="ss-btn ss-btn-sm">{canBook ? w.book : w.call}</MainAction>
      </div>
    </header>
  );
}

function OpenLine({ site }: Props) {
  const now = useLocalNow(site.timezone);
  const w = wordsFor(site.simple);
  const status = now ? openStatus(site, now, site.simple.lang ?? "en") : null;
  return (
    <p className="ss-open" aria-live="polite">
      <span className={`ss-dot${status?.open ? " is-open" : ""}`} aria-hidden />
      {status?.label ?? w.checking}
    </p>
  );
}

/** The illustration behind each demo hero; the same picture is its thumbnail on /demos. */
const HERO_ART: Record<SimpleLook["glyph"], string> = {
  paw: "/portal/paws-pantry.svg",
  leaf: "/portal/stillwater.svg",
};

function Hero({ site }: Props) {
  const { hero } = site.content;
  const best = site.content.reviews.items.length;
  const w = wordsFor(site.simple);
  return (
    <section className="ss-hero">
      <div className="ss-wrap ss-hero-grid">
        <div>
          <p className="ss-eyebrow">{site.simple.eyebrow}</p>
          <h1 className="ss-h1">{hero.headline}</h1>
          <p className="ss-lead">{hero.subheadline}</p>
          <div className="ss-actions">
            <MainAction site={site} />
            <a className="ss-btn ss-btn-ghost" href={dirHref(site.content.contact.mapQuery)} target="_blank" rel="noopener noreferrer">
              {w.directions}
            </a>
          </div>
          <OpenLine site={site} />
        </div>
        <div className="ss-hero-card has-art" aria-hidden style={{ backgroundImage: `url(${HERO_ART[site.simple.glyph]})` }}>
          <div className="ss-float ss-float-a">
            <strong>★ 4.9</strong>
            <span>{w.reviews(best * 41)}</span>
          </div>
          <div className="ss-float ss-float-b">
            <strong>{site.simple.booking ? w.bookOnline : w.walkIns}</strong>
            <span>{site.simple.booking ? w.anyTime : site.content.contact.address.split(",")[0]}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Highlights({ look }: { look: SimpleLook }) {
  return (
    <section className="ss-wrap ss-highlights">
      {look.highlights.map((item) => (
        <div key={item.title} className="ss-highlight">
          <span className="ss-check" aria-hidden>✓</span>
          <div>
            <strong>{item.title}</strong>
            <p>{item.body}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function price(look: SimpleLook, cents: number | null) {
  if (cents === null) return "";
  return wordsFor(look).price(cents / 100, look.pricesFrom);
}

function ServicesGrid({ site }: Props) {
  const look = site.simple;
  const w = wordsFor(look);
  return (
    <section id="services" className="ss-section">
      <div className="ss-wrap">
        <p className="ss-eyebrow">{look.booking ? w.bookThese : w.inStore}</p>
        <h2 className="ss-h2">{look.servicesTitle}</h2>
        <div className="ss-cards">
          {site.services.map((s, i) => (
            <article key={s.id} className="ss-card">
              <span className="ss-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.name}</h3>
              <p>{s.blurb}</p>
              <div className="ss-card-foot">
                <span className="ss-price">{price(look, s.priceCents)}</span>
                {hasSimpleBooking(site) && (
                  <SimpleBookCta site={site} className="ss-link" preset={{ serviceId: s.id }}>{w.bookArrow}</SimpleBookCta>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamRow({ site }: Props) {
  const w = wordsFor(site.simple);
  return (
    <section className="ss-section ss-tinted">
      <div className="ss-wrap">
        <p className="ss-eyebrow">{w.whoYouSee}</p>
        <h2 className="ss-h2">{w.team}</h2>
        <div className="ss-team">
          {site.staff.map((p) => (
            <div key={p.id} className="ss-person">
              <span className="ss-avatar" aria-hidden>{p.name.charAt(0)}</span>
              <div>
                <strong>{p.name}</strong>
                <span className="ss-muted">{p.role}</span>
                {p.bio && <p>{p.bio}</p>}
                {hasSimpleBooking(site) && (
                  <SimpleBookCta site={site} className="ss-link" preset={{ staffId: p.id }}>{w.bookWith(p.name)}</SimpleBookCta>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutReviews({ site }: Props) {
  const w = wordsFor(site.simple);
  return (
    <section id="about" className="ss-section">
      <div className="ss-wrap ss-split">
        <div>
          <p className="ss-eyebrow">{w.aboutUs}</p>
          <h2 className="ss-h2">{site.name}</h2>
          <p className="ss-body">{site.content.about.body}</p>
        </div>
        <div className="ss-reviews">
          {site.content.reviews.items.map((r) => (
            <figure key={r.name} className="ss-review">
              <div className="ss-stars" aria-label={w.outOf(r.rating)}>{"★".repeat(r.rating)}</div>
              <blockquote>{r.text}</blockquote>
              <figcaption>{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

function VisitBlock({ site }: Props) {
  const { contact } = site.content;
  const today = useLocalNow(site.timezone)?.weekday ?? null;
  const w = wordsFor(site.simple);
  const clock = site.simple.lang === "fr" ? formatMinutesFr : formatMinutes;
  return (
    <section id="visit" className="ss-section ss-tinted">
      <div className="ss-wrap ss-split">
        <div>
          <p className="ss-eyebrow">{w.visit}</p>
          <h2 className="ss-h2">{w.hoursTitle}</h2>
          <table className="ss-hours">
            <caption className="sr-only">{w.openingHours}</caption>
            <tbody>
              {ORDER.map((d) => {
                const win = site.hours.filter((x) => x.weekday === d);
                return (
                  <tr key={d} className={d === today ? "is-today" : undefined}>
                    <th scope="row">{w.days[d]}</th>
                    <td>{win.length ? win.map((x) => `${clock(x.open)} ${w.to} ${clock(x.close)}`).join(", ") : w.closed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="ss-contact">
          <div className="ss-contact-row"><span>{w.address}</span><strong>{contact.address}</strong></div>
          <div className="ss-contact-row"><span>{w.phone}</span><a href={telHref(contact.phone)}>{contact.phone}</a></div>
          {site.simple.email && (
            <div className="ss-contact-row"><span>{w.email}</span><a href={`mailto:${site.simple.email}`}>{site.simple.email}</a></div>
          )}
          {contact.instagram && (
            <div className="ss-contact-row"><span>Instagram</span><strong>@{contact.instagram}</strong></div>
          )}
          <div className="ss-actions">
            <a className="ss-btn" href={dirHref(contact.mapQuery)} target="_blank" rel="noopener noreferrer">{w.directions}</a>
            {hasSimpleBooking(site) ? (
              <SimpleBookCta site={site} className="ss-btn ss-btn-ghost">{w.bookOnline}</SimpleBookCta>
            ) : (
              <a className="ss-btn ss-btn-ghost" href={telHref(contact.phone)}>{w.callNum(contact.phone)}</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqBlock({ site }: Props) {
  const w = wordsFor(site.simple);
  return (
    <section className="ss-section">
      <div className="ss-wrap ss-faq-wrap">
        <p className="ss-eyebrow">{w.questions}</p>
        <h2 className="ss-h2">{w.goodToKnow}</h2>
        {site.content.faq.items.map((f) => (
          <details key={f.q} className="ss-faq">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function MobileBar({ site }: Props) {
  const w = wordsFor(site.simple);
  return (
    <div className="ss-mobilebar">
      <a className="ss-btn ss-btn-ghost" href={telHref(site.content.contact.phone)}>{w.call}</a>
      {hasSimpleBooking(site) ? (
        <SimpleBookCta site={site} className="ss-btn">{w.bookOnline}</SimpleBookCta>
      ) : (
        <a className="ss-btn" href={dirHref(site.content.contact.mapQuery)} target="_blank" rel="noopener">{w.directionsShort}</a>
      )}
    </div>
  );
}
