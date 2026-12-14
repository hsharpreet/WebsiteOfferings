// Renders the printable Bookfront flyer (Letter), half-page and business-card leave-behind,
// each with and without the CHRISTMAS50 line. Output: PDF (vector, exact page size) + PNG at 300 dpi.
// Run from repo root: node media/print/render.mjs   (needs @playwright/test + Chromium, already in repo)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const uri = (p, mime) => `data:${mime};base64,${fs.readFileSync(path.join(ROOT, p)).toString("base64")}`;
const FONT_U = uri("media/ad-vertical/assets/fonts/unbounded.woff2", "font/woff2");
const FONT_O = uri("media/ad-vertical/assets/fonts/onest.woff2", "font/woff2");
const LOGO = uri("media/ads/2026-12-meta-lead/logo-header.png", "image/png");
const SHOT = uri("media/ads/2026-12-meta-lead/booking-shot.png", "image/png");
const QR = `data:image/svg+xml;base64,${fs.readFileSync(path.join(HERE, "qr-request.svg")).toString("base64")}`;

// CSS px at 96 dpi; PNG scale 300/96 gives exact 300 dpi pixel sizes.
const SIZES = {
  letter: { w: 816, h: 1056, inW: 8.5, inH: 11 },
  half: { w: 528, h: 816, inW: 5.5, inH: 8.5 },
  card: { w: 336, h: 192, inW: 3.5, inH: 2 },
};

