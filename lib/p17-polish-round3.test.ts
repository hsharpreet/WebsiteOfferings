import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pagesCopy } from "@/lib/i18n/pages";

const ROOT = path.resolve(__dirname, "..");
const read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

describe("P17 live polish round 3", () => {
  it("no underlines on portal links; brand is capitals", () => {
    const base = read("app", "styles", "after-hours", "base.css");
    expect(base).toMatch(/\.ah a \{[^}]*text-decoration: none;/);
    expect(base).not.toMatch(/\.ah a:hover \{[^}]*underline/);
    expect(base).toMatch(/\.ah-brand \{[^}]*text-transform: uppercase;/);
  });

  it("footer: email has no bullet, flag stays inline with the words", () => {
    for (const l of ["en", "fr", "es"] as const) expect(pagesCopy[l].footer.operatedBy).not.toContain("hello@");
    const foot = read("components", "portal", "PortalFooter.tsx");
    expect(foot).toContain("mailto:hello@bookfront.ca");
    expect(foot).toContain("ah-foot-canada");
    expect(read("app", "styles", "after-hours", "base.css")).toContain(".ah .ah-foot-flag.ah-foot-flag");
  });

  it("home: AI Receptionist tile in every language, links to /ai-receptionist", () => {
    for (const l of ["en", "fr", "es"] as const) {
      const a = pagesCopy[l].home.after;
      expect(a.aiName.length).toBeGreaterThan(3);
      expect(a.aiItems(3).length).toBeGreaterThanOrEqual(3);
      expect(a.aiChoose.length).toBeGreaterThan(3);
    }
    const home = read("components", "portal", "HomeView.tsx");
    expect(home).toContain('href="/ai-receptionist"');
    expect(home).toContain("ah-plan-wide");
  });

  it("home: hero is centred in the page container; phone screen scrolls", () => {
    const css = read("app", "styles", "after-hours", "home.css");
    expect(css).toContain("padding-right: max(var(--ah-gutter), calc((100vw - var(--ah-max, 1560px)) / 2));");
    expect(css).toMatch(/\.ah-phone-screen \{[^}]*overflow-y: auto;/);
    expect(read("components", "portal", "HomeView.tsx")).toContain("<PhoneBookingDemo />");
  });
});
