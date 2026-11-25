#!/usr/bin/env node
/**
 * recheck-leads: one-off clean-up for WEB-073. Checks again every saved lead whose website was
 * labelled "no website", "broken", "booking app/social only" or "could not read", so old wrong
 * labels are replaced by the fixed check. Status, notes and follow-up dates are not touched.
 *
 * It calls the app's own cron endpoint in batches of 20 (each business may use one small Claude call),
 * so it needs the app running with CRON_SECRET set. It honours the /leads pause switch.
 * NOT run automatically. Run it yourself, on purpose, when you are ready to spend that:
 *
 *   APP_URL=https://bookfront.ca CRON_SECRET=... node scripts/recheck-leads.mjs
 *   add --dry to only show the first batch size and stop
 *
 * Ctrl+C is safe: run again and it starts over, and already-fixed rows are simply checked once more.
 */
const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
const secret = process.env.CRON_SECRET;
if (!secret) {
  console.error("Set CRON_SECRET (never paste it into a file).");
  process.exit(1);
}
if (process.argv.includes("--dry")) {
  console.log(`Would call ${base}/api/cron/leads?recheck=20 repeatedly until no more rows. Nothing sent.`);
  process.exit(0);
}

let after = "";
let checked = 0;
let changed = 0;
for (;;) {
  const url = `${base}/api/cron/leads?recheck=20${after ? `&after=${after}` : ""}`;
  const res = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${secret}` } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.paused) {
    console.error(json.paused ? "The /leads job is paused: unpause it first." : `Stopped: HTTP ${res.status} ${json.error ?? ""}`);
    process.exit(1);
  }
  checked += json.checked;
  changed += json.changed;
  console.log(`checked ${checked}, labels changed ${changed}`);
  if (json.done) break;
  after = json.last;
}
console.log("Done.");
