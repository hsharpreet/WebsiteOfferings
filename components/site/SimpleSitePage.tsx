"use client";

import type { CSSProperties, ReactNode } from "react";
import { BookButton, BookingProvider } from "@/components/booking/BookingContext";
import { DemoPortalTop } from "@/components/site/DemoPortalTop";
import { openStatus } from "@/lib/site/open-status";
import type { SimpleLook, TenantSite, Weekday } from "@/lib/site/types";
import { formatMinutes } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";

/**
 * The simple template: the look of the plain "Website" plan. Clean type, soft colour blocks,
 * hover states only, no scroll scenes. With `simple.booking` the same page carries online
 * booking (the "Website with booking" plan in its simple look).
 */
export function SimpleSitePage({ site }: { site: TenantSite & { simple: SimpleLook } }) {
  const look = site.simple;
  const style = { "--ss-accent": look.accent, "--ss-tint": look.tint, "--ss-ink": look.ink } as CSSProperties;
  const page = (
    <div className="ss" style={style}>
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
          <span>Website by <a href="https://bookfront.ca" target="_blank" rel="noopener">Bookfront</a></span>
        </div>
      </footer>
      <MobileBar site={site} />
    </div>
  );
  return look.booking ? <BookingProvider site={site}>{page}</BookingProvider> : page;
}

type Props = { site: TenantSite & { simple: SimpleLook } };

