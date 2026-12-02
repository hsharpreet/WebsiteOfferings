#!/usr/bin/env node
/**
 * WEB-085 step 8: draft EN/FR/ES copy for a client site using Claude Haiku.
 *
 *   node scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run] [--force]
 *
 * - Validates the intake with parseIntake() (lib/site/intake.ts).
 * - Builds a grounded prompt from the intake (business type, services, tone, city, languages).
 * - With `--dry-run`: prints the prompt and makes NO API call and NO file writes.
 * - Without `--dry-run`: requires existing `ANTHROPIC_API_KEY` (never printed), unless
 *   `COPY_AI_PROVIDER=deepseek` and `DEEPSEEK_API_KEY` are both set. Checks that the
 *   client file exists and does not contain reviewed copy (unless `--force`), calls Claude Haiku
 *   (`ANTHROPIC_COPY_MODEL` or default `claude-haiku-5-5`, matching `lib/leads/judge.ts`)
 *   or DeepSeek (`deepseek-chat`) when that switch is on. A DeepSeek error or bad JSON falls
 *   back to Claude once. Validates the EN/FR/ES output, and writes a clearly marked `draftCopy`
 *   block into the client file for human review.
 *
 * Uses esbuild (already a devDependency) to load TypeScript from `lib/site`, matching
 * `scripts/new-client.mjs`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function parseArgs(argv) {
  const opts = { file: "", client: "", dryRun: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--client") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) throw new Error("Option --client requires a file path.");
      opts.client = next;
    } else if (a.startsWith("--")) {
      throw new Error(`Unknown option ${a}`);
    } else if (!opts.file) {
      opts.file = a;
    } else {
      throw new Error(`Unexpected argument ${a}`);
    }
  }
  if (!opts.file) {
    throw new Error(
      "Usage: node scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run] [--force]",
    );
  }
  return opts;
}

/** Bundle a TypeScript entry point with esbuild and import it (the `@/` alias maps to repo root). */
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

let cachedModules = null;
async function loadModules() {
  if (!cachedModules) {
    const [intake, draftCopy] = await Promise.all([
      loadTs("lib/site/intake.ts"),
      loadTs("lib/site/draft-copy.ts"),
    ]);
    cachedModules = { parseIntake: intake.parseIntake, ...draftCopy };
  }
  return cachedModules;
}

function displayPath(targetPath) {
  const rel = path.relative(ROOT, targetPath);
  return rel && !rel.startsWith("..") && !path.isAbsolute(rel) ? rel : targetPath;
}

/**
 * Execute the CLI workflow. Accepts injectable `env`, `createClient`, `stdout`, `stderr`, and
 * `now` so tests can exercise the full CLI flow with a mocked Anthropic client and zero network.
 */
export async function runDraftCopy(
  argv,
  {
    env = process.env,
    createClient = (apiKey) => new Anthropic({ apiKey, maxRetries: 1, timeout: 60_000 }),
    stdout = (line) => console.log(line),
    stderr = (line) => console.error(line),
    fetchImpl,
    now,
  } = {},
) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    stderr(err instanceof Error ? err.message : String(err));
    return 1;
  }

  const intakePath = path.resolve(opts.file);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(intakePath, "utf8"));
  } catch (err) {
    stderr(`Cannot read ${opts.file}: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }

  const mods = await loadModules();
  const { intake, problems } = mods.parseIntake(raw);
  if (problems.length > 0) {
    stderr(`The intake is not ready (${problems.length}):`);
    for (const p of problems) stderr(`  - ${p}`);
    return 1;
  }

  const clientPath = opts.client
    ? path.resolve(opts.client)
    : path.join(ROOT, "lib", "clients", `${intake.slug}.ts`);
  const model = mods.resolveCopyModel(env);
  const prompt = mods.buildCopyPrompt(intake);

  if (opts.dryRun) {
    stdout(
      mods.formatDryRunOutput(prompt, {
        slug: intake.slug,
        model,
        clientPath: displayPath(clientPath),
      }),
    );
    return 0;
  }

  const apiKey = typeof env.ANTHROPIC_API_KEY === "string" ? env.ANTHROPIC_API_KEY.trim() : "";
  const deepseekKey = typeof env.DEEPSEEK_API_KEY === "string" ? env.DEEPSEEK_API_KEY.trim() : "";
  const copyProvider = typeof env.COPY_AI_PROVIDER === "string" ? env.COPY_AI_PROVIDER.trim().toLowerCase() : "";
  const deepseekFirst = copyProvider === "deepseek" && Boolean(deepseekKey);
  if (!deepseekFirst && !apiKey) {
    stderr(
      "Missing ANTHROPIC_API_KEY. Set ANTHROPIC_API_KEY in your environment (or use --dry-run to print the prompt without calling the API).",
    );
    return 1;
  }

  if (!fs.existsSync(clientPath)) {
    stderr(
      `Client file not found: ${displayPath(clientPath)}. Run scripts/new-client.mjs ${opts.file} first (or pass --client <path>).`,
    );
    return 1;
  }

  const existingSource = fs.readFileSync(clientPath, "utf8");
  const writable = mods.checkClientFileWritable(existingSource, { force: opts.force });
  if (!writable.ok) {
    stderr(`Refusing to modify ${displayPath(clientPath)}: ${writable.message}`);
    return 1;
  }

  let draft;
  try {
    const client = apiKey ? createClient(apiKey) : undefined;
    draft = await mods.draftCopyForProvider(intake, {
      env,
      client,
      model,
      now,
      fetchImpl,
      log: (line) => stderr(line),
    });
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      stderr(`Anthropic API error (${err.status ?? "unknown"}): ${err.message}`);
    } else if (err instanceof Error) {
      stderr(err.message);
    } else {
      stderr("Draft copy generation failed.");
    }
    return 1;
  }

  const applied = mods.applyDraftCopyToClientFile(existingSource, draft, { force: opts.force });
  if (!applied.ok) {
    stderr(`Refusing to modify ${displayPath(clientPath)}: ${applied.message}`);
    return 1;
  }

  fs.writeFileSync(clientPath, applied.content, "utf8");
  const serviceCount = Object.keys(draft.locales.en.serviceBlurbs).length;
  stdout(
    `${applied.replaced ? "Replaced" : "Wrote"} draftCopy block in ${displayPath(clientPath)} (EN/FR/ES, ${serviceCount} service blurbs each, model ${draft.model}).`,
  );
  stdout("Next: review the draftCopy block, copy approved wording into the site, and remove draftCopy before setting indexable: true.");
  return 0;
}

const isDirectRun =
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isDirectRun) {
  runDraftCopy(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (err) => {
      console.error(err instanceof Error ? err.message : "Unexpected error.");
      process.exitCode = 1;
    },
  );
}
