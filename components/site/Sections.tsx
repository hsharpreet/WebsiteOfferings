"use client";

import { BookButton } from "@/components/booking/BookingContext";
import { useSiteChrome } from "@/lib/i18n/context";
import { FrostIn, StaggerRow, ZoomIn } from "@/components/site/motion";
import { HoursTable } from "@/components/site/HoursTable";
import { MapPane } from "@/components/site/MapPane";
import { formatPrice } from "@/lib/site/format";
import type { TenantSite } from "@/lib/site/types";

/** Shared outer spacing for every section after the hero. */
function Section({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="relative mx-auto w-full max-w-5xl scroll-mt-24 px-4 py-14 sm:px-6 md:py-24">
      {children}
    </section>
  );
}

export function About({ site }: { site: TenantSite }) {
  return (
    <Section>
      <ZoomIn className="mx-auto max-w-3xl text-center">
        <p className="m-0 font-[family-name:var(--font-display)] text-[clamp(1.1rem,0.85rem+1.5vw,1.9rem)] font-medium leading-[1.4] sm:leading-snug text-ice/95">
          {site.content.about.body}
        </p>
      </ZoomIn>
    </Section>
  );
}

/** Card grid layout: dental and nail studio */
function ServiceCards({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  return (
    <ul className="m-0 list-none p-0 grid grid-cols-1 gap-4 sm:grid-cols-2">
      {site.services.map((s) => (
        <FrostIn as="li" key={s.id}>
          <BookButton
            className="service-card"
            preset={{ serviceId: s.id }}
            aria-label={`Book ${s.name}, ${formatPrice(s.priceCents)}`}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <span className="font-[family-name:var(--font-display)] text-[1.05rem] font-semibold leading-snug">
                {s.name}
              </span>
              <span className="shrink-0 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums text-pole-red">
                {formatPrice(s.priceCents)}
              </span>
            </div>
            {s.blurb && <p className="m-0 text-sm leading-relaxed text-chrome">{s.blurb}</p>}
            <p className="m-0 mt-3 text-xs text-chrome/60">{s.durationMin} {chrome.min} · {chrome.tap}</p>
          </BookButton>
        </FrostIn>
      ))}
    </ul>
  );
}

/** Horizontal bar layout: auto detailing */
function ServiceBars({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  return (
    <ul className="m-0 list-none p-0 flex flex-col gap-2">
      {site.services.map((s, i) => (
        <li key={s.id}>
          <StaggerRow index={i}>
            <BookButton
              className="service-bar"
              preset={{ serviceId: s.id }}
              aria-label={`Book ${s.name}, ${formatPrice(s.priceCents)}`}
            >
              <span className="service-bar-num">0{i + 1}</span>
              <div className="min-w-0 flex-1 text-left">
                <p className="m-0 font-[family-name:var(--font-display)] text-lg font-semibold">{s.name}</p>
                {s.blurb && (
                  <p className="m-0 mt-0.5 truncate text-sm text-chrome">{s.blurb}</p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p className="m-0 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums">
                  {formatPrice(s.priceCents)}
                </p>
                <p className="m-0 text-xs text-chrome">{s.durationMin} {chrome.min}</p>
              </div>
            </BookButton>
          </StaggerRow>
        </li>
      ))}
    </ul>
  );
}

/** Classic menu board: barbershop */
function ServiceMenu({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  return (
    <FrostIn className="pane p-2 sm:p-3">
      <ul className="m-0 list-none p-0">
        {site.services.map((s, i) => (
          <li key={s.id}>
            <StaggerRow index={i}>
              <BookButton className="menu-row" preset={{ serviceId: s.id }} aria-label={`Book ${s.name}, ${formatPrice(s.priceCents)}`}>
                <span className="leader">
                  <span className="font-[family-name:var(--font-display)] text-[1.05rem] font-semibold sm:text-lg">{s.name}</span>
                </span>
                <span className="font-[family-name:var(--font-display)] text-lg font-semibold tabular-nums">
                  {formatPrice(s.priceCents)}
                </span>
                <span className="text-sm text-chrome">{s.blurb}</span>
                <span className="text-right text-sm text-chrome tabular-nums">{s.durationMin} {chrome.min}</span>
              </BookButton>
            </StaggerRow>
          </li>
        ))}
      </ul>
    </FrostIn>
  );
}

/** Dispatcher: picks the right service list variant based on business kind. */
export function Services({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  return (
    <Section id="services">
      <div className="mb-8 md:mb-10">
        <h2 className="section-title">{chrome.servicesTitle}</h2>
        <p className="section-lead">{chrome.servicesLead}</p>
      </div>
      {(site.kind === "dental" || site.kind === "nail_studio" || site.kind === "real_estate") && <ServiceCards site={site} />}
      {site.kind === "auto_detailing" && <ServiceBars site={site} />}
      {site.kind !== "dental" && site.kind !== "nail_studio" && site.kind !== "auto_detailing" && site.kind !== "real_estate" && (
        <ServiceMenu site={site} />
      )}
    </Section>
  );
}

export function Team({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  if (site.staff.length === 0) return null;
  const heading = chrome.teamTitle[site.kind] ?? chrome.teamTitle.other;
  const lead = chrome.teamLead;
  return (
    <Section id="team">
      <div className="mb-8 md:mb-10">
        <h2 className="section-title">{heading}</h2>
        <p className="section-lead">{lead}</p>
      </div>
      <ul className="snap-row list-none">
        {site.staff.map((m) => (
          <FrostIn as="li" key={m.id} className="pane flex flex-col p-6">
            <div className="flex items-center gap-4">
              <span
                aria-hidden
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-white/20 bg-gradient-to-br from-white/20 to-white/5 font-[family-name:var(--font-display)] text-2xl font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              >
                {m.name[0]}
              </span>
              <div>
                <h3 className="m-0 font-[family-name:var(--font-display)] text-xl font-semibold">{m.name}</h3>
                <p className="m-0 text-sm text-chrome">{m.role}</p>
              </div>
            </div>
            {m.bio && <p className="m-0 mt-4 flex-1 text-[0.95rem] text-ice/85">{m.bio}</p>}
            <BookButton className="btn btn-glass mt-5 w-full" preset={{ staffId: m.id }}>
              {chrome.bookWith} {m.name}
            </BookButton>
          </FrostIn>
        ))}
      </ul>
    </Section>
  );
}

export function Reviews({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const items = site.content.reviews.items;
  if (items.length === 0) return null;
  return (
    <Section>
      <h2 className="section-title mb-8 md:mb-10">{chrome.reviews}</h2>
      <ul className="snap-row list-none">
        {items.map((r, i) => (
          <FrostIn as="li" key={i} className="pane p-6">
            <figure className="m-0 flex h-full flex-col">
              <p className="m-0 text-pole-red" aria-label={`${r.rating} out of 5 stars`}>
                {"★".repeat(r.rating)}
              </p>
              <blockquote className="m-0 mt-3 flex-1 text-[1.02rem] leading-relaxed">{r.text}</blockquote>
              <figcaption className="mt-4 text-sm text-chrome">{r.name}</figcaption>
            </figure>
          </FrostIn>
        ))}
      </ul>
    </Section>
  );
}

export function Visit({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const { contact } = site.content;
  return (
    <Section id="visit">
      <h2 className="section-title mb-8 md:mb-10">{chrome.visit}</h2>
      <div className="grid gap-4 md:grid-cols-[1fr_1.15fr]">
        <FrostIn className="pane p-6 sm:p-7">
          <HoursTable site={site} />
          <div className="mt-6 grid gap-1 border-t border-white/10 pt-5 text-[0.95rem]">
            <p className="m-0">{contact.address}</p>
            <a className="text-ice underline decoration-white/30 underline-offset-4 hover:decoration-pole-red" href={`tel:${contact.phone.replace(/\D/g, "")}`}>
              {contact.phone}
            </a>
            {contact.instagram && (
              <a
                className="text-ice underline decoration-white/30 underline-offset-4 hover:decoration-pole-red"
                href={`https://instagram.com/${contact.instagram}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                @{contact.instagram} {chrome.onInstagram}
              </a>
            )}
          </div>
        </FrostIn>
        <FrostIn className="pane overflow-hidden p-2">
          <MapPane query={contact.mapQuery} label={site.name} />
        </FrostIn>
      </div>
    </Section>
  );
}

export function Faq({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const items = site.content.faq.items;
  if (items.length === 0) return null;
  return (
    <Section>
      <h2 className="section-title mb-8 md:mb-10">{chrome.faq}</h2>
      <FrostIn className="pane divide-y divide-white/10 px-5 sm:px-7">
        {items.map((f) => (
          <details key={f.q} className="faq group py-1">
            <summary className="flex min-h-14 items-center justify-between gap-4 py-3 font-semibold">
              {f.q}
              <span aria-hidden className="chev grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-lg leading-none">
                +
              </span>
            </summary>
            <p className="m-0 pb-4 text-chrome">{f.a}</p>
          </details>
        ))}
      </FrostIn>
    </Section>
  );
}

export function ContactBand({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  if (site.kind !== "real_estate") return null;
  return (
    <Section id="contact">
      <div className="pane mx-auto max-w-xl p-8 text-center">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.18em] text-pole-red">Sample desk</p>
        <h2 className="section-title mt-2">{chrome.contactUs}</h2>
        <p className="section-lead mx-auto mt-3">
          Try the booking sheet, or use {site.content.contact.phone}. That number is fictional. These homes are not for sale.
        </p>
        <BookButton className="btn btn-primary mt-6">{chrome.contactUs}</BookButton>
      </div>
    </Section>
  );
}

export function Footer({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  return (
    <footer className="relative mx-auto w-full max-w-5xl px-4 pb-32 pt-10 sm:px-6 md:pb-14">
      <div className="pane flex flex-col gap-6 p-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="display m-0 text-3xl">{site.wordmark}</p>
          <p className="m-0 mt-2 text-sm text-chrome">
            {site.name}, {site.content.contact.address}
          </p>
        </div>
        <BookButton className="btn btn-primary self-start md:self-auto">{site.content.hero.ctaLabel}</BookButton>
      </div>
      <p className="m-0 mt-6 text-center text-xs text-chrome/80">
        {chrome.by} <a href="https://bookfront.ca" target="_blank" rel="noopener" className="text-chrome underline underline-offset-2">Bookfront</a>
      </p>
      <p className="m-0 mt-2 text-center text-xs text-chrome/70">{chrome.draftNote}</p>
    </footer>
  );
}
