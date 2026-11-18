"use client";

import type { ReactNode } from "react";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { PortalNav } from "@/components/portal/PortalNav";
import { ShopField } from "@/components/portal/ShopField";
import { Stars } from "@/components/portal/Stars";

/**
 * The frame every marketing page shares, so the look stays consistent across pages:
 * the shop-photo field, stars, colour glows and grain behind; offer bar + nav on top; footer below.
 */
export function PortalShell({ children }: { children: ReactNode }) {
  return (
    <div className="bookfront-portal contents">
      <ShopField />
      <Stars />
      <div className="backdrop backdrop-clear" aria-hidden>
        <div className="glow glow-red" style={{ top: "-5%", left: "15%", opacity: 0.16 }} />
        <div className="glow glow-blue" style={{ top: "30%", right: "5%", opacity: 0.14 }} />
        <div className="glow glow-red" style={{ top: "65%", left: "50%", opacity: 0.1, width: "45vmax", height: "45vmax" }} />
        <div className="glow glow-blue" style={{ top: "85%", left: "5%", opacity: 0.12, width: "38vmax", height: "38vmax" }} />
      </div>
      <div className="grain" aria-hidden />

      <div className="portal-top">
        <OfferBar />
        <PortalNav />
      </div>

      <main className="relative z-10">{children}</main>

      <PortalFooter />
    </div>
  );
}

/** A section heading on its own glass panel, so it stays readable over the photo background. */
export function SectionHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="portal-heading">
      <h2 className="section-title text-center">{title}</h2>
      {lead && <p className="section-lead text-center mx-auto">{lead}</p>}
    </div>
  );
}

/** Standard page heading block used at the top of each inner page. */
export function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="portal-section portal-page-intro">
      <div className="pane portal-page-intro-pane">
        <p className="portal-eyebrow">{eyebrow}</p>
        <h1 className="display portal-page-title">{title}</h1>
        <p className="portal-page-lead">{lead}</p>
      </div>
    </section>
  );
}

/** One continuous panel for a whole page, so its sections read as one story rather than separate boxes. */
export function Flow({ children }: { children: ReactNode }) {
  return (
    <section className="portal-section portal-flow-wrap">
      <div className="pane portal-flow">{children}</div>
    </section>
  );
}

/** A section inside a Flow, separated from the last by a thin line. */
export function FlowBlock({ title, lead, children }: { title?: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="portal-flow-block">
      {title && <h2 className="portal-flow-title">{title}</h2>}
      {lead && <p className="portal-flow-lead">{lead}</p>}
      {children}
    </div>
  );
}

/** The opening block of a Flow: the page's heading, plus any facts or buttons. */
export function FlowIntro({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="portal-flow-block portal-flow-intro">
      <p className="portal-eyebrow">{eyebrow}</p>
      <h1 className="display portal-page-title">{title}</h1>
      <p className="portal-page-lead">{lead}</p>
      {children}
    </div>
  );
}
