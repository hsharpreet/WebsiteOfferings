import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * r110c: at 390 px the marketing header held logo + "Language" + a wrapped
 * "Start my order" + "Menu", pushing Menu off screen. The header now keeps only
 * the mark, one short amber button and Menu on phones; the language switch and
 * the full "Start my order" live inside the full-screen phone menu.
 */
const navSrc = readFileSync(join(process.cwd(), "components/portal/PortalNav.tsx"), "utf8");
const baseCss = readFileSync(join(process.cwd(), "app/styles/after-hours/base.css"), "utf8");
const pagesSrc = readFileSync(join(process.cwd(), "lib/i18n/pages.ts"), "utf8");

describe("r110c: phone header keeps Menu on screen", () => {
  it("uses a short one-line CTA label on phones and the long one on wider screens", () => {
    expect(navSrc).toContain('className="ah-cta-short">{p.nav.getStartedShort}');
    expect(navSrc).toContain('className="ah-cta-long">{p.nav.getStarted}');
  });

  it("hides the header language switch in menu mode and puts it inside the phone menu", () => {
    // Header switch is wrapped so it can be hidden without touching the menu copy.
    expect(navSrc).toContain('className="ah-top-lang"');
    // A language switch is rendered inside the full-screen menu.
    expect(navSrc).toContain('className="ah-menu-lang"');

    const hide = baseCss.match(
      /@media \(max-width: 1099px\)\s*\{[^}]*\.ah-top-row\s+\.ah-top-lang\s*\{[^}]*display:\s*none[^}]*\}/,
    );
    expect(hide, "phone header must hide .ah-top-row .ah-top-lang below 1100px (P21)").toBeTruthy();
  });

  it("P22: desktop menu items sit right, with a tighter gap and room before the actions", () => {
    const block = baseCss.match(/@media \(min-width: 1100px\)\s*\{\s*\.ah-nav\s*\{[^}]*gap:\s*clamp\(16px[^}]*\}/);
    expect(block, "second 1100px .ah-nav rule").toBeTruthy();
    expect(block![0]).toMatch(/margin-left:\s*auto/);
    expect(block![0]).toMatch(/margin-right:\s*clamp\(/);
  });

  it("keeps header buttons on one line (no wrapping)", () => {
    // Top-level rules only (the compact media-query rules have no white-space).
    const small = baseCss.match(/(?:^|\n)\.ah-btn-small\s*\{[^}]*\}/);
    const menuBtn = baseCss.match(/(?:^|\n)\.ah-menu-btn\s*\{[^}]*\}/);
    expect(small, ".ah-btn-small rule").toBeTruthy();
    expect(menuBtn, ".ah-menu-btn rule").toBeTruthy();
    expect(small![0]).toMatch(/white-space:\s*nowrap/);
    expect(menuBtn![0]).toMatch(/white-space:\s*nowrap/);
  });

  it("uses the compact phone header across the whole 320-430px range", () => {
    // Covers every width the ticket asks to check (320, 360, 390, 430 px).
    expect(baseCss).toMatch(/@media \(max-width: 430px\)\s*\{/);
  });

  it("ships EN/FR short CTA labels; ES falls back to English (WEB-135)", () => {
    expect(pagesSrc).toContain('getStartedShort: "Build"');
    expect(pagesSrc).toContain('getStartedShort: "Créer"');
    // "Build" appears twice: EN and ES (ES gets English).
    expect((pagesSrc.match(/getStartedShort: "Build"/g) ?? []).length).toBe(2);
  });
});
