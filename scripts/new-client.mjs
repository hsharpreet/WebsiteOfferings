#!/usr/bin/env node
/**
 * WEB-085 step 5 + 6: new-client generator.
 *
 *   node scripts/new-client.mjs <intake.json> [--force] [--out <dir>] [--public <dir>] [--assets <dir>] [--no-assets]
 *
 * - Validates the intake with parseIntake() (lib/site/intake.ts) and stops on problems.
 * - Writes lib/clients/<slug>.ts (a TenantSite). Refuses to overwrite unless --force.
 * - Copies the logo and photos named in the intake from the intake's folder (or --assets) into
 *   public/clients/<slug>/ and makes sized web images when `sharp` is installed (no new dependency:
 *   without it the originals are copied and a note is printed).
 * - Prints the two lines to add to lib/site/get-site.ts. It never edits that file.
 *
 * It uses esbuild (already a devDependency) to run the TypeScript in lib/site, the same way
 * scripts/build-preview.mjs does. No network, no paid API.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const opts = { file: "", force: false, out: path.join(ROOT, "lib", "clients"), publicDir: path.join(ROOT, "public", "clients"), assets: "", noAssets: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--force") opts.force = true;
    else if (a === "--no-assets") opts.noAssets = true;
    else if (a === "--out") opts.out = path.resolve(argv[++i] ?? "");
    else if (a === "--public") opts.publicDir = path.resolve(argv[++i] ?? "");
    else if (a === "--assets") opts.assets = path.resolve(argv[++i] ?? "");
    else if (a.startsWith("--")) throw new Error(`Unknown option ${a}`);
    else if (!opts.file) opts.file = a;
    else throw new Error(`Unexpected argument ${a}`);
  }
  if (!opts.file) throw new Error("Usage: node scripts/new-client.mjs <intake.json> [--force] [--out <dir>] [--public <dir>] [--assets <dir>] [--no-assets]");
  return opts;
}

/** Bundle the TypeScript entry points with esbuild and import the result (the `@/` alias maps to the repo root). */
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

async function loadModules() {
  const intake = await loadTs("lib/site/intake.ts");
  const client = await loadTs("lib/site/build-client.ts");
  return { parseIntake: intake.parseIntake, ...client };
}

async function trySharp() {
  try {
    const mod = await import("sharp");
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

/** Resolve an intake file name inside the source folder; refuses anything that escapes it. */
function inside(dir, name) {
  const full = path.resolve(dir, name);
  const rel = path.relative(dir, full);
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return full;
}

async function copyAssets({ slug, assets, srcDir, publicDir }) {
  const notes = [];
  const target = path.join(publicDir, slug);
  const wanted = [assets.logo, ...assets.photos].filter(Boolean);
  if (wanted.length === 0) return ["No logo or photos in the intake: the site uses a text wordmark."];
  fs.mkdirSync(target, { recursive: true });
  const sharp = await trySharp();
  if (!sharp) notes.push("sharp is not installed: images were copied as they are. Resize them by hand or install sharp for this run only.");

  if (assets.logo) {
    const src = inside(srcDir, assets.logo);
    if (!src || !fs.existsSync(src)) notes.push(`Logo not found: ${assets.logo}`);
    else {
      const ext = path.extname(src).toLowerCase() || ".png";
      fs.copyFileSync(src, path.join(target, `logo${ext}`));
      notes.push(`public/clients/${slug}/logo${ext}`);
    }
  }
  let n = 0;
  for (const photo of assets.photos) {
    const src = inside(srcDir, photo);
    if (!src || !fs.existsSync(src)) {
      notes.push(`Photo not found: ${photo}`);
      continue;
    }
    n += 1;
    if (sharp) {
      // Two sizes: 1280 wide for the hero and gallery, 640 wide for phones and thumbnails.
      await sharp(src).rotate().resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(target, `photo-${n}.webp`));
      await sharp(src).rotate().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(target, `photo-${n}-640.webp`));
      notes.push(`public/clients/${slug}/photo-${n}.webp (+ -640)`);
    } else {
      const ext = path.extname(src).toLowerCase() || ".jpg";
      fs.copyFileSync(src, path.join(target, `photo-${n}${ext}`));
      notes.push(`public/clients/${slug}/photo-${n}${ext}`);
    }
  }
  return notes;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const intakePath = path.resolve(opts.file);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(intakePath, "utf8"));
  } catch (err) {
    throw new Error(`Cannot read ${opts.file}: ${err instanceof Error ? err.message : err}`);
  }

  const { parseIntake, buildClient, renderClientFile, registryLines } = await loadModules();
  const { intake, problems } = parseIntake(raw);
  if (problems.length > 0) {
    console.error(`The intake is not ready (${problems.length}):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exitCode = 1;
    return;
  }

  const built = buildClient(intake);
  const file = path.join(opts.out, `${built.site.slug}.ts`);
  if (fs.existsSync(file) && !opts.force) {
    console.error(`Refusing to overwrite ${path.relative(ROOT, file)}. Use --force to replace it.`);
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(opts.out, { recursive: true });
  fs.writeFileSync(file, renderClientFile(built), "utf8");
  console.log(`Wrote ${path.relative(ROOT, file)} (${built.site.simple ? "simple" : "animated"} look, palette ${built.site.palette}).`);

  if (!opts.noAssets) {
    const notes = await copyAssets({
      slug: built.site.slug,
      assets: built.assets,
      srcDir: opts.assets || path.dirname(intakePath),
      publicDir: opts.publicDir,
    });
    console.log("Assets:");
    for (const n of notes) console.log(`  ${n}`);
  }

  const [importLine, entryLine] = registryLines(built);
  console.log("\nAdd these two lines to lib/site/get-site.ts:");
  console.log(`  1. at the top:            ${importLine}`);
  console.log(`  2. in CLIENT_TENANTS:     ${entryLine.trim()}`);
  console.log("\nNext: review the DRAFT copy, run scripts/draft-copy.mjs (step 8), check at 380 px. Set indexable: true only at go-live.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
