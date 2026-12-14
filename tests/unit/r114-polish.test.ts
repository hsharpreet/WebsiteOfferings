import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildBookingText, formatBookingWhen } from "@/lib/booking/texts";
import { demoTexts } from "@/lib/booking/texts-demo";
import { pagesCopy } from "@/lib/i18n/pages";
import { createReplay } from "@/lib/motion/replay";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const base = read("app/styles/after-hours/base.css");
const pagesCss = read("app/styles/after-hours/pages.css");
const pricingCss = read("app/styles/after-hours/pricing.css");

const rule = (css: string, selector: string) => {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = css.match(new RegExp(`${esc}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : "";
};

describe("r114: sticky header and amber offer line", () => {
  it("the portal-top wrapper is sticky so offer line + header stay together", () => {
    const r = rule(base, ".ah .portal-top");
    expect(r).toMatch(/position:\s*sticky/);
    expect(r).toMatch(/top:\s*0/);
    expect(rule(base, ".ah .portal-top .ah-top")).toMatch(/position:\s*relative/);
  });

  it("demo shop pages keep scrolling chrome", () => {
    expect(base).toMatch(/\.ah-flow \.portal-top,\s*\.ah \.portal-top\.bookfront-chrome\s*\{\s*position:\s*relative/);
  });

  it("the offer line is amber with dark text", () => {
    const r = rule(base, ".ah-offer");
    expect(r).toMatch(/background:\s*var\(--ah-amber\)/);
    expect(r).toMatch(/color:\s*var\(--ah-night\)/);
    expect(rule(base, ".ah-offer-line")).toMatch(/border-left:\s*6px solid var\(--ah-night\)/);
  });

  it("P7: desktop/phone offer text swap with matching specificity and the phone line never wraps", () => {
    expect(rule(base, ".ah-offer-line .ah-offer-desktop")).toMatch(/display:\s*none/);
    const phone = rule(base, ".ah-offer-line .ah-offer-phone");
    expect(phone).toMatch(/display:\s*block/);
    expect(phone).toMatch(/white-space:\s*nowrap/);
    expect(phone).toMatch(/text-overflow:\s*ellipsis/);
    expect(base).not.toMatch(/(^|\n)\.ah-offer-(desktop|phone)\s*\{/);
  });

  it("P7b: the offer line beats `.ah p` (max-width none, no text-wrap) so it never wraps on desktop", () => {
    const r = rule(base, ".ah .ah-offer-line, .ah-offer .ah-offer-line");
    expect(r).toMatch(/max-width:\s*none/);
    expect(r).toMatch(/text-wrap:\s*nowrap/);
    expect(r).toMatch(/white-space:\s*nowrap/);
    expect(rule(base, ".ah .ah-offer-line a, .ah-offer .ah-offer-line a")).toMatch(/text-wrap:\s*nowrap/);
  });

  it("P23b: the hero pill beats `.ah p` so it never wraps (nowrap, no text-wrap, no max-width)", () => {
    const home = read("app/styles/after-hours/home.css");
    const r = rule(home, ".ah p.ah-from-pill,\n.ah .ah-from.ah-from-pill");
    expect(r).toMatch(/white-space:\s*nowrap/);
    expect(r).toMatch(/text-wrap:\s*nowrap/);
    expect(r).toMatch(/max-width:\s*none/);
  });

  it("the dark button on the amber band keeps light text (link colour no longer wins)", () => {
    expect(rule(base, ".ah a.ah-btn-night")).toMatch(/color:\s*var\(--ah-paper\)/);
  });
});

describe("r114: inner page headings share one class", () => {
  it("PageIntro and FlowIntro use portal-page-title", () => {
    const shell = read("components/portal/PortalShell.tsx");
    expect(shell.match(/portal-page-title/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("the shared size is smaller than the old 4.5rem and left-aligned", () => {
    const r = rule(pagesCss, ".ah h1.portal-page-title,\n.ah h1.inner-title");
    expect(r).toMatch(/font-size:\s*var\(--ah-t-page\)/);
    expect(r).toMatch(/text-align:\s*left/);
    expect(pagesCss).toMatch(/--ah-t-page:\s*clamp\(1\.875rem/);
    // the pricing override uses the same variable instead of its own 4.5rem
    expect(pricingCss).not.toMatch(/font-size:\s*clamp\(2\.5rem, 1rem \+ 5vw, 4\.5rem\)/);
    expect(pricingCss).toMatch(/portal-page-title[^}]*font-size:\s*var\(--ah-t-page\)/);
  });

  it("every listed page reaches the shared heading", () => {
    const viaIntro = [
      "components/portal/AboutView.tsx",
      "components/portal/SupportView.tsx",
      "components/portal/DemosView.tsx",
      "components/portal/PricingView.tsx",
      "components/portal/PricingDetailsView.tsx",
      "components/portal/ServicesView.tsx",
      "components/portal/WhatYouGetView.tsx",
    ];
    for (const f of viaIntro) expect(read(f), f).toMatch(/PageIntro|FlowIntro/);
    expect(read("components/legal/LegalDoc.tsx")).toContain("portal-page-title");
    expect(read("app/messaging/page.tsx")).toContain("portal-page-title");
    for (const f of ["privacy", "terms", "refund", "offer"]) {
      expect(read(`app/${f}/page.tsx`), f).toContain("LegalDoc");
    }
    // /request has no h1: its step titles are the headings and get the smaller size.
    expect(pagesCss).toContain(".ah .intake-wrap h2");
  });

  it("demos product headings are small and wrap inside their cards", () => {
    const r = rule(pagesCss, ".ah .demo-product h2.demo-group-title,\n.ah .demo-group-title");
    expect(r).toMatch(/overflow-wrap:\s*anywhere/);
    expect(r).toMatch(/font-size:\s*clamp\(1\.125rem/);
  });
});

describe("r114b: AI heading and intro box", () => {
  it("/ai-receptionist hero h1 uses the inner-page heading size, not the home display size", () => {
    const view = read("components/portal/AIReceptionistView.tsx");
    expect(view).toMatch(/<h1 id="ah-ai-title" className="portal-page-title">/);
  });

  it("the PageIntro pane has no panel, and the override beats the global .pane background", () => {
    const m = pagesCss.match(/\.ah \.portal-page-intro-pane,\s*\.backdrop-clear ~ main \.portal-page-intro \.portal-page-intro-pane\s*\{([^}]*)\}/);
    expect(m).not.toBeNull();
    const r = m![1];
    expect(r).toMatch(/background:\s*transparent/);
    expect(r).toMatch(/border:\s*0/);
    expect(r).toMatch(/box-shadow:\s*none/);
    expect(r).toMatch(/padding:\s*0/);
  });

  it("About and Demos intros go through PageIntro", () => {
    for (const f of ["AboutView", "DemosView"]) expect(read(`components/portal/${f}.tsx`)).toContain("PageIntro");
  });
});

describe("r115a: sleek, spacious inner pages", () => {
  it("defines the lighter type scale and spacing variables", () => {
    expect(pagesCss).toMatch(/--ah-t-card:\s*clamp\(1\.125rem/);
    // root is 18px: 17px phone to 19.5px desktop
    expect(pagesCss).toMatch(/--ah-t-lead-inner:\s*clamp\(0\.9444rem[^;]*1\.0833rem\)/);
    expect(pagesCss).toMatch(/--ah-section-y:\s*clamp\(56px[^;]*96px\)/);
    expect(pagesCss).toMatch(/--ah-grid-gap:\s*clamp\(24px[^;]*40px\)/);
  });

  it("inner sections use the header's inner width, not the 1120px pane", () => {
    const r = rule(
      pagesCss,
      ".ah.bookfront-portal .portal-section.portal-spread:not(.ds-duo),\n.ah.bookfront-portal .portal-section.demo-page,\n.ah.bookfront-portal .portal-section.portal-flow-wrap:not(:has(.pt))",
    );
    expect(r).toMatch(/max-width:\s*calc\(var\(--ah-max, 1560px\) \+ 2 \* var\(--ah-gutter\)\)/);
    expect(r).toMatch(/var\(--ah-gutter\)/);
  });

  it("/pricing keeps its earlier heading sizes and skips the new wrapper rules", () => {
    const r = rule(pricingCss, ".ah.bookfront-portal .portal-section.portal-flow-wrap:has(.pt)");
    expect(r).toMatch(/--ah-t-page:\s*clamp\(1\.625rem/);
    expect(r).toMatch(/--ah-t-sub:\s*clamp\(1\.25rem/);
    expect(pagesCss).not.toMatch(/portal-flow-wrap (> )?\.portal-flow/);
  });

  it("feature grids go 1, 2 (720px), 3 (1100px) columns and never touch /pricing", () => {
    expect(pagesCss).toMatch(/@media \(min-width: 720px\)/);
    expect(pagesCss).toMatch(/@media \(min-width: 1100px\)/);
    expect(pagesCss).toContain("main:not(:has(.pt)) .portal-tile-grid");
  });

  it("card titles use the card size and body is 16.5px at 1.6", () => {
    expect(pagesCss).toMatch(/--ah-t-body-inner:\s*0\.9167rem/);
    expect(pagesCss).toMatch(/\.portal-flow-lead \{\s*font-size:\s*var\(--ah-t-lead-inner\)/);
    expect(pagesCss).toMatch(/\.portal-tile-title[^{]*\{[^}]*font-size:\s*var\(--ah-t-card\)/);
    expect(pagesCss).toMatch(/font-size:\s*var\(--ah-t-body-inner\);\s*line-height:\s*1\.6/);
  });
});

describe("r114: replay timer (autoplay + 5 s loop)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const make = () => {
    const seen: number[] = [];
    const c = createReplay({ count: 3, stepMs: 1000, pauseMs: 5000, firstMs: 400, onShown: (n) => seen.push(n) });
    return { c, seen };
  };

  it("plays lines in order, holds 5 s after the last, then loops", () => {
    const { c, seen } = make();
    c.start();
    vi.advanceTimersByTime(400);
    expect(seen).toEqual([1]);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    expect(seen).toEqual([1, 2, 3]);
    vi.advanceTimersByTime(4999);
    expect(seen).toEqual([1, 2, 3]); // still reading
    vi.advanceTimersByTime(1);
    expect(seen).toEqual([1, 2, 3, 0]); // cleared after exactly 5 s
    vi.advanceTimersByTime(400);
    expect(seen.at(-1)).toBe(1); // and round again
  });

  it("pause stops it and restart begins from line 1", () => {
    const { c, seen } = make();
    c.start();
    vi.advanceTimersByTime(1400);
    c.pause();
    const n = seen.length;
    vi.advanceTimersByTime(10000);
    expect(seen.length).toBe(n);
    expect(c.isRunning()).toBe(false);
    c.restart();
    expect(seen.at(-1)).toBe(0);
    vi.advanceTimersByTime(400);
    expect(seen.at(-1)).toBe(1);
    expect(c.isRunning()).toBe(true);
  });
});

describe("r114: How the texts work", () => {
  const ctx = (locale: "en" | "fr" | "es") => demoTexts(locale);

  it("the first three texts are exactly what lib/booking/texts.ts sends", () => {
    const t = ctx("en");
    expect(t.map((x) => x.kind)).toEqual(["confirmation", "reminder_24h", "reminder_2h", "review"]);
    const when = formatBookingWhen("2026-12-12", 14 * 60, "America/Edmonton", "en");
    const base = { shopName: "Northline Barber Co.", serviceName: "Haircut", durationMin: 30, when, manageLink: "bookfront.ca/m/x7k2p", locale: "en" as const, confirmed: false };
    for (const [i, kind] of (["confirmation", "reminder_24h", "reminder_2h"] as const).entries()) {
      expect(t[i].body).toBe(buildBookingText(kind, base));
    }
    expect(t[1].body).toContain("Reply C to confirm");
    expect(t[2].body).toContain("in 2 hours");
  });

  it("the review text is exactly the real template, in EN and FR", () => {
    for (const locale of ["en", "fr"] as const) {
      const body = ctx(locale)[3].body;
      expect(body).toBe(
        buildBookingText("review", {
          shopName: "Northline Barber Co.",
          firstName: "Sam",
          reviewUrl: "https://g.page/r/northline-demo/review",
          locale,
        }),
      );
      expect(body).toContain("https://g.page/r/northline-demo/review");
      expect(body).toContain("STOP");
    }
    expect(ctx("en")[3].body).toContain("Hi Sam, hope your visit went well!");
    expect(ctx("fr")[3].body).toContain("Bonjour Sam");
  });

  it("no 'planned, not sent yet' label is left", () => {
    expect(read("components/after-hours/TextsReplay.tsx")).not.toContain("reviewNote");
    expect(read("lib/i18n/pages.ts")).not.toMatch(/planned, not sent yet|pas encore envoyée/);
  });

  it("EN, FR and ES all have the keys, four step labels and the new headings", () => {
    for (const l of ["en", "fr", "es"] as const) {
      const t = pagesCopy[l].ai.textsReplay;
      expect(Object.keys(t).sort()).toEqual(Object.keys(pagesCopy.en.ai.textsReplay).sort());
      expect(t.steps).toHaveLength(4);
      expect(ctx(l)).toHaveLength(4);
      expect(pagesCopy[l].ai.pause).toBeTruthy();
    }
    expect(pagesCopy.en.home.after.heroTitleA + " " + pagesCopy.en.home.after.heroTitleB).toBe("Bookings while you sleep.");
    expect(pagesCopy.fr.home.after.heroTitleA + " " + pagesCopy.fr.home.after.heroTitleB).toBe("Des réservations pendant que vous dormez.");
    expect(pagesCopy.en.ai.heroTitle).toBe("Humans need rest. Agents don't.");
    expect(pagesCopy.fr.ai.heroTitle).toBe("Les humains se reposent. Les agents, jamais.");
  });
});
