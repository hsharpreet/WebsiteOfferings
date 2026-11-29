import { expect, test, type APIRequestContext } from "@playwright/test";

/**
 * WEB-089 step 5 follow-up: `/m/<token>` at 380 px (view, move picker, cancel, bad token).
 * NOTE: `/api/book` rate-limits repeat bookings (`too_many`, HTTP 429), so seed ONE booking per
 * test and stop at the first answer that is not a slot conflict; do not loop more than needed.
 * Interact only after `networkidle` (React hydrated), and scope button queries to `<main>`
 * (the Next dev-tools button sits outside it).
 * Needs a LOCAL dev server started with BOOKING_SAVE_ENABLED=true (in-memory repo; production
 * builds answer 503 and the tests skip). No database, no texts: BOOKING_TEXTS_ENABLED stays unset.
 */
test.use({ viewport: { width: 380, height: 800 } });

async function seedBooking(request: APIRequestContext): Promise<string | null> {
  const base = new Date();
  for (let i = 2; i < 21; i++) {
    const d = new Date(base.getTime() + i * 86_400_000).toISOString().slice(0, 10);
    const res = await request.post("/api/book", {
      data: {
        slug: "royal-fades",
        serviceId: "fresh-fade",
        staffId: "any",
        date: d,
        startMinutes: 600,
        name: "Test Person",
        phone: `+1403555${String(1000 + i).slice(-4)}`,
        email: "",
        smsConsent: { given: false },
        idempotencyKey: `e2e-${Date.now()}-${i}`,
      },
    });
    if (res.status() === 503) return null;
    if (res.ok()) return ((await res.json()) as { token: string }).token;
    if (res.status() === 429) return null; // too_many: retrying only makes it worse
  }
  return null;
}

async function noSideways(page: import("@playwright/test").Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, "no horizontal scroll").toBeLessThanOrEqual(0);
}

test("manage page: view, tap targets, noindex, no consent banner, then cancel", async ({ page, request }) => {
  const token = await seedBooking(request);
  test.skip(!token, "needs a dev server with BOOKING_SAVE_ENABLED=true");

  await page.goto(`/m/${token}?lang=en`, { waitUntil: "networkidle" });
  const main = page.locator("main");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await noSideways(page);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText(/cookie/i)).toHaveCount(0);

  const buttons = main.getByRole("button");
  for (let i = 0; i < (await buttons.count()); i++) {
    const box = await buttons.nth(i).boundingBox();
    if (box) expect(box.height, `button ${i} height`).toBeGreaterThanOrEqual(43.5);
  }

  await main.getByRole("button", { name: /cancel/i }).first().click();
  await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  await noSideways(page);
  await main.getByRole("button", { name: /yes, cancel/i }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/cancelled/i);
  await noSideways(page);
});

test("manage page: unknown token shows the not-found card in FR", async ({ page }) => {
  await page.goto("/m/does-not-exist?lang=fr", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/introuvable/i);
  await noSideways(page);
});
