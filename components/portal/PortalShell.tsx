"use client";

import type { ReactNode } from "react";
import { Motion } from "@/components/after-hours/Motion";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { PortalNav } from "@/components/portal/PortalNav";
import { ShopField } from "@/components/portal/ShopField";
import { Stars } from "@/components/portal/Stars";

/**
 * The frame every marketing page shares, so the look stays consistent across pages:
 * the shop-photo field, stars, colour glows and grain behind; offer bar + nav on top; footer below.
 * When `demoShop` is true (/demo-shop and /d/*), the demo-shop keeps its own theme while only
 * the Bookfront header and footer chrome follow the light/dark switch (WEB-052).
 */
export function PortalShell({
  children,
  demoShop = false,
  showRequest = true,
}: {
  children: ReactNode;
  demoShop?: boolean;
  showRequest?: boolean;
}) {
  return (
    <div className={demoShop ? "bookfront-portal theme-barber demo-shop-scope min-h-screen ah" : "bookfront-portal min-h-screen ah"}>
      <ShopField />
      <Stars />
      <div className="backdrop backdrop-clear" aria-hidden>
        {/* Soft, slow brand light behind the glass, so the panes have something to frost (WEB-033). */}
        <div className="glow glow-red" style={{ top: "-12%", left: "-8%", opacity: 0.26 }} />
        <div className="glow glow-blue" style={{ top: "22%", right: "-14%", left: "auto", opacity: 0.2 }} />
        <div className="glow glow-red" style={{ top: "62%", left: "40%", opacity: 0.16, width: "45vmax", height: "45vmax" }} />
        <div className="glow glow-blue" style={{ top: "80%", left: "-6%", opacity: 0.16, width: "38vmax", height: "38vmax" }} />
      </div>
      <div className="grain" aria-hidden />

      <div className={demoShop ? "portal-top bookfront-chrome" : "portal-top"}>
        <OfferBar />
        <PortalNav showRequest={showRequest} />
      </div>

      <main className="relative z-10">{children}</main>

      <div className={demoShop ? "bookfront-chrome relative z-10" : "contents"}>
        <PortalFooter />
      </div>

      {/* Cursor light, scroll reveal and the showcase lean (data-* attributes in the pages). */}
      <Motion />
    </div>
  );
}

/** Standard page heading block used at the top of each inner page. */
/** Page heading. No label above it on inner pages: the menu already says where you are (2026-11-18). */
export function PageIntro({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="portal-section portal-page-intro">
      <div className="pane portal-page-intro-pane">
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
export function FlowIntro({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="portal-flow-block portal-flow-intro">
      <h1 className="display portal-page-title">{title}</h1>
      <p className="portal-page-lead">{lead}</p>
      {children}
    </div>
  );
}
