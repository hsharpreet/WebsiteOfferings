// H1 screenshots from the build output (no server): Playwright answers every request from disk.
// Run after `npm run build`: node docs/review/h1/shoot.mjs
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "@playwright/test";

const ORIGIN = "http://h1.test";
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };

const browser = await chromium.launch();
for (const layout of ["below", "side"]) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== ORIGIN) return route.abort();
      if (url.pathname === "/" && !url.search) {
        return route.fulfill({ contentType: "text/html", body: readFileSync(`.next/server/app/home-layout/${layout}.html`) });
      }
      const path = decodeURIComponent(url.pathname);
      const file = path.startsWith("/_next/static/") ? join(".next/static", path.slice(14)) : join("public", path);
      if (!existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
    });
    await page.goto(`${ORIGIN}/`, { waitUntil: "networkidle" });
    const consent = page.getByRole("button", { name: "Essential only" });
    if (await consent.isVisible().catch(() => false)) await consent.click();
    const texts = page.locator("#home-texts");
    await texts.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    const box = await texts.boundingBox();
    const demo = await page.locator(".ah-hero-show").boundingBox();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    // Cut just after the demo and texts so the picture stays readable.
    const clipHeight = Math.ceil(Math.max(box.y + box.height, demo.y + demo.height) + 60);
    await page.screenshot({ path: `docs/review/h1/${layout}-${width}.png`, fullPage: true, clip: { x: 0, y: 0, width, height: clipHeight } });
    const round = (b) => [b.x, b.y, b.width, b.height].map(Math.round).join(",");
    console.log(layout, width, "demo", round(demo), "texts", round(box), "overflowX", overflow, errors);
    await page.close();
  }
}
await browser.close();
