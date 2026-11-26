import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/pricing", "/request", "/what-you-get", "/terms", "/demo-shop"] as const;
const SCREENSHOT_DIR = process.env.SMOKE_SCREENSHOT_DIR || path.join("docs", "test-reports", "smoke");

for (const route of ROUTES) {
  test(`loads ${route} cleanly without console errors or horizontal overflow`, async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response, `Expected an HTTP response for ${route}`).not.toBeNull();
    expect(response!.status(), `Unexpected HTTP status for ${route}`).toBeLessThan(400);

    await page.waitForLoadState("load");
    await page.evaluate(async () => {
      if (document.fonts) await document.fonts.ready;
    });
    // Allow hydration and initial layout to settle.
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(
      overflow.scrollWidth,
      `Horizontal overflow on ${route} (${testInfo.project.name}): scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
    ).toBeLessThanOrEqual(overflow.innerWidth);

    if (route === "/pricing") {
      const main = page.locator("main");
      await expect(main.getByText("Custom Website", { exact: true }).first()).toBeVisible();
      await expect(main.getByText("Custom Website + Booking", { exact: true }).first()).toBeVisible();

      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${testInfo.project.name}-pricing.png`),
        fullPage: true,
      });
    }

    expect(consoleErrors, `Console errors on ${route}: ${consoleErrors.join("; ")}`).toEqual([]);
    expect(pageErrors, `Page errors on ${route}: ${pageErrors.join("; ")}`).toEqual([]);
  });
}
