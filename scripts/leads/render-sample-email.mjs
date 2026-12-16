/**
 * Writes docs/review/lead-email-sample.html: the /leads info email for a made-up shop, AI only and
 * both interests, with the footer the sender adds. Sends nothing. Needs Node 22.18 or newer.
 *   node scripts/leads/render-sample-email.mjs
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

// The app's imports use "@/..." with no file extension; point them at the .ts files.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const file = join(root, `${specifier.slice(2)}.ts`);
      if (existsSync(file)) return next(pathToFileURL(file).href, context);
    }
    return next(specifier, context);
  },
});

const { sampleLeadEmail } = await import("@/lib/leads/info-email");
const { appendEmailFooterHtml } = await import("@/lib/email");
const { escapeHtml } = await import("@/lib/leads/lead-email-html");

const shop = { name: "Royal Fades", category: "barbershop", city: "Calgary", rating: 4.7, review_count: 86 };
const variants = [
  ["AI receptionist only", ["ai"]],
  ["Website and AI receptionist", ["website", "ai"]],
];

const bodyStart = (html) => html.indexOf(">", html.indexOf("<body")) + 1;
let head = "";
const sections = variants.map(([title, interests]) => {
  const email = sampleLeadEmail(shop, interests);
  const full = appendEmailFooterHtml(email.html);
  head ||= full.slice(0, bodyStart(full)).replace(/<title>[^<]*<\/title>/, "<title>Lead email sample</title>");
  const label = `<p style="max-width:600px;margin:24px auto 8px;font-size:14px;color:#14110e"><strong>${title}</strong><br>Subject: ${escapeHtml(email.subject)}</p>`;
  return label + full.slice(bodyStart(full), full.lastIndexOf("</body>"));
});

const out = join(root, "docs/review/lead-email-sample.html");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${head}${sections.join("")}</body></html>\n`);
console.log(`Wrote ${out}`);
