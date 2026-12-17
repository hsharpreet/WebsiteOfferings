// Captures live bookfront.ca screenshots (cookie banner dismissed) for the week 2 social posts. Local only.
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const pages = { home: '/', pricing: '/pricing', services: '/services', demos: '/demos', ai: '/ai-receptionist' };
mkdirSync('media/social-wk2/shots', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2.5 });
const shot = async (key) => {
  await page.waitForTimeout(800);
  await page.screenshot({ path: `media/social-wk2/shots/${key}.png`, fullPage: true });
};
for (const [key, url] of Object.entries(pages)) {
  await page.goto('https://bookfront.ca' + url, { waitUntil: 'networkidle' });
  const essential = page.getByRole('button', { name: 'Essential only' });
  if (await essential.count()) await essential.click();
  await shot(key);
}
// A demo shop and its booking page.
for (const [key, url] of Object.entries({ book: '/book/royal-fades', northline: '/s/northline' })) {
  await page.goto('https://bookfront.ca' + url, { waitUntil: 'networkidle' });
  const essential = page.getByRole('button', { name: 'Essential only' });
  if (await essential.count()) await essential.click();
  await shot(key);
}
await browser.close();
