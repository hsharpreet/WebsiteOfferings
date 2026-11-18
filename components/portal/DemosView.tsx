"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { EXTRAS, PLAN_NAMES, money } from "@/lib/pricing";

/** A photo for each animated demo tile. The townhome demo has no shop photo, so it gets the salon interior. */
const PHOTOS: Record<string, string> = {
  "/s/northline": "/portal/barber.jpg",
  "/s/brentwood-dental": "/portal/clinic.jpg",
  "/s/velvet-nails": "/portal/nails.jpg",
  "/s/apex-auto": "/portal/detail.jpg",
  "/s/rowan-court": "/portal/salon.jpg",
};

/**
 * The business website rows (2026-11-17): one demo on the left, what the plan means on the right.
 * The thumbnail is the same illustration as the demo's hero. English only for now, like the demo shop.
 */
const PLAN_ROWS = [
  {
    href: "/s/paws-pantry",
    plan: PLAN_NAMES.basic,
    name: "Paws & Pantry Pet Supply",
    location: "Calgary, AB",
    art: "/portal/paws-pantry.svg",
    means: "Your business online: a modern website that loads fast and shows clients what they need. Best for shops, trades and anyone who does not take appointments.",
    may: ["Your services or products, with prices and photos", "Opening hours, Google Maps pin and one-tap directions", "Your Google star rating and reviews", "Tap-to-call, hosting, security and a free web address"],
  },
  {
    href: "/s/stillwater",
    plan: PLAN_NAMES.booking,
    name: "Stillwater Massage Studio",
    location: "Calgary, AB",
    art: "/portal/stillwater.svg",
    means: "Everything in the business website, plus online booking. Clients pick a service, a person and a time, day or night, and get reminders so fewer forget.",
    may: ["Online booking for your services, hours and team", "Confirmation and reminder emails and texts", "Bookings in your phone calendar", "Two change requests a month"],
  },
];

/** Demos grouped by plan: business website, with booking, animated (+$9.99/mo, $4 with the code), then texts and AI. */
export function DemosView() {
  const t = usePortalCopy();
  const d = usePagesCopy().demos;

  return (
    <PortalShell>
      <PageIntro eyebrow={d.eyebrow} title={d.title} lead={d.lead} />

      <section className="portal-section demo-page">
        {PLAN_ROWS.map((row) => (
          <div key={row.href} className="demo-cat">
            <Link href={row.href} className="pane demo-simple-tile">
              <div className="demo-simple-swatch" style={{ backgroundImage: `url(${row.art})` }} aria-hidden />
              <div className="portal-demo-tile-body">
                <h3 className="portal-demo-name">{row.name}</h3>
                <p className="portal-demo-location">{row.location}</p>
                <span className="portal-demo-link">{d.open} →</span>
              </div>
            </Link>
            <div className="demo-cat-text">
              <p className="demo-cat-kicker">Example of a</p>
              <h2 className="demo-group-title">{row.plan}</h2>
              <p className="demo-group-lead">{row.means}</p>
              <p className="demo-cat-may">Your website may include:</p>
              <ul className="portal-list portal-list-yes">
                {row.may.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <Link href="/pricing" className="text-ice underline text-sm">See pricing →</Link>
            </div>
          </div>
        ))}

        <div className="demo-cat demo-cat-wide">
          <div className="demo-cat-text">
            <p className="demo-cat-kicker">Upgrade</p>
            <h2 className="demo-group-title">
              Animated business website <span className="demo-group-price">+{money(EXTRAS.animatedMonthly)}/mo · {money(EXTRAS.animatedLaunch)} with CHRISTMAS</span>
            </h2>
            <p className="demo-group-lead">
              The same business website with scroll scenes, motion and video-style effects, so it stands out on a phone.
              Available with or without online booking.
            </p>
          </div>
          <div className="portal-demo-tiles demo-animated-tiles">
            {t.demos.map((card) => (
              <Link key={card.href} href={card.href} className="pane portal-demo-tile">
                <div className="portal-demo-photo" style={{ backgroundImage: `url(${PHOTOS[card.href]})` }} aria-hidden />
                <div className="portal-demo-tile-body">
                  <div className={card.badgeClass}>{card.badge}</div>
                  <h3 className="portal-demo-name">{card.name}</h3>
                  <p className="portal-demo-location">{card.location}</p>
                  <p className="portal-demo-desc">{card.desc}</p>
                  <span className="portal-demo-link">{d.open} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="demo-cat demo-cat-wide">
          <div className="demo-cat-text">
            <p className="demo-cat-kicker">Try it yourself</p>
            <h2 className="demo-group-title">Booking texts and the AI receptionist</h2>
          </div>
          <div className="demo-extra-row">
            <Link href="/demo-shop" className="pane portal-live-demo">
              <span className="portal-live-demo-badge">● {d.liveBadge}</span>
              <h2 className="portal-live-demo-title">{d.liveTitle}</h2>
              <p className="portal-live-demo-body">{d.liveBody}</p>
              <span className="btn btn-primary">{d.liveCta} →</span>
            </Link>
            <Link href="/ai-receptionist" className="pane portal-live-demo">
              <span className="portal-live-demo-badge">● AI receptionist</span>
              <h2 className="portal-live-demo-title">Hear it answer a call.</h2>
              <p className="portal-live-demo-body">Watch a recorded call, or phone our own line and talk to it. It books, moves and cancels appointments and answers questions, 24/7.</p>
              <span className="btn btn-primary">Hear the AI receptionist →</span>
            </Link>
          </div>
        </div>

        <div className="pane portal-demo-steps">
          <h2 className="portal-demo-steps-title">{d.stepsTitle}</h2>
          <ol>
            {d.steps.map((step, i) => (
              <li key={step}>
                <span className="portal-demo-step-num" aria-hidden>{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <p className="portal-compare-note">{d.note}</p>
      </section>
    </PortalShell>
  );
}
