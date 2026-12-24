// Builds the 8 week 2 social JPEGs from live bookfront.ca screenshots, plus the review contact sheet. Local only.
// Run: node scripts/social/week2-media.mjs
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

// [file, page, text to scroll to, headline, sub line, tag, slot label]
export const posts = [
  ['ny-50ny2027', '/', '50NY2027', '50% off setup and your first 12 monthly payments.', 'Code 50NY2027. From $20/mo, then $40/mo. Ends Jan 31, 2027 (first 100 businesses).', 'NEW YEAR OFFER · 50NY2027', 'any'],
];
const _old = [
  ['wk2-1218-am-online-booking', '/book/royal-fades', 'Services', 'Clients pick a service, a person and a time.', 'Online booking, set up for you. Booking in under a minute.', 'ONLINE BOOKING', 'Fri 18 Dec, 8:30 AM'],
  ['wk2-1218-pm-text-reminders', '/services', 'Reminder texts and emails', 'Reminder texts, sent for you.', 'A confirmation, a reminder the day before and another the morning of.', 'TEXT REMINDERS', 'Fri 18 Dec, 7:00 PM'],
  ['wk2-1219-am-custom-website', '/s/paws-pantry', null, 'A custom website, built for you.', 'Not a WordPress or drag-and-drop template. Fast on phones.', 'THE CUSTOM WEBSITE', 'Sat 19 Dec, 8:30 AM'],
  ['wk2-1219-pm-we-run-it', '/services', 'Every month, we take care of', 'We set it up. We keep it running.', 'Hosting, security updates and backups, handled for you.', 'DONE FOR YOU', 'Sat 19 Dec, 7:00 PM'],
  ['wk2-1220-am-see-examples', '/demos', null, 'See real examples.', 'Each one is a working website built for a different kind of business.', 'THE DEMOS PAGE', 'Sun 20 Dec, 8:30 AM'],
  ['wk2-1221-am-christmas50', '/', 'CHRISTMAS50', '50% off setup and your first 12 monthly payments.', 'Code CHRISTMAS50. From $20/mo, then $40/mo. Ends Dec 31, 2026 (first 100 businesses).', 'CHRISTMAS50', 'Mon 21 Dec, 8:30 AM'],
  ['wk2-1221-pm-ai-backup', '/ai-receptionist', 'When it helps', 'Backup phone support, in the hours you choose.', 'Up to 2 calls at once. It always says it is an automated assistant.', 'AI RECEPTIONIST', 'Mon 21 Dec, 7:00 PM'],
  ['wk2-1222-am-how-it-works', '/services', 'When it will be ready', 'How it works: we build it, a person checks it.', 'Website live in 5 to 10 business days from the day we have your details.', 'HOW IT WORKS', 'Tue 22 Dec, 8:30 AM'],
];

const b64 = (file, type) => `data:image/${type};base64,${readFileSync(file).toString('base64')}`;
mkdirSync('media/social-ny/crops', { recursive: true });

const browser = await chromium.launch();
const shotPage = await browser.newPage({ viewport: { width: 430, height: 760 }, deviceScaleFactor: 2.5 });
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
const sizes = [];
let tiles = '';
for (const [name, url, text, head, sub, tag, label] of posts) {
  await shotPage.goto('https://bookfront.ca' + url, { waitUntil: 'networkidle' });
  const essential = shotPage.getByRole('button', { name: 'Essential only' });
  if (await essential.count()) await essential.click();
  if (text) {
    const el = shotPage.getByText(text, { exact: true }).first();
    for (let i = 0; i < 3; i++) {
      await el.evaluate((n) => n.scrollIntoView({ block: 'start' }));
      await shotPage.waitForTimeout(700);
    }
    await shotPage.evaluate(() => {
      for (const n of document.querySelectorAll('body *')) {
        const pos = getComputedStyle(n).position;
        if (pos === 'fixed' || pos === 'sticky') n.style.visibility = 'hidden';
      }
      window.scrollBy(0, -16);
    });
  }
  await shotPage.waitForTimeout(900);
  const crop = `media/social-ny/crops/${name}.png`;
  await shotPage.screenshot({ path: crop });

  const html = `<body style="margin:0;width:1080px;height:1350px;background:#0f1418;position:relative;overflow:hidden;font-family:'Segoe UI',Arial,sans-serif;color:#f5f0e6">
<div style="position:absolute;left:0;top:0;width:1080px;height:12px;background:#f0a400"></div>
<div style="position:absolute;left:70px;top:70px;font:700 26px 'Courier New',monospace;letter-spacing:3px;color:#f0a400">${tag}</div>
<div style="position:absolute;left:70px;top:120px;width:940px;font-weight:800;font-size:76px;line-height:1.05;letter-spacing:-1px">${head}</div>
<div style="position:absolute;left:70px;top:392px;width:900px;font-size:34px;line-height:1.3;color:#cfc9bd">${sub}</div>
<div style="position:absolute;left:190px;top:530px;width:700px;height:900px;border:8px solid #2a323a;border-radius:46px;overflow:hidden;background:#fff"><img src="${b64(crop, 'png')}" width="684" style="display:block"></div>
<div style="position:absolute;left:0;bottom:0;width:1080px;height:150px;background:linear-gradient(transparent,#0f1418 55%);"></div>
<div style="position:absolute;left:0;bottom:36px;width:1080px;text-align:center;font-weight:800;font-size:44px;color:#f0a400;letter-spacing:1px">bookfront.ca</div>`;
  await page.setContent(html);
  const out = `media/social-ny/${name}.jpg`;
  let q = 88;
  for (;;) {
    await page.screenshot({ path: out, type: 'jpeg', quality: q });
    if (statSync(out).size < 290000 || q <= 50) break;
    q -= 6;
  }
  sizes.push(`${out} 1080x1350 ${statSync(out).size} bytes (q${q})`);
  tiles += `<figure style="margin:0;width:270px"><img src="${b64(out, 'jpeg')}" width="270" style="display:block"><figcaption style="padding:6px 0;font-size:14px">${label} MT</figcaption></figure>`;
}
console.log(sizes.join('\n'));
await page.setViewportSize({ width: 1160, height: 1250 });
await page.setContent(`<body style="margin:0;padding:20px;display:flex;flex-wrap:wrap;gap:20px;font-family:Arial;background:#fff;text-align:center">${tiles}`);
await page.screenshot({ path: 'media/social-ny/sheet.jpg', type: 'jpeg', quality: 88 });
await browser.close();
writeFileSync('media/social-ny/sizes.txt', sizes.join('\n'));
