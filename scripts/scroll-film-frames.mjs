#!/usr/bin/env node
/**
 * Convert an MP4 clip (or pre-rendered PNG sequence) into Bookfront ScrollFilm
 * desktop & phone WebP frame sets via ffmpeg, then verify size budgets.
 *
 * Budgets (WEB-099 / docs/research/2026-11-30-scroll-animated-sites.md):
 *   - Phone set:    <= 1.5 MB (1,572,864 bytes)
 *   - Desktop set:  <= 3.0 MB (3,145,728 bytes)
 *   - First frame:  <= 60 KB  (61,440 bytes) in both sets
 *
 * Examples:
 *   node scripts/scroll-film-frames.mjs clip.mp4 --out public/demo/scroll-film
 *   node scripts/scroll-film-frames.mjs --desktop-seq tmp/d/frame_%03d.png --phone-seq tmp/p/frame_%03d.png --out public/demo/scroll-film
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BUDGET_PHONE_BYTES = Math.floor(1.5 * 1024 * 1024);
const BUDGET_DESKTOP_BYTES = Math.floor(3.0 * 1024 * 1024);
const BUDGET_FIRST_FRAME_BYTES = 60 * 1024;

function usage() {
  console.log(`Usage:
  node scripts/scroll-film-frames.mjs <input.mp4> --out <outDir> [options]
  node scripts/scroll-film-frames.mjs --desktop-seq <pattern> --phone-seq <pattern> --out <outDir> [options]

Options:
  --out <dir>            Output directory (creates desktop/ and phone/ subfolders) [required]
  --frames <n>           Target frame count when slicing an MP4 (default: 60)
  --desktop-width <px>   Desktop WebP width for MP4 input (default: 1280)
  --phone-size <WxH>     Phone WebP WxH crop for MP4 input (default: 540x720)
  --desktop-q <0-100>    Desktop WebP quality (default: 75)
  --phone-q <0-100>      Phone WebP quality (default: 74)
  --desktop-seq <pat>    Pre-rendered desktop image sequence pattern (e.g. dir/frame_%03d.png)
  --phone-seq <pat>      Pre-rendered phone image sequence pattern (e.g. dir/frame_%03d.png)
  --allow-over-budget    Exit 0 even if a size budget is exceeded`);
}

function parseArgs(argv) {
  const opts = {
    input: null,
    out: null,
    frames: 60,
    desktopWidth: 1280,
    phoneWidth: 540,
    phoneHeight: 720,
    desktopQ: 75,
    phoneQ: 74,
    desktopSeq: null,
    phoneSeq: null,
    allowOverBudget: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      usage();
      process.exit(0);
    } else if (a === "--out") {
      opts.out = argv[++i];
    } else if (a === "--frames") {
      opts.frames = Number(argv[++i]);
    } else if (a === "--desktop-width") {
      opts.desktopWidth = Number(argv[++i]);
    } else if (a === "--phone-size") {
      const [w, h] = String(argv[++i]).split("x").map(Number);
      opts.phoneWidth = w;
      opts.phoneHeight = h;
    } else if (a === "--desktop-q") {
      opts.desktopQ = Number(argv[++i]);
    } else if (a === "--phone-q") {
      opts.phoneQ = Number(argv[++i]);
    } else if (a === "--desktop-seq") {
      opts.desktopSeq = argv[++i];
    } else if (a === "--phone-seq") {
      opts.phoneSeq = argv[++i];
    } else if (a === "--allow-over-budget") {
      opts.allowOverBudget = true;
    } else if (!a.startsWith("-") && !opts.input) {
      opts.input = a;
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }

  if (!opts.out) throw new Error("--out <dir> is required.");
  if (!opts.input && !(opts.desktopSeq && opts.phoneSeq)) {
    throw new Error("Provide either <input.mp4> or both --desktop-seq and --phone-seq.");
  }
  return opts;
}

function runFfmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: "inherit",
  });
}

function probeDurationSeconds(inputPath) {
  const out = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      inputPath,
    ],
    { encoding: "utf8" }
  ).trim();
  const secs = Number(out);
  if (!Number.isFinite(secs) || secs <= 0) {
    throw new Error(`Could not probe duration for ${inputPath} (got "${out}")`);
  }
  return secs;
}

function cleanWebpDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    if (name.endsWith(".webp")) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

function measureDir(dir) {
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^frame_\d+\.webp$/.test(f))
    .sort();
  let totalBytes = 0;
  let maxFrameBytes = 0;
  let firstFrameBytes = 0;
  for (let i = 0; i < files.length; i++) {
    const size = fs.statSync(path.join(dir, files[i])).size;
    totalBytes += size;
    if (size > maxFrameBytes) maxFrameBytes = size;
    if (i === 0) firstFrameBytes = size;
  }
  return {
    count: files.length,
    totalBytes,
    firstFrameBytes,
    maxFrameBytes,
    avgBytes: files.length ? Math.round(totalBytes / files.length) : 0,
  };
}

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function fmtMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const desktopDir = path.join(opts.out, "desktop");
  const phoneDir = path.join(opts.out, "phone");
  cleanWebpDir(desktopDir);
  cleanWebpDir(phoneDir);

  if (opts.desktopSeq && opts.phoneSeq) {
    console.log(`Converting pre-rendered sequences to WebP (desktop q=${opts.desktopQ}, phone q=${opts.phoneQ})...`);
    runFfmpeg([
      "-i",
      opts.desktopSeq,
      "-c:v",
      "libwebp",
      "-quality",
      String(opts.desktopQ),
      "-compression_level",
      "6",
      "-preset",
      "photo",
      path.join(desktopDir, "frame_%03d.webp"),
    ]);
    runFfmpeg([
      "-i",
      opts.phoneSeq,
      "-c:v",
      "libwebp",
      "-quality",
      String(opts.phoneQ),
      "-compression_level",
      "6",
      "-preset",
      "photo",
      path.join(phoneDir, "frame_%03d.webp"),
    ]);
  } else {
    const duration = probeDurationSeconds(opts.input);
    const fps = opts.frames / duration;
    console.log(
      `Slicing ${opts.input} (${duration.toFixed(2)} s) at ${fps.toFixed(3)} fps (~${opts.frames} frames)...`
    );

    runFfmpeg([
      "-i",
      opts.input,
      "-vf",
      `fps=${fps.toFixed(5)},scale=${opts.desktopWidth}:-2:flags=lanczos`,
      "-frames:v",
      String(opts.frames),
      "-c:v",
      "libwebp",
      "-quality",
      String(opts.desktopQ),
      "-compression_level",
      "6",
      "-preset",
      "photo",
      path.join(desktopDir, "frame_%03d.webp"),
    ]);

    runFfmpeg([
      "-i",
      opts.input,
      "-vf",
      `fps=${fps.toFixed(5)},scale=${opts.phoneWidth}:${opts.phoneHeight}:force_original_aspect_ratio=increase:flags=lanczos,crop=${opts.phoneWidth}:${opts.phoneHeight}`,
      "-frames:v",
      String(opts.frames),
      "-c:v",
      "libwebp",
      "-quality",
      String(opts.phoneQ),
      "-compression_level",
      "6",
      "-preset",
      "photo",
      path.join(phoneDir, "frame_%03d.webp"),
    ]);
  }

  const desktop = measureDir(desktopDir);
  const phone = measureDir(phoneDir);

  const checks = [
    {
      label: "Phone set total",
      actual: fmtMb(phone.totalBytes),
      limit: "1.50 MB",
      ok: phone.totalBytes <= BUDGET_PHONE_BYTES,
    },
    {
      label: "Desktop set total",
      actual: fmtMb(desktop.totalBytes),
      limit: "3.00 MB",
      ok: desktop.totalBytes <= BUDGET_DESKTOP_BYTES,
    },
    {
      label: "Phone first frame",
      actual: fmtKb(phone.firstFrameBytes),
      limit: "60.0 KB",
      ok: phone.firstFrameBytes <= BUDGET_FIRST_FRAME_BYTES,
    },
    {
      label: "Desktop first frame",
      actual: fmtKb(desktop.firstFrameBytes),
      limit: "60.0 KB",
      ok: desktop.firstFrameBytes <= BUDGET_FIRST_FRAME_BYTES,
    },
  ];

  console.log("\n=== ScrollFilm Frame Budget Report ===");
  console.log(
    `Desktop: ${desktop.count} frames | total ${fmtMb(desktop.totalBytes)} (${desktop.totalBytes} B) | frame 1 ${fmtKb(desktop.firstFrameBytes)} | avg ${fmtKb(desktop.avgBytes)} | max ${fmtKb(desktop.maxFrameBytes)}`
  );
  console.log(
    `Phone:   ${phone.count} frames | total ${fmtMb(phone.totalBytes)} (${phone.totalBytes} B) | frame 1 ${fmtKb(phone.firstFrameBytes)} | avg ${fmtKb(phone.avgBytes)} | max ${fmtKb(phone.maxFrameBytes)}`
  );
  for (const c of checks) {
    console.log(`  [${c.ok ? "PASS" : "FAIL"}] ${c.label}: ${c.actual} (budget <= ${c.limit})`);
  }

  const failed = checks.some((c) => !c.ok);
  if (failed && !opts.allowOverBudget) {
    console.error("\nOne or more budgets exceeded. Lower --desktop-q / --phone-q or frame dimensions.");
    process.exit(1);
  }
}

main();
