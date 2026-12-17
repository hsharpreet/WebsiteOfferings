// Builds the week 1 social JPEGs and the review contact sheet. Local only.
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SRC = 'media/ads/2026-12-meta-lead';
const posts = [
  ['a-1080x1350.png', 'wk1-1217-pm-website-booking.jpg', 1350, 'Thu 17 Dec, 7:00 PM MT'],
  ['b-1080x1350.png', 'wk1-1220-pm-website-from-20.jpg', 1350, 'Sun 20 Dec, 7:00 PM MT'],
  ['a-1080x1080.png', 'wk1-1223-pm-website-booking-square.jpg', 1080, 'Wed 23 Dec, 7:00 PM MT'],
];
const data = (file, type) => `data:image/${type};base64,${readFileSync(file).toString('base64')}`;

mkdirSync('public/social', { recursive: true });
mkdirSync('docs/review', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
let tiles = '';
for (const [from, to, height, label] of posts) {
  const out = `public/social/${to}`;
  await page.setViewportSize({ width: 1080, height });
  await page.setContent(`<body style="margin:0"><img src="${data(`${SRC}/${from}`, 'png')}" width="1080" height="${height}" style="display:block">`);
  await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
  console.log(out, `1080x${height}`, `${statSync(out).size} bytes`);
  tiles += `<figure style="margin:0;width:360px"><img src="${data(out, 'jpeg')}" width="360" style="display:block;height:450px;object-fit:contain"><figcaption style="padding:12px 0">${label}</figcaption></figure>`;
}
await page.setViewportSize({ width: 1160, height: 540 });
await page.setContent(`<body style="margin:0;padding:20px;display:flex;gap:20px;font:20px Arial;text-align:center">${tiles}`);
await page.screenshot({ path: 'docs/review/social-week1-sheet.jpg', type: 'jpeg', quality: 88 });
await browser.close();
