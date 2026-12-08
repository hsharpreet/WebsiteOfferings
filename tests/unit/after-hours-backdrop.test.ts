import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * r110b: the old glass backdrop (`div.backdrop.backdrop-clear`, position: fixed; z-index: 0)
 * painted over every static block on `.ah` pages — hiding the amber offer line and the footer.
 * The fix hides the backdrop under `.ah` and lets the `.ah` root paint the night background.
 */
const pagesCss = readFileSync(join(process.cwd(), "app/styles/after-hours/pages.css"), "utf8");
const shellSrc = readFileSync(join(process.cwd(), "components/portal/PortalShell.tsx"), "utf8");

describe("r110b: offer bar and footer are not covered by the old backdrop", () => {
  it("hides the old glass backdrop on .ah pages (demo 3 has no backdrop)", () => {
    const rule = pagesCss.match(/\.ah\s+\.backdrop\s*\{[^}]*\}/);
    expect(rule, ".ah .backdrop rule should exist in pages.css").toBeTruthy();
    expect(rule![0]).toMatch(/display:\s*none/);
  });

  it("still paints the .ah night background after the backdrop is gone", () => {
    // The .ah root sets `background: var(--ah-night)`; it must be a real box (min-h-screen),
    // not `display: contents`, or the night background vanishes with the backdrop.
    expect(shellSrc).toContain("bookfront-portal min-h-screen ah");
    expect(shellSrc).not.toContain("bookfront-portal contents ah");
  });
});
