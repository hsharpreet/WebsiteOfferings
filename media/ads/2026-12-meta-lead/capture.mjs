// Captures (1) a sharp 2x screenshot of the Royal Fades booking sheet ("Choose a service")
// and (2) the Bookfront header logo (mark + wordmark) and brand colours from bookfront.ca.
// Run from repo root: node media/ads/2026-12-meta-lead/capture.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOP = "https://bookfront-test.truagenticai.com/s/royal-fades";
const HOME = "https://bookfront.ca/";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

async function dismissCookies(pg) {
  const b = pg.getByRole("button", { name: /essential only/i });
  if (await b.count()) await b.first().click().catch(() => {});
}

// 1. Header logo + colours from the live site
{
  // 6x scale so the logo stays crisp when placed large in the ad.
  const hi = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 6 });
  const pg = await hi.newPage();
  await pg.goto(HOME, { waitUntil: "networkidle" });
  await pg.evaluate(() => document.fonts.ready);
  await dismissCookies(pg);
  await pg.addStyleTag({ content: "header a{text-decoration:none!important}" });
  const link = pg.locator("header a", { hasText: "Bookfront" }).first();
  await link.screenshot({ path: path.join(HERE, "logo-header.png"), omitBackground: true });
  const colours = await pg.evaluate(() => ({
    bodyBg: getComputedStyle(document.body).backgroundColor,
    headerBg: getComputedStyle(document.querySelector("header") || document.body).backgroundColor,
    cta: [...document.querySelectorAll("a,button")].filter((e) => /build/i.test(e.textContent || "")).slice(0, 1).map((e) => getComputedStyle(e).backgroundColor),
  }));
  console.log("colours", JSON.stringify(colours));
  await pg.close();
}

// 2. Booking sheet
{
  const pg = await ctx.newPage();
  await pg.goto(SHOP, { waitUntil: "networkidle" });
  await pg.evaluate(() => document.fonts.ready);
  await dismissCookies(pg);
  console.log("shop url", pg.url());
  const cta = pg.getByRole("button", { name: /^book your chair$/i }).first();
  await cta.click();
  await pg.getByText(/choose a service/i).first().waitFor({ timeout: 15000 });
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: path.join(HERE, "booking-shot.png") });
  await pg.close();
}
await browser.close();
console.log("saved logo-header.png, booking-shot.png");