const css = `
@font-face{font-family:Unbounded;src:url(${FONT_U}) format("woff2");font-weight:200 900}
@font-face{font-family:Onest;src:url(${FONT_O}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#0e1214;--ink2:#171d21;--amber:#f0a202;--cream:#f6f0e6;--mute:#aab2b8}
html,body{width:var(--w);height:var(--h)}
body{overflow:hidden;position:relative;color:var(--cream);font-family:Onest,sans-serif;
 background:radial-gradient(60% 40% at 85% 12%,#1c262c 0,transparent 70%),var(--ink);padding:var(--pad);display:flex;flex-direction:column}
.logo{height:var(--logoH);width:auto;align-self:flex-start;mix-blend-mode:lighten}
h1{font-family:Unbounded;font-weight:800;line-height:1.14;letter-spacing:-.02em;font-size:var(--h1)}
.sub{font-family:Unbounded;font-weight:600;color:var(--amber);font-size:var(--subS);margin-top:var(--g)}
.top{display:flex;justify-content:space-between;gap:var(--g2);margin-top:var(--g2)}
.copy{flex:1}
ul{list-style:none;margin-top:var(--g2)}
li{font-weight:600;font-size:var(--liS);line-height:1.3;padding-left:1.3em;position:relative;margin-top:.55em}
li::before{content:"";position:absolute;left:0;top:.42em;width:.62em;height:.62em;border-radius:50%;background:var(--amber)}
.phone{flex:none;width:var(--pw);height:var(--ph);border-radius:var(--pr);border:var(--pb) solid #2b343a;background:#000;overflow:hidden;box-shadow:0 0 0 1.5px #46525a}
.phone img{width:100%;height:auto;display:block;margin-top:var(--shotY)}
.prods{display:flex;gap:var(--g);margin-top:var(--g2)}
.prod{flex:1;background:var(--ink2);border:1px solid #2b343a;border-top:3px solid var(--amber);border-radius:10px;padding:var(--pp)}
.prod h3{font-family:Unbounded;font-weight:700;font-size:var(--pnS);line-height:1.2}
.prod .pr{white-space:nowrap;font-family:Unbounded;font-weight:800;color:var(--amber);font-size:var(--ppS);margin-top:.5em}
.prod .pr small{font-family:Onest;font-weight:600;font-size:.5em;color:var(--mute)}
.prod .was{font-family:Unbounded;font-weight:700;color:var(--mute);font-size:calc(var(--ppS)*.55);line-height:1;margin-top:.35em;text-decoration:line-through}
.prod .was s,.prod .mo s,.prod .was small{text-decoration:line-through}
.prod .was small{font-family:Onest;font-weight:600;font-size:.78em}
.prod .mo{font-weight:700;font-size:var(--pmS);margin-top:.15em}
.prod .mo s{color:var(--mute);font-weight:600;margin-right:.28em}
.note{text-align:center;color:var(--mute);font-weight:600;font-size:var(--noteS);line-height:1.3;margin-top:.45em}
.prod .d{color:var(--mute);font-weight:500;font-size:var(--pdS);line-height:1.3;margin-top:.5em}
.deal{margin-top:var(--g2);font-weight:700;font-size:var(--dS);text-align:center;line-height:1.35}
.deal b{color:var(--amber)}
.xmas{display:block;background:var(--amber);color:#14110e;border-radius:999px;font-family:Unbounded;font-weight:800;font-size:var(--xS);padding:.6em 1.2em;text-align:center;margin-top:var(--g)}
.foot{margin-top:auto;padding-top:var(--g2);display:flex;align-items:center;gap:var(--g2)}
.qr{flex:none;background:#fff;padding:var(--qp);border-radius:8px;width:var(--qs);height:var(--qs)}
.qr img{width:100%;height:100%;display:block}
.cta{font-family:Unbounded;font-weight:800;font-size:var(--ctaS);line-height:1.2}
.cta span{display:block;color:var(--amber)}
.contact{font-weight:600;font-size:var(--cS);line-height:1.55;color:var(--cream);margin-top:.5em}
.contact i{font-style:normal;color:var(--mute)}
/* letter */
body.letter{--w:816px;--h:1056px;--pad:50px;--logoH:46px;--h1:37px;--subS:16px;--g:12px;--g2:22px;--liS:16px;--pw:250px;--ph:385px;--pr:34px;--pb:7px;--shotY:-96px;
 --pp:14px;--pnS:14px;--ppS:30px;--pmS:15px;--pdS:12.5px;--dS:17px;--xS:19px;--noteS:13px;--qs:150px;--qp:9px;--ctaS:22px;--cS:16px}
body.letter.promo{--pad:46px;--ph:385px;--shotY:-96px;--g2:18px;--pp:12px;--ppS:28px;--pmS:14px;--pdS:12px;--dS:16px;--qs:146px}
.letter h1{margin-top:26px}
/* half */
body.half{--w:528px;--h:816px;--pad:34px;--logoH:34px;--h1:27px;--subS:12px;--g:9px;--g2:16px;--liS:12.5px;--pw:170px;--ph:290px;--pr:26px;--pb:5px;--shotY:-66px;
 --pp:10px;--pnS:10.5px;--ppS:19px;--pmS:11.5px;--pdS:9.5px;--dS:13px;--xS:14px;--noteS:10px;--qs:110px;--qp:7px;--ctaS:16px;--cS:12.5px}
body.half.promo{--pad:28px;--h1:24px;--ph:248px;--shotY:-56px;--g2:11px;--pp:8px;--ppS:16px;--pmS:10.5px;--pdS:8.5px;--dS:11px;--qs:96px;--noteS:9px}
.half h1{margin-top:18px}
/* card */
body.card{--w:336px;--h:192px;--pad:16px;--logoH:20px;--h1:15px;--subS:7.5px;--g:5px;--g2:8px;--liS:7.5px;--pw:70px;--ph:120px;--pr:12px;--pb:3px;--shotY:-27px;--qs:76px;--qp:4px;--ctaS:9px;--cS:8px;--xS:7.5px}
.card .row{display:flex;gap:12px;flex:1;margin-top:8px;align-items:stretch}
.card .l{flex:1;display:flex;flex-direction:column}
.card .r{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px}
.card h1{margin-top:6px}
.card .contact{margin-top:6px;line-height:1.45}
.card .scan{font-family:Unbounded;font-weight:700;font-size:6.5px;color:var(--amber);text-align:center}
.card .xmas{margin-top:6px;padding:.45em .8em;font-size:7px}
body.card.promo{--g:4px;--g2:6px}
body.card.promo .row{margin-top:6px;gap:8px;align-items:center}
body.card.promo .prods{margin-top:0;gap:4px}
body.card.promo .prod{border-radius:6px;padding:4px 4px 5px;border-top-width:2px}
body.card.promo .prod h3{font-size:6.4px}
body.card.promo .prod .was{font-size:5.6px;margin-top:2px}
body.card.promo .prod .pr{font-size:9px;margin-top:1px;white-space:normal;line-height:1.05}
body.card.promo .prod .mo{font-size:6.2px;margin-top:1px}
body.card.promo .prod .d{display:none}
body.card.promo .deal{font-size:6.2px;margin-top:4px;text-align:left;line-height:1.25}
body.card.promo .note{font-size:5.6px;margin-top:2px;text-align:left}
body.card.promo .contact{font-size:6.4px;margin-top:3px;line-height:1.3}
body.card.promo .qr{width:76px;height:76px}
`;

