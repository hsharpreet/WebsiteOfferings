/**
 * Renders each hook (resumable), fades the last 0.4 s of audio, then concatenates
 * media/social-hooks/renders/bookfront-outro-ca.mp4. Writes cover PNGs and a 3-frame contact sheet.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUTRO = path.join(ROOT, "media/social-hooks/renders/bookfront-outro-ca.mp4");
const RENDERS = path.join(HERE, "renders");
const BODIES = path.join(HERE, ".bodies");
const FRAMES = path.join(HERE, ".frames");
const FONT = "C:/Windows/Fonts/arial.ttf";

const SLUGS = [
  "01-hvac-ai",
  "02-dental-booking",
  "03-plumber-ai",
  "04-salon-booking",
  "05-electrician-ai",
  "06-barber-booking",
  "07-garage-door-ai",
  "08-physio-booking",
  "09-auto-repair-ai",
  "10-pet-groomer-booking",
];

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, { stdio: "inherit", ...opts });
}

function probe(file) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file],
    { encoding: "utf8" },
  );
  return Number.parseFloat(out.trim());
}

mkdirSync(RENDERS, { recursive: true });
mkdirSync(BODIES, { recursive: true });
mkdirSync(FRAMES, { recursive: true });
const FONT_LOCAL = path.join(FRAMES, "arial.ttf");
if (!existsSync(FONT_LOCAL)) copyFileSync(FONT, FONT_LOCAL);

if (!existsSync(OUTRO)) {
  throw new Error(`Missing outro: ${OUTRO}`);
}

const summary = [];

for (const slug of SLUGS) {
  const project = path.join(HERE, slug);
  const body = path.join(BODIES, `${slug}.mp4`);
  const finalPath = path.join(RENDERS, `${slug}.mp4`);
  const cover = path.join(RENDERS, `${slug}.png`);

  if (!existsSync(body)) {
    console.log(`\n=== RENDER ${slug} ===`);
    run(
      "npx",
      [
        "hyperframes",
        "render",
        project,
        "--output",
        body,
        "--quality",
        "looks",
        "--fps",
        "30",
        "--workers",
        "2",
      ],
      { shell: true, cwd: project },
    );
  } else {
    console.log(`\n=== SKIP RENDER ${slug} (body exists) ===`);
  }

  const dur = probe(body);
  const fadeStart = Math.max(0, dur - 0.4).toFixed(3);
  console.log(`=== CONCAT ${slug} body=${dur.toFixed(3)}s fade@${fadeStart} ===`);
  run("ffmpeg", [
    "-y",
    "-i",
    body,
    "-i",
    OUTRO,
    "-filter_complex",
    `[0:v]fps=30,format=yuv420p,setsar=1[v0];[1:v]fps=30,format=yuv420p,setsar=1[v1];[0:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=${fadeStart}:d=0.4[a0];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]`,
    "-map",
    "[v]",
    "-map",
    "[a]",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-r",
    "30",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    finalPath,
  ]);

  const total = probe(finalPath);
  run("ffmpeg", [
    "-y",
    "-ss",
    "0.70",
    "-i",
    finalPath,
    "-frames:v",
    "1",
    cover,
  ]);

  const times = [0.7, Math.min(3.6, dur - 0.2), Math.max(0.8, dur - 1.1)];
  times.forEach((t, i) => {
    run("ffmpeg", [
      "-y",
      "-ss",
      t.toFixed(3),
      "-i",
      finalPath,
      "-frames:v",
      "1",
      path.join(FRAMES, `${slug}-${i + 1}.png`),
    ]);
  });

  const labelFile = path.join(FRAMES, `${slug}-label.txt`);
  writeFileSync(labelFile, slug);
  const strip = path.join(FRAMES, `${slug}-strip.png`);
  run(
    "ffmpeg",
    [
      "-y",
      "-i",
      path.join(FRAMES, `${slug}-1.png`),
      "-i",
      path.join(FRAMES, `${slug}-2.png`),
      "-i",
      path.join(FRAMES, `${slug}-3.png`),
      "-filter_complex",
      `[0]scale=360:640[a];[1]scale=360:640[b];[2]scale=360:640[c];[a][b][c]hstack=inputs=3,drawtext=fontfile=arial.ttf:textfile=${slug}-label.txt:x=16:y=16:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=8[out]`,
      "-map",
      "[out]",
      strip,
    ],
    { cwd: FRAMES },
  );

  summary.push({ slug, bodySec: Number(dur.toFixed(3)), totalSec: Number(total.toFixed(3)) });
  console.log(`DONE ${slug} total=${total.toFixed(3)}s`);
}

const sheet = path.join(ROOT, "docs/review/hook-batch-2026-12-24.png");
mkdirSync(path.dirname(sheet), { recursive: true });
const inputs = SLUGS.flatMap((slug) => ["-i", path.join(FRAMES, `${slug}-strip.png`)]);
run("ffmpeg", [
  "-y",
  ...inputs,
  "-filter_complex",
  `${SLUGS.map((_, i) => `[${i}:v]`).join("")}vstack=inputs=${SLUGS.length}[out]`,
  "-map",
  "[out]",
  sheet,
]);

writeFileSync(path.join(RENDERS, "lengths.json"), JSON.stringify(summary, null, 2));
console.log("\nLENGTHS");
console.log(JSON.stringify(summary, null, 2));
console.log(`SHEET ${sheet}`);
