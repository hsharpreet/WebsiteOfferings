// Renders the Meta lead-ad PNGs (A no prices, B with offer line) at 3 sizes.
// Run from repo root: node media/ads/2026-12-meta-lead/render.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const uri = (p, mime) => `data:${mime};base64,${fs.readFileSync(path.join(ROOT, p)).toString("base64")}`;
const FONT_U = uri("media/ad-vertical/assets/fonts/unbounded.woff2", "font/woff2");
const FONT_O = uri("media/ad-vertical/assets/fonts/onest.woff2", "font/woff2");
const LOGO = uri("media/brand-kit/logo-dark-bg.png", "image/png");
const SHOT = uri("media/daily/2026-12-06/screens/booking.jpg", "image/jpeg");

const SIZES = { "1080x1080": [1080, 1080], "1080x1350": [1080, 1350], "1080x1920": [1080, 1920] };

const css = `
@font-face{font-family:Unbounded;src:url(${FONT_U}) format("woff2");font-weight:200 900}
@font-face{font-family:Onest;src:url(${FONT_O}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--navy:#0b1226;--navy2:#141d3a;--red:#d62839;--cream:#f6f0e6;--mute:#b9c0d6}
body{width:var(--w);height:var(--h);overflow:hidden;position:relative;color:var(--cream);font-family:Onest,sans-serif;
 background:radial-gradient(900px 700px at 80% 20%,#1b2850 0,transparent 70%),linear-gradient(160deg,#0f1833,var(--navy) 60%,#070b18)}
.stripe{position:absolute;left:0;top:0;bottom:0;width:14px;background:repeating-linear-gradient(135deg,var(--red) 0 28px,var(--cream) 28px 56px,#2b4a9a 56px 84px)}
.wrap{position:absolute;display:flex}
.logo{height:var(--logoH)}
h1{font-family:Unbounded;font-weight:800;line-height:1.12;letter-spacing:-.02em;text-wrap:balance;font-size:var(--h1)}
.sub{font-family:Unbounded;font-weight:600;color:#ff6b78;font-size:var(--subS);margin-top:var(--gap)}
.phone{position:relative;width:var(--pw);height:var(--ph);border-radius:56px;border:10px solid #2a355c;background:#000;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 2px #46538a}
.phone img{width:100%;height:auto;display:block;margin-top:var(--shotY)}
.badge{display:inline-block;background:var(--red);color:#fff;border-radius:999px;font-family:Unbounded;font-weight:800;font-size:var(--badgeS);padding:.55em 1.1em;box-shadow:0 10px 30px rgba(214,40,57,.4)}
.offer{font-weight:700;color:var(--cream);font-size:var(--offerS);margin-top:var(--gap2)}
.offer b{color:#ff8a94}
.small{color:var(--mute);font-weight:600;font-size:var(--smallS);margin-top:var(--gap2)}
/* square: two columns */
body.sq{--w:1080px;--h:1080px;--logoH:64px;--h1:50px;--subS:30px;--gap:22px;--gap2:18px;--badgeS:28px;--offerS:26px;--smallS:24px;--pw:360px;--ph:760px;--shotY:-30px}
.sq .left{left:70px;top:90px;width:580px;flex-direction:column;align-items:flex-start;height:900px}
.sq .left .push{flex:1}
.sq .right{right:60px;top:160px}
/* 1350 */
body.p{--w:1080px;--h:1350px;--logoH:70px;--h1:62px;--subS:36px;--gap:24px;--gap2:20px;--badgeS:34px;--offerS:30px;--smallS:26px;--pw:470px;--ph:560px;--shotY:-30px}
.p .col,.s .col{left:70px;right:70px;flex-direction:column;align-items:center;text-align:center}
.p .col{top:70px}
/* 1920: everything between y=250 and y=1670 */
body.s{--w:1080px;--h:1920px;--logoH:66px;--h1:60px;--subS:34px;--gap:22px;--gap2:20px;--badgeS:34px;--offerS:30px;--smallS:26px;--pw:470px;--ph:560px;--shotY:-30px}
.s .col{top:290px;height:1340px}
.col .mid{margin-top:34px;margin-bottom:34px}
`;

function page(ver, key) {
  const [w, h] = SIZES[key];
  const cls = key === "1080x1080" ? "sq" : key === "1080x1350" ? "p" : "s";
  const offer = ver === "B" ? `<div class="offer">Website from <b>$20/mo</b> with <b>CHRISTMAS50</b> (until Dec 31)</div>` : "";
  const text = (align) => `
    <img class="logo" src="${LOGO}">
    <h1 style="margin-top:34px">Your website + online booking: set up and run for you.</h1>
    <div class="sub">Nothing to learn.</div>`;
  const phone = `<div class="phone"><img src="${SHOT}"></div>`;
  const foot = `<div class="badge">Free homepage mock-up in 48 hours</div>${offer}<div class="small">bookfront.ca &middot; Alberta</div>`;
  let body;
  if (cls === "sq") {
    body = `<div class="wrap left">${text()}<div class="push"></div>${foot}</div><div class="wrap right">${phone}</div>`;
  } else {
    body = `<div class="wrap col">${text()}<div class="mid">${phone}</div>${foot}</div>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${cls}"><div class="stripe"></div>${body}</body></html>`;
}

const browser = await chromium.launch();
for (const ver of ["A", "B"]) {
  for (const key of Object.keys(SIZES)) {
    const [w, h] = SIZES[key];
    const name = `${ver.toLowerCase()}-${key}`;
    const html = page(ver, key);
    fs.writeFileSync(path.join(HERE, `${name}.html`), html);
    const pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    if (key === "1080x1920") {
      const box = await pg.evaluate(() => {
        const r = [...document.querySelectorAll(".logo,h1,.sub,.phone,.badge,.offer,.small")].map((e) => e.getBoundingClientRect());
        return [Math.min(...r.map((b) => b.top)), Math.max(...r.map((b) => b.bottom))];
      });
      console.log(name, "content y range", box.map(Math.round), box[0] >= 250 && box[1] <= 1670 ? "OK" : "VIOLATES SAFE ZONE");
    }
    await pg.screenshot({ path: path.join(HERE, `${name}.png`) });
    await pg.close();
  }
}
await browser.close();
