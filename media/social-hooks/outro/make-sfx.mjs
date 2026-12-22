// Bookfront outro sound: rising whoosh (0.6 s) + bright 3-note chime (1.6 s). Deterministic, 48 kHz stereo WAV.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const RATE = 48000;
function wav(file, dur, fn) {
  const n = Math.floor(RATE * dur), b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const [l, r] = fn(i / RATE, i); b.writeInt16LE(Math.round(Math.max(-.95, Math.min(.95, l)) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-.95, Math.min(.95, r)) * 32767), 46 + i * 4); }
  writeFileSync(path.join(HERE, "assets/sfx", file), b);
}
const noise = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
// Riser: noise through a sweeping one-pole band filter + rising sine, swelling then cut.
let lp = 0, lp2 = 0;
wav("riser.wav", 0.62, (t, i) => {
  const p = t / 0.62, f = 300 + 5200 * p * p, a = 1 - Math.exp(-2 * Math.PI * f / RATE);
  lp += a * (noise(i) - lp); lp2 += a * 0.5 * (lp - lp2);
  const band = (lp - lp2) * 2.2, tone = Math.sin(2 * Math.PI * (180 * t + 900 * t * t)) * 0.18;
  const env = Math.pow(p, 1.6) * (p > 0.94 ? (1 - p) / 0.06 : 1);
  const s = (band + tone) * env * 0.75;
  return [s * (0.8 + 0.2 * p), s * (1 - 0.2 * p)];
});
// Chime: C6, E6, G6 bell tones (with inharmonic partial) staggered 70 ms, long decay, light stereo spread.
const notes = [[1046.5, 0, -0.3], [1318.5, 0.07, 0.3], [1568, 0.14, 0]];
wav("chime.wav", 1.7, (t) => {
  let l = 0, r = 0;
  for (const [f, d, pan] of notes) { const u = t - d; if (u < 0) continue;
    const env = Math.exp(-u * 3.2) * Math.min(1, u * 400);
    const v = (Math.sin(2 * Math.PI * f * u) * 0.6 + Math.sin(2 * Math.PI * f * 2.76 * u) * 0.18 * Math.exp(-u * 9) + Math.sin(2 * Math.PI * f * 0.5 * u) * 0.15) * env * 0.32;
    l += v * (1 - pan) * 0.5 * 2; r += v * (1 + pan) * 0.5 * 2; }
  return [l * 0.6, r * 0.6];
});
console.log("sfx ok");
