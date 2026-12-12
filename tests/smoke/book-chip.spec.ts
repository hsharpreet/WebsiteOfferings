import { expect, test } from "@playwright/test";

/**
 * Run 56 bug: the selected time chip on /book/<shop> was white on white.
 * Checks the computed colours of the selected time chip and day chip at 380 px.
 */
test.use({ viewport: { width: 380, height: 800 } });

const rgb = (s: string) => (s.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);

test("selected time and day chips are filled with readable text", async ({ page }) => {
  await page.goto("/book/royal-fades", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /fresh fade/i }).click();
  // Staff picker may appear; "Anyone" keeps the flow the same either way.
  const anyone = page.getByRole("button", { name: /^(anyone|cualquiera)$/i });
  if (await anyone.count()) await anyone.first().click();

  // Wait for the times step before clicking a time (EN / FR / ES).
  await expect(page.getByText(/pick a time|choisissez une heure|elija una hora/i).first()).toBeVisible({ timeout: 15_000 });

  const time = page.locator('button[data-selected="false"]', { hasText: /\d:\d\d|\d (am|pm)/i }).first();
  await time.click();
  const picked = page.locator('button[data-selected="true"]', { hasText: /\d:\d\d|\d (am|pm)/i }).first();
  await expect(picked).toBeVisible();

  for (const loc of [picked, page.locator('button[data-selected="true"]').first()]) {
    const { bg, fg } = await loc.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, fg: cs.color };
    });
    expect(bg, "selected chip must not be white").not.toBe("rgb(255, 255, 255)");
    expect(rgb(fg)).toEqual([255, 255, 255]);
  }
});
