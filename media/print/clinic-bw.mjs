// Black-and-white, toner-friendly Letter leave-behind for clinics (owner meeting, Chestermere clinic, 21 Dec 2026).
// Claims and prices copied from bookfront.ca/pricing (checked 2026-12-20). Run from repo root: node media/print/clinic-bw.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const uri = (p, mime) => `data:${mime};base64,${fs.readFileSync(path.resolve(ROOT, p)).toString("base64")}`;
const FONT_U = uri("media/ad-vertical/assets/fonts/unbounded.woff2", "font/woff2");
const FONT_O = uri("media/ad-vertical/assets/fonts/onest.woff2", "font/woff2");
const LOGO = uri("public/brand/bookfront-logo-light-bg.png", "image/png");
const QR_DEMO = uri("media/print/qr-demo.png", "image/png");
const QR_PRICE = uri("media/print/qr-home.png", "image/png");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Unbounded;src:url(${FONT_U}) format("woff2");font-weight:200 900}
@font-face{font-family:Onest;src:url(${FONT_O}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:816px;height:1056px}
body{background:#fff;color:#000;font-family:Onest,sans-serif;padding:54px 60px;display:flex;flex-direction:column}
.logo{height:42px;width:auto;align-self:flex-start}
h1{font-family:Unbounded;font-weight:800;font-size:38px;line-height:1.15;letter-spacing:-.02em;margin-top:34px}
.sub{font-size:19px;font-weight:600;margin-top:12px;color:#222}
ul{list-style:none;margin-top:26px}
li{font-size:18px;font-weight:600;line-height:1.35;padding-left:30px;position:relative;margin-top:11px}
li::before{content:"✓";position:absolute;left:0;top:0;font-weight:800}
.box{border:3px solid #000;border-radius:12px;padding:20px 24px;margin-top:30px}
.box h2{font-family:Unbounded;font-weight:700;font-size:20px}
.row{display:flex;justify-content:space-between;align-items:baseline;margin-top:12px;font-size:17px;gap:16px}
.row b{font-family:Unbounded;font-weight:800;font-size:20px;white-space:nowrap}
.row>span:last-child{flex:none;text-align:right}
.row s{white-space:nowrap;color:#555;font-weight:600;margin-right:6px;font-family:Onest;font-size:15px}
.small{font-size:13px;color:#333;margin-top:12px;line-height:1.4}
.code{display:inline-block;border:2px dashed #000;border-radius:6px;padding:2px 8px;font-family:Unbounded;font-weight:700;font-size:14px}
.foot{margin-top:auto;display:flex;gap:26px;align-items:center}
.qr{text-align:center;font-size:13px;font-weight:700}
.qr img{width:118px;height:118px;display:block;margin-bottom:6px;image-rendering:pixelated}
.contact{margin-left:auto;text-align:right;font-size:17px;line-height:1.6;font-weight:600}
.contact .big{font-family:Unbounded;font-weight:800;font-size:22px}
</style></head><body>
<img class="logo" src="${LOGO}">
<h1>Online booking and text reminders for your clinic.</h1>
<p class="sub">We set it up and run it for you.</p>
<ul>
<li>Patients book and reschedule online themselves.</li>
<li>They get a text confirmation and text reminders.</li>
<li>We build it, host it and keep it secure. Nothing for you to learn.</li>
<li>Live in 5 to 10 business days.</li>
<li>Cancel anytime. Full refund in the first 7 days.</li>
</ul>
<div class="box">
<h2>Prices (CAD, before GST)</h2>
<div class="row"><span>Online booking: setup</span><span><s>$400</s><b>$200</b></span></div>
<div class="row"><span>Online booking: monthly (500 texts/mo included)</span><span><s>$50</s><b>$25/mo</b></span></div>
<div class="row"><span>Booking + your own website, together</span><span><s>$800 + $90/mo</s><b>$360 + $40.50/mo</b></span></div>
<div class="row"><span>AI Receptionist: answers calls on the hours you choose and books</span><span><s>$2,000 + $450/mo</s><b>$1,000 + $225/mo</b></span></div>
<p class="small">Sale prices with code <span class="code">CHRISTMAS50</span>: 50% off setup and the first 12 monthly payments, cancel anytime. Ends Dec 31, 2026 or after the first 100 businesses.</p>
</div>
<div class="foot">
<div class="qr"><img src="${QR_DEMO}">Try a live demo</div>
<div class="qr"><img src="${QR_PRICE}">Prices and details</div>
<div class="contact"><div class="big">bookfront.ca</div>403-713-1007<br>hello@bookfront.ca</div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 300 / 96 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const out = path.join(HERE, "bookfront-clinic-bw");
await page.pdf({ path: out + ".pdf", width: "8.5in", height: "11in", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await page.screenshot({ path: out + ".png" });
await browser.close();
console.log("wrote", out + ".pdf/.png");