const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, "").slice(-10)}`;
const dirHref = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

/** The main call to action: book online, or call when the shop does not take bookings. */
function MainAction({ site, className = "ss-btn", children }: Props & { className?: string; children?: ReactNode }) {
  if (site.simple.booking) return <BookButton className={className}>{children ?? site.content.hero.ctaLabel}</BookButton>;
  return (
    <a className={className} href={telHref(site.content.contact.phone)}>
      {children ?? site.content.hero.ctaLabel}
    </a>
  );
}

function Header({ site }: Props) {
  return (
    <header className="ss-header">
      <div className="ss-wrap ss-header-row">
        <a href="#top" className="ss-brand">
          <span className="ss-brand-mark" aria-hidden>{site.wordmark.charAt(0)}</span>
          {site.wordmark}
        </a>
        <nav className="ss-nav" aria-label="Sections">
          <a href="#services">{site.simple.booking ? "Treatments" : "Shop"}</a>
          <a href="#about">About</a>
          <a href="#visit">Visit</a>
        </nav>
        <MainAction site={site} className="ss-btn ss-btn-sm">{site.simple.booking ? "Book" : "Call"}</MainAction>
      </div>
    </header>
  );
}

function OpenLine({ site }: Props) {
  const now = useLocalNow(site.timezone);
  const status = now ? openStatus(site, now) : null;
  return (
    <p className="ss-open" aria-live="polite">
      <span className={`ss-dot${status?.open ? " is-open" : ""}`} aria-hidden />
      {status?.label ?? "Checking today's hours"}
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
              Get directions
            </a>
          </div>
          <OpenLine site={site} />
        </div>
        <div className="ss-hero-card has-art" aria-hidden style={{ backgroundImage: `url(${HERO_ART[site.simple.glyph]})` }}>
          <div className="ss-float ss-float-a">
            <strong>★ 4.9</strong>
            <span>{best * 41} Google reviews</span>
          </div>
          <div className="ss-float ss-float-b">
            <strong>{site.simple.booking ? "Book online" : "Walk-ins welcome"}</strong>
            <span>{site.simple.booking ? "Any time, in a minute" : site.content.contact.address.split(",")[0]}</span>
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

function price(cents: number | null, from?: boolean) {
  if (cents === null) return "";
  const n = cents / 100;
  const text = Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
  return from ? `from ${text}` : text;
}

function ServicesGrid({ site }: Props) {
  const look = site.simple;
  return (
    <section id="services" className="ss-section">
      <div className="ss-wrap">
        <p className="ss-eyebrow">{look.booking ? "Book any of these online" : "In store every day"}</p>
        <h2 className="ss-h2">{look.servicesTitle}</h2>
        <div className="ss-cards">
          {site.services.map((s, i) => (
            <article key={s.id} className="ss-card">
              <span className="ss-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.name}</h3>
              <p>{s.blurb}</p>
              <div className="ss-card-foot">
                <span className="ss-price">{price(s.priceCents, look.pricesFrom)}</span>
                {look.booking && (
                  <BookButton className="ss-link" preset={{ serviceId: s.id }}>Book →</BookButton>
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
  return (
    <section className="ss-section ss-tinted">
      <div className="ss-wrap">
        <p className="ss-eyebrow">Who you will see</p>
        <h2 className="ss-h2">Our team</h2>
        <div className="ss-team">
          {site.staff.map((p) => (
            <div key={p.id} className="ss-person">
              <span className="ss-avatar" aria-hidden>{p.name.charAt(0)}</span>
              <div>
                <strong>{p.name}</strong>
                <span className="ss-muted">{p.role}</span>
                {p.bio && <p>{p.bio}</p>}
                {site.simple.booking && (
                  <BookButton className="ss-link" preset={{ staffId: p.id }}>Book with {p.name} →</BookButton>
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
  return (
    <section id="about" className="ss-section">
      <div className="ss-wrap ss-split">
        <div>
          <p className="ss-eyebrow">About us</p>
          <h2 className="ss-h2">{site.name}</h2>
          <p className="ss-body">{site.content.about.body}</p>
        </div>
        <div className="ss-reviews">
          {site.content.reviews.items.map((r) => (
            <figure key={r.name} className="ss-review">
              <div className="ss-stars" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</div>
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
const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function VisitBlock({ site }: Props) {
  const { contact } = site.content;
  const today = useLocalNow(site.timezone)?.weekday ?? null;
  return (
    <section id="visit" className="ss-section ss-tinted">
      <div className="ss-wrap ss-split">
        <div>
          <p className="ss-eyebrow">Visit</p>
          <h2 className="ss-h2">Hours and location</h2>
          <table className="ss-hours">
            <caption className="sr-only">Opening hours</caption>
            <tbody>
              {ORDER.map((d) => {
                const w = site.hours.filter((x) => x.weekday === d);
                return (
                  <tr key={d} className={d === today ? "is-today" : undefined}>
                    <th scope="row">{DAY[d]}</th>
                    <td>{w.length ? w.map((x) => `${formatMinutes(x.open)} to ${formatMinutes(x.close)}`).join(", ") : "Closed"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="ss-contact">
          <div className="ss-contact-row"><span>Address</span><strong>{contact.address}</strong></div>
          <div className="ss-contact-row"><span>Phone</span><a href={telHref(contact.phone)}>{contact.phone}</a></div>
          {site.simple.email && (
            <div className="ss-contact-row"><span>Email</span><a href={`mailto:${site.simple.email}`}>{site.simple.email}</a></div>
          )}
          {contact.instagram && (
            <div className="ss-contact-row"><span>Instagram</span><strong>@{contact.instagram}</strong></div>
          )}
          <div className="ss-actions">
            <a className="ss-btn" href={dirHref(contact.mapQuery)} target="_blank" rel="noopener noreferrer">Get directions</a>
            {site.simple.booking ? (
              <BookButton className="ss-btn ss-btn-ghost">Book online</BookButton>
            ) : (
              <a className="ss-btn ss-btn-ghost" href={telHref(contact.phone)}>Call {contact.phone}</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqBlock({ site }: Props) {
  return (
    <section className="ss-section">
      <div className="ss-wrap ss-faq-wrap">
        <p className="ss-eyebrow">Questions</p>
        <h2 className="ss-h2">Good to know</h2>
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
  return (
    <div className="ss-mobilebar">
      <a className="ss-btn ss-btn-ghost" href={telHref(site.content.contact.phone)}>Call</a>
      {site.simple.booking ? (
        <BookButton className="ss-btn">Book online</BookButton>
      ) : (
        <a className="ss-btn" href={dirHref(site.content.contact.mapQuery)} target="_blank" rel="noopener noreferrer">Directions</a>
      )}
    </div>
  );
}
