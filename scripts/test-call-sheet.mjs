#!/usr/bin/env node
/**
 * WEB-085 step 22: print the ten test calls for one shop.
 *
 *   node scripts/test-call-sheet.mjs <slug> [--intake file.json] [--out file.md]
 *
 * Reads the intake JSON whose slug matches, or lib/clients/<slug>.ts when no intake is found.
 * Prints the sheet. Writes a file only when --out is set. No phone call, no network, no secrets.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function loadTs(entry) {
  const result = await build({
    entryPoints: [path.join(ROOT, entry)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    target: "node20",
    logLevel: "silent",
    alias: { "@": ROOT },
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
}

function outAllowed(dest) {
  const base = path.basename(dest);
  if (base === ".env" || base.startsWith(".env")) return false;
  const rel = path.relative(ROOT, dest);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function walkJson(dir, out, depth) {
  if (depth > 3 || !fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.name.startsWith(".")) continue;
    const full = path.join(dir, name.name);
    if (name.isDirectory()) walkJson(full, out, depth + 1);
    else if (name.name.endsWith(".json")) out.push(full);
  }
}

function displayPath(file) {
  const rel = path.relative(ROOT, path.resolve(file));
  const shown = rel.startsWith("..") || path.isAbsolute(rel) ? path.resolve(file) : rel;
  return shown.split(path.sep).join("/");
}

function readJson(file) {
  const stat = fs.statSync(file);
  if (stat.size > 1_000_000) throw new Error(`Intake file is too large: ${file}`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

async function loadClient(slug) {
  const rel = path.join("lib", "clients", `${slug}.ts`);
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  const mod = await loadTs(rel);
  const site = Object.values(mod).find((value) => value && typeof value === "object" && value.slug === slug && value.content);
  return site ?? null;
}

async function main() {
  const [sheetMod, intakeMod] = await Promise.all([
    loadTs("lib/site/test-call-sheet.ts"),
    loadTs("lib/site/intake.ts"),
  ]);
  let opts;
  try {
    opts = sheetMod.parseTestCallArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Bad arguments");
    process.exit(1);
  }

  let shop;
  if (opts.intake) {
    const file = path.resolve(opts.intake);
    let raw;
    try {
      raw = readJson(file);
    } catch (err) {
      console.error(err instanceof Error ? err.message : "Could not read the intake file");
      process.exit(1);
    }
    const { intake, problems } = intakeMod.parseIntake(raw);
    if (intake.slug !== opts.slug) {
      console.error(`That intake is for ${intake.slug || "a shop with no name"}, not ${opts.slug}.`);
      process.exit(1);
    }
    shop = sheetMod.factsFromIntake(intake, displayPath(file), problems);
  } else {
    const files = [];
    walkJson(path.join(ROOT, "docs", "playbook"), files, 0);
    let match = null;
    for (const file of files) {
      let raw;
      try {
        raw = readJson(file);
      } catch {
        continue;
      }
      const { intake, problems } = intakeMod.parseIntake(raw);
      if (intake.slug === opts.slug && intake.businessName) {
        match = { file, intake, problems };
        break;
      }
    }
    if (match) {
      shop = sheetMod.factsFromIntake(match.intake, displayPath(match.file), match.problems);
    } else {
      const site = await loadClient(opts.slug);
      if (!site) {
        console.error(
          `No shop file for ${opts.slug}. Add lib/clients/${opts.slug}.ts or an intake JSON whose slug is ${opts.slug}.`,
        );
        process.exit(1);
      }
      shop = sheetMod.factsFromTenant(site, `lib/clients/${opts.slug}.ts`);
    }
  }

  if (shop.gaps.length > 0) {
    console.error("Gaps (the sheet was still printed; do not invent the missing facts):");
    for (const gap of shop.gaps) console.error(`- ${gap}`);
  }

  const markdown = sheetMod.buildTestCallSheet(shop);
  process.stdout.write(markdown);

  if (!opts.out) return;
  const dest = path.resolve(ROOT, opts.out);
  if (!outAllowed(dest)) {
    console.error("Refusing to write outside this project or over an env file.");
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, markdown);
  console.error(`Wrote ${displayPath(dest)}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Failed");
  process.exit(1);
});
