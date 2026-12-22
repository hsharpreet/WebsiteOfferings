/**
 * Generates clean 48 kHz 16-bit stereo WAV sound effects for media/social-hooks
 * and copies shared brand/font/music assets into both HyperFrames compositions.
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const RATE = 48000;

function writeWav(filePath, durationSec, sampleFn) {
  const frames = Math.floor(RATE * durationSec);
  const dataBytes = frames * 4; // 2 channels * 16-bit
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 4, 28); // byte rate
  buf.writeUInt16LE(4, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < frames; i++) {
    const t = i / RATE;
    const v = Math.max(-0.95, Math.min(0.95, sampleFn(t)));
    const s = Math.round(v * 32767);
    const offset = 44 + i * 4;
    buf.writeInt16LE(s, offset);
    buf.writeInt16LE(s, offset + 2);
  }
  writeFileSync(filePath, buf);
}

// Deterministic pseudo-noise for crisp percussive transients
function hashNoise(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function makeSfxDir(sfxDir) {
  mkdirSync(sfxDir, { recursive: true });

  // 1. Clock tick (high tick) and tock (low tick)
  writeWav(path.join(sfxDir, "tick.wav"), 0.09, (t) => {
    const env = Math.exp(-t * 95);
    const click = hashNoise(Math.floor(t * RATE)) * Math.exp(-t * 260) * 0.45;
    const body = Math.sin(2 * Math.PI * 1150 * t) * env * 0.55;
    return (click + body) * 0.7;
  });

  writeWav(path.join(sfxDir, "tock.wav"), 0.09, (t) => {
    const env = Math.exp(-t * 90);
    const click = hashNoise(Math.floor(t * RATE)) * Math.exp(-t * 250) * 0.4;
    const body = Math.sin(2 * Math.PI * 860 * t) * env * 0.55;
    return (click + body) * 0.68;
  });

  // 2. Text message arrival ping (two-tone bright glass chime C6 -> G6)
  writeWav(path.join(sfxDir, "ping.wav"), 0.42, (t) => {
    const n1 =
      t < 0.42
        ? (Math.sin(2 * Math.PI * 1046.5 * t) + 0.25 * Math.sin(2 * Math.PI * 2093 * t)) *
          Math.exp(-t * 14) *
          Math.min(1, t / 0.004)
        : 0;
    const t2 = t - 0.075;
    const n2 =
      t2 > 0
        ? (Math.sin(2 * Math.PI * 1567.98 * t2) + 0.2 * Math.sin(2 * Math.PI * 3135.96 * t2)) *
          Math.exp(-t2 * 10) *
          Math.min(1, t2 / 0.004)
        : 0;
    return (n1 * 0.42 + n2 * 0.48) * 0.75;
  });

  // 3. Confirmation chime (warm E6 -> B6)
  writeWav(path.join(sfxDir, "confirm.wav"), 0.48, (t) => {
    const a1 =
      Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t * 13) * Math.min(1, t / 0.004);
    const t2 = t - 0.085;
    const a2 =
      t2 > 0
        ? (Math.sin(2 * Math.PI * 1975.5 * t2) + 0.18 * Math.sin(2 * Math.PI * 987.77 * t2)) *
          Math.exp(-t2 * 8.5) *
          Math.min(1, t2 / 0.004)
        : 0;
    return (a1 * 0.38 + a2 * 0.5) * 0.72;
  });

  // 4. Phone vibration buzz on hard floor (double pulse burst)
  writeWav(path.join(sfxDir, "buzz.wav"), 0.52, (t) => {
    const inPulse = (t >= 0.0 && t <= 0.21) || (t >= 0.28 && t <= 0.49);
    if (!inPulse) return 0;
    const localT = t < 0.25 ? t : t - 0.28;
    const env = Math.min(1, localT / 0.015) * Math.min(1, (0.21 - localT) / 0.02);
    const hum =
      0.55 * Math.sin(2 * Math.PI * 148 * t) +
      0.3 * Math.sin(2 * Math.PI * 296 * t) +
      0.15 * Math.sin(2 * Math.PI * 444 * t);
    const rattle = 0.75 + 0.25 * Math.sin(2 * Math.PI * 34 * t);
    return hum * rattle * env * 0.62;
  });

  // 5. Soft chat bubble pop
  writeWav(path.join(sfxDir, "pop.wav"), 0.09, (t) => {
    const freq = 340 + 380 * Math.min(1, t / 0.045);
    const env = Math.exp(-t * 55) * Math.min(1, t / 0.003);
    return Math.sin(2 * Math.PI * freq * t) * env * 0.52;
  });
}

for (const sub of ["sampleA-dental", "sampleB-plumber"]) {
  const base = path.join(HERE, sub);
  const fontsDir = path.join(base, "assets/fonts");
  const musicDir = path.join(base, "assets/music");
  const brandDir = path.join(base, "assets/brand");
  const sfxDir = path.join(base, "assets/sfx");

  mkdirSync(fontsDir, { recursive: true });
  mkdirSync(musicDir, { recursive: true });
  mkdirSync(brandDir, { recursive: true });

  copyFileSync(
    path.join(ROOT, "media/ad-vertical/assets/fonts/unbounded.woff2"),
    path.join(fontsDir, "unbounded.woff2"),
  );
  copyFileSync(
    path.join(ROOT, "media/ad-vertical/assets/fonts/onest.woff2"),
    path.join(fontsDir, "onest.woff2"),
  );
  copyFileSync(
    path.join(ROOT, "media/ad-vertical/assets/music/track.mp3"),
    path.join(musicDir, "track.mp3"),
  );
  copyFileSync(
    path.join(ROOT, "public/brand/bookfront-logo-dark.png"),
    path.join(brandDir, "bookfront-logo-dark.png"),
  );
  copyFileSync(
    path.join(ROOT, "public/brand/bookfront-icon-rounded-512.png"),
    path.join(brandDir, "bookfront-icon-rounded-512.png"),
  );

  makeSfxDir(sfxDir);

  writeFileSync(
    path.join(base, "hyperframes.json"),
    `${JSON.stringify(
      {
        $schema: "https://hyperframes.heygen.com/schema/hyperframes.json",
        skill: "hyperframes",
        paths: {
          blocks: "compositions",
          components: "compositions/components",
          assets: "assets",
        },
        media: {
          autoProxy: true,
        },
      },
      null,
      2,
    )}\n`,
  );
}

mkdirSync(path.join(HERE, "renders"), { recursive: true });
console.log("Prepared assets and SFX for sampleA-dental and sampleB-plumber.");
