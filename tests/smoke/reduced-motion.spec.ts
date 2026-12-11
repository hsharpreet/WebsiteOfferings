import { expect, test } from "@playwright/test";

// Regression (Q1, 2026-12-11): with reduced motion the first client render differed from the
// server HTML and React threw #418 once on load.
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`home page hydrates without errors (reducedMotion: ${reducedMotion})`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    await page.emulateMedia({ reducedMotion });

    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(1500);

    expect(pageErrors).toEqual([]);
    await expect(page.locator("canvas.portal-stars")).toHaveCount(reducedMotion === "reduce" ? 0 : 1);
  });
}
