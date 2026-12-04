// Read-only capture of the live site for the unslop review (r106).
// usage: node docs/reviews/unslop/capture.mjs   (needs installed Chrome or Playwright's Chromium)
import fs from "node:fs";
import { chromium } from "@playwright/test";

const BASE = "https://bookfront.ca";
const OUT = "docs/reviews/unslop/shots";
const SLICES = "test-results/unslop-slices"; // scratch, not part of the review
const pages = [["home", "/"], ["pricing", "/pricing"], ["ai-receptionist", "/ai-receptionist"], ["demos", "/demos"]];
const sizes = [[390, 844], [1440, 900]];
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SLICES, { recursive: true });
const browser = await chromium.launch(fs.existsSync(chromePath) ? { executablePath: chromePath } : {});
const report = {};

for (const [w, h] of sizes) {
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    for (const [name, path] of pages) {
      const key = `${name}-${w}-${scheme}`;
      const page = await context.newPage();
      await page.goto(BASE + path, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${key}-fold.jpg`, type: "jpeg", quality: 70 });
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += Math.round(h * 0.7)) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(250);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}/${key}-full.jpg`, type: "jpeg", quality: 55, fullPage: true });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const step = w === 390 ? 1600 : 1800;
      for (let y = 0, i = 0; y < height && i < 14; y += step, i++) {
        await page.screenshot({
          path: `${SLICES}/${key}-${String(i).padStart(2, "0")}.jpg`, type: "jpeg", quality: 60, fullPage: true,
          clip: { x: 0, y, width: w, height: Math.min(step, height - y) },
        });
      }
      report[key] = await page.evaluate(() => {
        const out = { height: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth - window.innerWidth,
          theme: getComputedStyle(document.body).backgroundColor, sizes: {}, weights: {}, families: {}, radii: {},
          upperTracked: [], gradientText: [], gradientBg: [], glow: [], infinite: [], transitionAll: 0, tiny: [], italic: [], emoji: [], headings: [], buttons: [] };
        const id = (el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") || "").trim().split(/\s+/).slice(0, 3).join(".")}`;
        const add = (list, v) => { if (list.length < 25 && !list.includes(v)) list.push(v); };
        for (const el of document.querySelectorAll("body *")) {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || s.visibility === "hidden" || s.display === "none") continue;
          const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim();
          if (own) {
            const size = parseFloat(s.fontSize);
            out.sizes[s.fontSize] = (out.sizes[s.fontSize] || 0) + 1;
            out.weights[s.fontWeight] = (out.weights[s.fontWeight] || 0) + 1;
            const f = s.fontFamily.split(",")[0];
            out.families[f] = (out.families[f] || 0) + 1;
            if (s.textTransform === "uppercase" && parseFloat(s.letterSpacing) > 0) add(out.upperTracked, `${id(el)} "${own.slice(0, 40)}"`);
            if (size < 12) add(out.tiny, `${s.fontSize} ${id(el)} "${own.slice(0, 30)}"`);
            if (s.fontStyle === "italic") add(out.italic, `${id(el)} "${own.slice(0, 40)}"`);
            if (/\p{Extended_Pictographic}/u.test(own)) add(out.emoji, `${id(el)} "${own.slice(0, 40)}"`);
          }
          if (/^H[1-3]$/.test(el.tagName)) add(out.headings, `${el.tagName} ${s.fontSize}/${s.fontWeight} ls=${s.letterSpacing} "${el.textContent.trim().slice(0, 70)}"`);
          if (s.backgroundImage.includes("gradient")) {
            const clip = s.backgroundClip === "text" || s.webkitBackgroundClip === "text";
            add(clip ? out.gradientText : out.gradientBg, `${id(el)} ${clip ? `"${el.textContent.trim().slice(0, 40)}"` : s.backgroundImage.slice(0, 90)}`);
          }
          if (s.boxShadow !== "none" && /\s(2[4-9]|[3-9]\d|\d{3})px/.test(s.boxShadow)) add(out.glow, `${id(el)} ${s.boxShadow.slice(0, 100)}`);
          if (s.animationName !== "none" && s.animationIterationCount.includes("infinite")) add(out.infinite, `${id(el)} ${s.animationName}`);
          if (s.transitionProperty === "all" && parseFloat(s.transitionDuration) > 0) out.transitionAll++;
          if (parseFloat(s.borderTopLeftRadius)) out.radii[s.borderTopLeftRadius] = (out.radii[s.borderTopLeftRadius] || 0) + 1;
          if ((el.tagName === "A" || el.tagName === "BUTTON") && r.top < window.innerHeight && el.textContent.trim()) add(out.buttons, `${Math.round(r.width)}x${Math.round(r.height)} r=${s.borderTopLeftRadius} "${el.textContent.trim().slice(0, 30)}"`);
        }
        return out;
      });
      console.log("captured", key, report[key].height);
      await page.close();
    }
    await context.close();
  }
}
await browser.close();
fs.writeFileSync("docs/reviews/unslop/metrics.json", JSON.stringify(report, null, 1));
