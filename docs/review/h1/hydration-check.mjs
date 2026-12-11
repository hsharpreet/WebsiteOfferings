// Compares hydration errors: today's home page (control) against both variants, with and without reduced motion.
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "@playwright/test";

const PAGES = { off: "index", below: "home-layout/below", side: "home-layout/side" };
const browser = await chromium.launch();
for (const [name, html] of Object.entries(PAGES)) {
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const page = await browser.newPage({ reducedMotion });
    let errors = 0;
    page.on("pageerror", () => errors++);
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== "http://h1.test") return route.abort();
      if (url.pathname === "/" && !url.search) {
        return route.fulfill({ contentType: "text/html", body: readFileSync(`.next/server/app/${html}.html`) });
      }
      const path = decodeURIComponent(url.pathname);
      const file = path.startsWith("/_next/static/") ? join(".next/static", path.slice(14)) : join("public", path);
      if (!existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404, body: "" });
      const type = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[extname(file)];
      return route.fulfill({ contentType: type ?? "application/octet-stream", body: readFileSync(file) });
    });
    await page.goto("http://h1.test/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    console.log(name, reducedMotion, "page errors:", errors);
    await page.close();
  }
}
await browser.close();