const phone = `<div class="phone"><img src="${SHOT}"></div>`;
const contact = `<div class="contact">403-713-1007<br>hello@bookfront.ca<br>bookfront.ca <i>&middot; Canada</i></div>`;
const benefits = `<ul>
  <li>We build and publish your site for you. Nothing to learn.</li>
  <li>Clients book online, with text confirmations and reminders.</li>
  <li>Simple pricing: one setup fee, then a monthly fee. Cancel anytime.</li>
</ul>`;
const prods = `<div class="prods">
  <div class="prod"><h3>Website</h3><div class="pr">$400 <small>setup</small></div><div class="mo">+ $40/mo</div><div class="d">Your own site: services, hours, photos and reviews.</div></div>
  <div class="prod"><h3>Online booking</h3><div class="pr">$400 <small>setup</small></div><div class="mo">+ $50/mo</div><div class="d">Clients book and reschedule themselves. +$10/mo per extra staff.</div></div>
  <div class="prod"><h3>AI Receptionist</h3><div class="pr">$2,000 <small>setup</small></div><div class="mo">+ $450/mo</div><div class="d">Answers your phone during the hours you choose and books appointments.</div></div>
</div>`;
const xmasProds = `<div class="prods">
  <div class="prod"><h3>Website</h3><div class="was"><s>$400</s></div><div class="pr">$200 <small>setup</small></div><div class="mo"><s>$40</s> $20/mo</div><div class="d">Your own site: services, hours, photos and reviews.</div></div>
  <div class="prod"><h3>Online booking</h3><div class="was"><s>$400</s></div><div class="pr">$200 <small>setup</small></div><div class="mo"><s>$50</s> $25/mo</div><div class="d">Clients book and reschedule themselves. +$10/mo per extra staff.</div></div>
  <div class="prod"><h3>AI Receptionist</h3><div class="was"><s>$2,000</s></div><div class="pr">$1,000 <small>setup</small></div><div class="mo"><s>$450</s> $225/mo</div><div class="d">Answers your phone during the hours you choose and books appointments.</div></div>
</div>`;
const xmasNote = `<div class="note">with CHRISTMAS50, first 12 months, until Dec 31</div>`;
const xmasBoth = `<div class="deal">Website + Booking together: <b>$360 setup + $40.50/mo</b> with CHRISTMAS50</div>`;

function page(kind, xmas) {
  let body;
  if (kind === "card") {
    if (xmas) {
      body = `<img class="logo" src="${LOGO}">
    <div class="row"><div class="l">${xmasProds}${xmasBoth}${xmasNote}<div class="contact">403-713-1007 · hello@bookfront.ca · bookfront.ca</div></div>
    <div class="r"><div class="qr"><img src="${QR}"></div><div class="scan">Scan to get started</div></div></div>`;
    } else {
      body = `<img class="logo" src="${LOGO}">
    <div class="row"><div class="l"><h1>Your website and online booking, set up for you.</h1>${contact}</div>
    <div class="r"><div class="qr"><img src="${QR}"></div><div class="scan">Scan to get started</div></div></div>`;
    }
  } else {
    const lead = `<img class="logo" src="${LOGO}">
    <div class="top"><div class="copy"><h1>Your website and online booking, set up for you.</h1>
    <div class="sub">For salons, barbershops and spas</div>${benefits}</div>${phone}</div>`;
    const labelSize = kind === "letter" ? 13 : 10;
    const labelGap = kind === "letter" ? 26 : 16;
    const label = `<div style="margin-top:${labelGap}px;font-family:Unbounded;font-weight:700;font-size:${labelSize}px;color:var(--mute);letter-spacing:.06em;text-transform:uppercase">${xmas ? "With CHRISTMAS50, CAD" : "Regular prices, CAD"}</div>`;
    const mid = xmas
      ? `${label}${xmasProds}${xmasNote}${xmasBoth}`
      : `${label}${prods}
    <div class="deal"><b>Extra 10% off</b> when you take Website + Booking together.</div>`;
    const foot = `<div class="foot"><div class="qr"><img src="${QR}"></div><div><div class="cta">Scan to get started<span>bookfront.ca/request</span></div>${contact}</div></div>`;
    body = lead + mid + foot;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><title>Bookfront ${kind}</title><style>${css}</style></head><body class="${kind}${xmas ? " promo" : ""}">${body}</body></html>`;
}

const browser = await chromium.launch();
const out = [];
for (const [kind, s] of Object.entries(SIZES)) {
  for (const xmas of [true, false]) {
    const name = `bookfront-${kind}${xmas ? "-christmas" : ""}`;
    const html = page(kind, xmas);
    fs.writeFileSync(path.join(HERE, `${name}.html`), html);
    const pg = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 300 / 96 });
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => document.body.scrollHeight - document.body.clientHeight);
    if (over > 0) console.log("OVERFLOW", name, over, "px");
    await pg.screenshot({ path: path.join(HERE, `${name}.png`) });
    await pg.pdf({ path: path.join(HERE, `${name}.pdf`), width: `${s.inW}in`, height: `${s.inH}in`, printBackground: true, pageRanges: "1" });
    await pg.close();
    out.push(name);
  }
}
await browser.close();
console.log(out.join("\n"));
