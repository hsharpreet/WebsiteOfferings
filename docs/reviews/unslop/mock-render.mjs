// Renders the proposal mock to PNG. usage: node docs/reviews/unslop/mock-render.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const url = pathToFileURL(path.resolve("docs/reviews/unslop/mock-home.html")).href;
const browser = await chromium.launch(fs.existsSync(chromePath) ? { executablePath: chromePath } : {});
for (const [w, h] of [[390, 844], [1440, 900]]) {
  for (const scheme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `docs/reviews/unslop/mock-home-${w}-${scheme}.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
    console.log(w, scheme, "overflowX", overflow, "fonts", fonts.join(", "));
    await page.close();
  }
}
await browser.close();
