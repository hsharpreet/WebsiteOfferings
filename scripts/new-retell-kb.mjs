#!/usr/bin/env node
/**
 * WEB-085 step 19: write a Retell prompt and knowledge base from an intake file.
 *
 *   node scripts/new-retell-kb.mjs <intake.json> [--out file] [--stdout]
 *
 * Prints the markdown. Without --stdout, also writes docs/playbook/generated/<slug>-retell-kb.md
 * (that folder is gitignored). No Retell API call, no network, no secrets.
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

async function main() {
  const [intakeMod, kbMod] = await Promise.all([loadTs("lib/site/intake.ts"), loadTs("lib/retell/kb.ts")]);
  let opts;
  try {
    opts = kbMod.parseRetellKbArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Bad arguments");
    process.exit(1);
  }

  const file = path.resolve(opts.file);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Could not read the intake file");
    process.exit(1);
  }

  const { intake, problems } = intakeMod.parseIntake(raw);
  if (!intake.businessName) {
    console.error("Add a business name. Nothing was written.");
    process.exit(1);
  }

  const markdown = kbMod.buildRetellKb(intake);
  if (problems.length > 0) {
    console.error("Intake gaps (the knowledge base was still written; do not invent the missing facts):");
    for (const problem of problems) console.error(`- ${problem}`);
  }
  process.stdout.write(markdown);

  if (opts.stdoutOnly) return;

  const dest = path.resolve(ROOT, opts.out || kbMod.defaultRetellKbPath(intake.slug));
  if (!outAllowed(dest)) {
    console.error("Refusing to write outside this project or over an env file.");
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, markdown);
  console.error(`Wrote ${path.relative(ROOT, dest)}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Failed");
  process.exit(1);
});
