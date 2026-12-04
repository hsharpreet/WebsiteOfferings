/**
 * Daily media set (docs/media/DAILY-MEDIA.md): one 9:16 video, a 1080x1350 post, a 1080x1920 story,
 * caption.txt and notes.md. Local tools only: Playwright (HTML to image) and ffmpeg. No paid APIs.
 *
 *   node scripts/media/daily-set.mjs --topic 1 --date 2026-12-04 [--reuse-shots]
 *   node scripts/media/daily-set.mjs --check      (lays out every queued topic in a temp folder)
 *
 * Text comes from docs/media/daily-queue.md. Prices and offer facts come from lib/pricing.ts
 * (Node 22.18+ imports the .ts file directly). Nothing is posted anywhere.
 */
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import * as P from "../../lib/pricing.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const QUEUE = path.join(ROOT, "docs/media/daily-queue.md");
const LOG = path.join(ROOT, "docs/media/DAILY-LOG.md");
const MUSIC = path.join(ROOT, "media/ad-vertical/assets/music/track.mp3");
const MUSIC_CREDIT = "Music: Sascha Ende (ende.app), CC BY 4.0.";
const FPS = 30;
/** Seconds into the video where the voiceover (`voice.mp3` in the day's folder, if any) starts. */
const VOICE_START = 0.2;
/** Video safe zones from AD-RULES.md: top, bottom and right edge kept free (left mirrors right). */
const SAFE = { left: 130, top: 250, right: 1080 - 140, bottom: 1920 - 400 };

const SITE = "https://bookfront.ca";
/** Each screen: the page, and optionally a button to press or a section to bring to the top. */
const SHOTS = {
  // `pan` is how far the video scrolls down the screen; `sample` labels a demo shop and its made-up prices.
  home: { path: "/", scrollTo: "text=Real websites, ready to try", pan: 0.05 },
  demos: { path: "/demos" },
  shop: { path: "/s/northline", sample: true },
  nails: { path: "/s/velvet-nails", sample: true },
  // `focus` is where a still image crops the screen: 0 = top, 1 = bottom.
  booking: { path: "/s/northline", press: /book a cut/i, focus: 0.55, sample: true },
  // Starts below the page intro and barely scrolls, so the screen stays on the "hear it" line.
  ai: { path: "/ai-receptionist", scrollTo: "text=Hear it for yourself", pan: 0.05 },
  pricing: { path: "/pricing" },
};
/** The offer strip, site header and sticky price bar are left out so the page itself fills the frame. */
const SHOT_CSS = ".portal-offer, .portal-nav, .home-mobilebar { display: none !important; }";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const frMoney = (n) => new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);

function priceValues() {
  const ends = new Date(P.CHRISTMAS_ENDS_MS - 1000);
  return {
    off: P.PRICING.prepaidOffPercent,
    monthlyOff: P.PRICING.monthlyOffPercent,
    code: P.PROMO_CODES.prepaid,
    codeMonthly: P.PROMO_CODES.monthly,
    cap: P.CHRISTMAS_CAP,
    ends: P.longDate(ends),
    endsFr: P.longDate(ends, "fr-CA"),
    webFrom: P.money(P.PRICING.basicMonthlyLaunch),
    bookingFrom: P.money(P.PRICING.monthlyLaunch),
    aiFrom: P.money(P.launchPrice(P.AI_TILE.monthly)),
    webMonthly: P.money(P.PRICING.basicMonthlyRegular),
    bookingMonthly: P.money(P.PRICING.monthlyRegular),
    aiMonthly: P.money(P.AI_TILE.monthly),
    webSetup: P.money(P.PRICING.basicSetupRegular),
    webSetupPromo: P.money(P.PRICING.basicSetupLaunch),
    webToday: P.money(P.PREPAID_YEAR.basic),
    bookingToday: P.money(P.PREPAID_YEAR.booking),
    aiToday: P.money(P.PREPAID_YEAR.aiAlone),
    webFromFr: frMoney(P.PRICING.basicMonthlyLaunch),
    bookingFromFr: frMoney(P.PRICING.monthlyLaunch),
    aiFromFr: frMoney(P.launchPrice(P.AI_TILE.monthly)),
    webMonthlyFr: frMoney(P.PRICING.basicMonthlyRegular),
    bookingMonthlyFr: frMoney(P.PRICING.monthlyRegular),
    aiMonthlyFr: frMoney(P.AI_TILE.monthly),
    refundDays: P.CANCEL.days,
    freeTexts: P.CANCEL.freeTexts,
    freeMinutes: P.CANCEL.freeMinutes,
    texts: P.SMS_ALLOWANCE.included,
    calls: P.AI_RECEPTIONIST.simultaneousCalls,
  };
}

/** Reads the topic's JSON block from the queue and fills the {names} from lib/pricing.ts. */
function loadTopic(number, date) {
  const blocks = [...readFileSync(QUEUE, "utf8").matchAll(/```json\r?\n([\s\S]*?)```/g)];
  const raw = blocks.map((m) => JSON.parse(m[1])).find((t) => t.topic === number);
  if (!raw) throw new Error(`Topic ${number} is not in ${QUEUE}`);
  const values = priceValues();
  let usesPromo = false;
  const fill = (v) => {
    if (typeof v === "string") {
      if (/\$|\d\s?%/.test(v)) throw new Error(`Type no prices or percentages by hand: "${v}"`);
      return v.replace(/\{(\w+)\}/g, (_, key) => {
        if (!(key in values)) throw new Error(`Unknown name {${key}} in topic ${number}`);
        if (["off", "monthlyOff", "code", "codeMonthly", "webFrom", "bookingFrom", "aiFrom", "webFromFr", "bookingFromFr", "aiFromFr", "webToday", "bookingToday", "aiToday"].includes(key)) usesPromo = true;
        return String(values[key]);
      });
    }
    if (Array.isArray(v)) return v.map(fill);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]));
    return v;
  };
  const topic = fill(raw);
  if (usesPromo && Date.parse(`${date}T12:00:00-07:00`) >= P.CHRISTMAS_ENDS_MS) {
    throw new Error(`Topic ${number} uses the Christmas offer, which has ended by ${date}`);
  }
  if (topic.voice && topic.voice.split(/\s+/).length > 20) throw new Error("Voice line has more than 20 words");
  for (const kind of ["post", "story"]) {
    const words = topic[kind].headline.split(/\s+/).length;
    if (words > 12) throw new Error(`${kind} headline has ${words} words (12 at most)`);
  }
  return { topic, values };
}

/** Real bookfront.ca screens, dark, phone width. Analytics and ad hosts are blocked. */
async function captureShots(browser, names, dir, reuse) {
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-CA",
  });
  await context.route(/facebook|google-analytics|googletagmanager|doubleclick/, (route) => route.abort());
  const page = await context.newPage();
  for (const name of names) {
    const file = path.join(dir, `${name}.jpg`);
    if (reuse && existsSync(file)) continue;
    const { path: route, press, scrollTo } = SHOTS[name];
    const response = await page.goto(SITE + route, { waitUntil: "load", timeout: 60_000 });
    if (!response?.ok()) throw new Error(`${SITE + route} answered ${response?.status()}`);
    await page.addStyleTag({ content: SHOT_CSS });
    await page.waitForTimeout(2500);
    const decline = page.getByRole("button", { name: /necessary only|essential only|decline|reject|no thanks/i });
    if (await decline.first().isVisible().catch(() => false)) await decline.first().click();
    if (press) await page.getByRole("button", { name: press }).or(page.getByRole("link", { name: press })).first().click();
    if (scrollTo) {
      await page.locator(scrollTo).first().evaluate((el) => {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 30, behavior: "instant" });
      });
    }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: file, type: "jpeg", quality: 90 });
    console.log(`captured ${name}`);
  }
  await context.close();
}

const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(file).toString("base64")}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function baseCss() {
  const font = (name) => dataUri(path.join(ROOT, `media/ad-vertical/assets/fonts/${name}.woff2`), "font/woff2");
  return `
  @font-face { font-family: Unbounded; src: url(${font("unbounded")}) format("woff2"); font-weight: 200 900; }
  @font-face { font-family: Onest; src: url(${font("onest")}) format("woff2"); font-weight: 100 900; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #14110e; color: #f6f0e6; font-family: Onest, sans-serif; overflow: hidden; }
  .d { font-family: Unbounded, sans-serif; font-weight: 800; line-height: 1.12; letter-spacing: -0.02em; text-wrap: balance; }
  .brass { color: #c4a265; }
  .muted { color: #cbbba6; }
  .pill { display: inline-block; background: #c4a265; color: #14110e; border-radius: 999px; padding: 20px 40px; font-family: Unbounded; font-weight: 800; font-size: 36px; }
  .glow { position: absolute; inset: 0; background: radial-gradient(circle at 50% 30%, rgba(196,162,101,.20), transparent 55%); }
  .screen { overflow: hidden; border-radius: 48px; border: 4px solid #4a3d30; background: #2a2118; }
  .screen img { display: block; width: 100%; }
  .sample { color: #cbbba6; font-size: 26px; font-weight: 700; margin-top: 10px; }`;
}

const sampleTag = (shot) => (SHOTS[shot].sample ? '<div class="sample fit">Demo site · sample prices</div>' : "");

const PHONE_ICON =
  '<svg viewBox="0 0 24 24" width="120" height="120"><path fill="#14110e" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';

function videoPage(topic, shotDir) {
  const logo = dataUri(path.join(ROOT, "media/brand-kit/logo-dark-bg.svg"), "image/svg+xml");
  const scenes = [
    {
      len: 3.2,
      html: `<div class="ring"><i></i><i></i><b>${PHONE_ICON}</b></div>
        <div class="d fit" style="font-size:84px">${esc(topic.hook)}</div>
        <div class="fit later brass" style="font-size:48px;font-weight:700;margin-top:44px">${esc(topic.hookSub)}</div>`,
    },
    ...topic.beats.map((b) => ({
      len: 2.2,
      html: `<div class="d fit cap" style="font-size:54px">${esc(b.caption)}</div>
        <div class="screen shot"><img class="pan" data-pan="${SHOTS[b.shot].pan ?? 0.6}" src="${dataUri(path.join(shotDir, `${b.shot}.jpg`), "image/jpeg")}"></div>${sampleTag(b.shot)}`,
    })),
    {
      len: 2.2,
      html: `<div class="d fit brass pop" style="font-size:${topic.offer.big.length > 8 ? 108 : 138}px">${esc(topic.offer.big)}</div>
        <div class="d fit" style="font-size:54px;margin-top:48px">${esc(topic.offer.line)}</div>`,
    },
    {
      len: 4.4,
      html: `${topic.details
        .map((d, i) =>
          i === topic.details.length - 1
            ? `<div class="pill fit later" style="margin-top:24px">${esc(d)}</div>`
            : `<div class="d fit" style="font-size:50px;margin-bottom:44px">${esc(d)}</div>`,
        )
        .join("")}
        <div class="fit muted" style="font-size:32px;line-height:1.4;margin-top:64px">${esc(topic.fine)}</div>`,
    },
    {
      len: 2.8,
      html: `<img class="fit pop" src="${logo}" style="width:800px">
        <div class="d fit" style="font-size:62px;margin:60px 0 70px">bookfront.ca</div>
        <div class="pill fit">${esc(topic.cta)}</div>`,
    },
  ];
  let t = 0;
  const timeline = scenes.map((s) => {
    const start = t;
    t += s.len;
    return { start, len: s.len };
  });
  const width = SAFE.right - SAFE.left;
  const html = `<!doctype html><meta charset="utf-8"><style>${baseCss()}
  body { width: 1080px; height: 1920px; }
  .scene { position: absolute; left: ${SAFE.left}px; top: ${SAFE.top + 20}px; width: ${width}px; height: ${SAFE.bottom - SAFE.top - 40}px;
    display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .fit { max-width: 100%; }
  .cap { height: 150px; display: flex; align-items: center; justify-content: center; margin-bottom: 34px; }
  .shot { width: 660px; height: 990px; flex: none; }
  .ring { position: relative; width: 420px; height: 420px; margin-bottom: 60px; display: flex; align-items: center; justify-content: center; }
  .ring i { position: absolute; width: 260px; height: 260px; border-radius: 50%; border: 8px solid #c4a265; }
  .ring b { width: 260px; height: 260px; border-radius: 50%; background: #c4a265; display: flex; align-items: center; justify-content: center; }
  #bar { position: absolute; left: ${SAFE.left}px; top: ${SAFE.top}px; height: 8px; background: #c4a265; border-radius: 4px; }
  </style><div class="glow"></div><div id="bar"></div>
  ${scenes.map((s) => `<section class="scene">${s.html}</section>`).join("")}
  <script>
  const timeline = ${JSON.stringify(timeline)};
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => 1 - Math.pow(1 - clamp(v), 3);
  window.seek = (t) => {
    document.getElementById("bar").style.width = (${width} * t / ${t}) + "px";
    document.querySelectorAll(".scene").forEach((el, i) => {
      const { start, len } = timeline[i];
      const on = t >= start && (t < start + len || i === timeline.length - 1);
      el.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      const local = t - start;
      // The first scene is fully drawn on frame 0, so the hook is the thumbnail.
      const enter = i === 0 ? 1 : ease(local / 0.3);
      el.style.opacity = enter;
      el.style.transform = "translateY(" + (1 - enter) * 50 + "px)";
      el.querySelectorAll(".later").forEach((x) => { x.style.opacity = ease((local - 1.1) / 0.3); });
      el.querySelectorAll(".pop").forEach((x) => { x.style.transform = "scale(" + (0.85 + 0.15 * ease(local / 0.45)) + ")"; });
      el.querySelectorAll(".pan").forEach((x) => {
        const travel = Math.max(0, x.offsetHeight - x.parentElement.clientHeight);
        x.style.transform = "translateY(" + -travel * Number(x.dataset.pan) * clamp(local / len) + "px)";
      });
      el.querySelectorAll(".ring i").forEach((x, n) => {
        const p = (t * 0.9 + n * 0.5) % 1;
        x.style.transform = "scale(" + (1 + p * 0.6) + ")";
        x.style.opacity = 1 - p;
      });
      el.querySelectorAll(".ring b").forEach((x) => { x.style.transform = "rotate(" + (local % 1 < 0.5 ? Math.sin(local * 50) * 7 : 0) + "deg)"; });
    });
  };
  seek(0);
  </script>`;
  return { html, duration: Math.round(t * 10) / 10, timeline };
}

function imagePage(card, topic, shotDir, height) {
  const story = height === 1920;
  const logo = dataUri(path.join(ROOT, "media/brand-kit/logo-dark-bg.svg"), "image/svg+xml");
  const shot = dataUri(path.join(shotDir, `${card.shot}.jpg`), "image/jpeg");
  return `<!doctype html><meta charset="utf-8"><style>${baseCss()}
  body { width: 1080px; height: ${height}px; }
  main { position: absolute; left: ${story ? SAFE.left : 80}px; right: ${story ? 1080 - SAFE.right : 80}px;
    top: ${story ? SAFE.top : 50}px; bottom: ${story ? 400 : 40}px; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .screen { width: ${story ? 560 : 620}px; flex: 1; min-height: 0; margin-top: 30px; }
  .sample { margin-bottom: 16px; font-size: 22px; }
  .screen + .pill { margin-top: 30px; }
  .sample + .pill { margin-top: 0; }
  </style><div class="glow"></div><main>
  <img src="${logo}" style="width:${story ? 480 : 440}px">
  <div class="d fit" style="font-size:${story ? 58 : 64}px;margin-top:20px">${esc(card.headline)}</div>
  <div class="fit brass" style="font-size:34px;font-weight:700;margin:22px 0">${esc(card.sub)}</div>
  <div class="pill fit" style="font-size:30px;padding:14px 32px">${esc(card.pill)}</div>
  <div class="screen"><img src="${shot}" style="height:100%;object-fit:cover;object-position:50% ${(SHOTS[card.shot].focus ?? 0) * 100}%"></div>${sampleTag(card.shot)}
  <div class="pill fit" style="font-size:32px;padding:18px 36px;background:#f6f0e6">${esc(card.cta)} · bookfront.ca</div>
  <div class="fit muted" style="font-size:${story ? 22 : 23}px;line-height:1.35;margin-top:18px">${esc(topic.fine)}</div>
  </main>`;
}

/** Fails if visible text or a logo sits outside the box, or is wider than it. */
async function assertInside(page, box, label) {
  const bad = await page.evaluate((b) => {
    const out = [];
    for (const el of document.querySelectorAll(".fit")) {
      if (getComputedStyle(el).visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1 || el.scrollWidth > el.clientWidth + 1) {
        out.push(`${el.textContent.trim().slice(0, 40)} [${[r.left, r.top, r.right, r.bottom].map(Math.round)}]`);
      }
    }
    return out;
  }, box);
  if (bad.length) throw new Error(`${label}: outside the safe area: ${bad.join("; ")}`);
}

async function loadPage(browser, html, height) {
  const page = await browser.newPage({ viewport: { width: 1080, height } });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  return page;
}

/** Captures the screens, then writes the two images into `out`. */
async function buildImages(browser, topic, shotDir, out, reuse) {
  const names = [...new Set([...topic.beats.map((b) => b.shot), topic.post.shot, topic.story.shot])];
  for (const n of names) if (!(n in SHOTS)) throw new Error(`Unknown screen "${n}"`);
  await captureShots(browser, names, shotDir, reuse);
  for (const [kind, file, height] of [["post", "post-1080x1350.png", 1350], ["story", "story-1080x1920.png", 1920]]) {
    const page = await loadPage(browser, imagePage(topic[kind], topic, shotDir, height), height);
    const box = height === 1920 ? SAFE : { left: 0, top: 0, right: 1080, bottom: height };
    await assertInside(page, box, kind);
    await page.screenshot({ path: path.join(out, file) });
    await page.close();
  }
}

/** Lays out the video and checks every scene's length budget and safe zones. */
async function openVideo(browser, topic, shotDir) {
  const { html, duration, timeline } = videoPage(topic, shotDir);
  if (duration < 10 || duration > 20) throw new Error(`Video is ${duration}s; daily clips are 10 to 20 s`);
  const page = await loadPage(browser, html, 1920);
  for (const { start, len } of timeline) {
    // Checked near the end of each scene, once entrance motion has settled.
    await page.evaluate((t) => window.seek(t), start + len - 0.05);
    await assertInside(page, SAFE, `video at ${start}s`);
  }
  return { page, duration };
}

/** Music alone, or music ducked under the voiceover (sidechain keyed by the voice) and mixed with it. */
function audioArgs(voice, duration) {
  const fades = `afade=t=in:d=0.2,afade=t=out:st=${duration - 1.2}:d=1.2`;
  if (!voice) return ["-i", MUSIC, "-map", "0:v", "-map", "1:a", "-af", `volume=0.7,${fades}`];
  const stereo = "aresample=48000,aformat=channel_layouts=stereo";
  const delay = Math.round(VOICE_START * 1000);
  const graph = [
    `[2:a]loudnorm=I=-15:TP=-1.5:LRA=11,${stereo},adelay=${delay}|${delay},apad,asplit=2[key][say]`,
    `[1:a]${stereo},volume=0.55[music]`,
    "[music][key]sidechaincompress=threshold=0.02:ratio=10:attack=20:release=450[duck]",
    `[duck][say]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false,${fades}[a]`,
  ].join(";");
  return ["-i", MUSIC, "-i", voice, "-filter_complex", graph, "-map", "0:v", "-map", "[a]"];
}

const seconds = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));

async function renderVideo(browser, topic, shotDir, out, voice) {
  const { page, duration } = await openVideo(browser, topic, shotDir);
  if (voice && VOICE_START + seconds(voice) > duration) throw new Error(`Voiceover is longer than the ${duration}s video`);
  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-y", "-loglevel", "error",
      "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
      ...audioArgs(voice, duration),
      "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-preset", "medium", "-crf", "21",
      "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
      "-t", String(duration), "-movflags", "+faststart", out,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = once(ffmpeg, "close");
  const frames = Math.round(duration * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const jpg = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ffmpeg.stdin.write(jpg)) await once(ffmpeg.stdin, "drain");
  }
  ffmpeg.stdin.end();
  const [code] = await done;
  if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
  await page.close();
  return duration;
}

const probe = (file) =>
  execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size", "-of", "default=noprint_wrappers=1", file],
    { encoding: "utf8" },
  ).trim();

const pngSize = (file) => {
  const b = readFileSync(file);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
};

// Playwright's own browser if it is installed, otherwise the Chrome already on this PC.
const launch = () => chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

/** `--check`: lays out every queued topic in a temp folder without encoding video or touching the repo. */
async function checkQueue() {
  const numbers = [...readFileSync(QUEUE, "utf8").matchAll(/"topic":\s*(\d+)/g)].map((m) => Number(m[1]));
  const dir = path.join(tmpdir(), "bookfront-daily-check");
  const date = new Date().toISOString().slice(0, 10);
  const browser = await launch();
  let failed = 0;
  try {
    for (const number of numbers) {
      const out = path.join(dir, `topic-${number}`);
      mkdirSync(out, { recursive: true });
      try {
        const { topic } = loadTopic(number, date);
        await buildImages(browser, topic, path.join(dir, "screens"), out, false);
        const { page, duration } = await openVideo(browser, topic, path.join(dir, "screens"));
        await page.close();
        console.log(`topic ${number} ok (${duration} s) -> ${out}`);
      } catch (error) {
        failed++;
        console.log(`topic ${number} FAILED: ${error.message}`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
}

async function main() {
  if (process.argv.includes("--check")) return checkQueue();
  const number = Number(arg("topic"));
  const date = arg("date");
  if (!number || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) {
    throw new Error("Usage: node scripts/media/daily-set.mjs --topic <n> --date YYYY-MM-DD [--reuse-shots]");
  }
  const started = Date.now();
  const { topic, values } = loadTopic(number, date);
  const out = path.join(ROOT, "media/daily", date);
  const shotDir = path.join(out, "screens");
  const frameDir = path.join(out, "frames");
  mkdirSync(frameDir, { recursive: true });
  const video = path.join(out, "video.mp4");
  const browser = await launch();
  const voiceFile = path.join(out, "voice.mp3");
  const voice = existsSync(voiceFile) ? voiceFile : undefined;
  const voiceNote = voice ? `Voice: \`voice.mp3\` (${seconds(voice).toFixed(1)} s, from ${VOICE_START} s), music ducked under it: "${topic.voice ?? ""}"` : "Voice: none.";
  let duration;
  try {
    await buildImages(browser, topic, shotDir, out, process.argv.includes("--reuse-shots"));
    duration = await renderVideo(browser, topic, shotDir, video, voice);
  } finally {
    await browser.close();
  }

  const stills = [["start", 0], ["screen-1", 4.8], ["screen-2", 7], ["mid", duration / 2], ["deal", duration - 8], ["offer", duration - 3.5], ["end", duration - 0.1]];
  for (const [name, at] of stills) {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", at.toFixed(2), "-i", video, "-frames:v", "1", "-q:v", "3", path.join(frameDir, `${name}.jpg`)]);
  }

  writeFileSync(
    path.join(out, "caption.txt"),
    // English only (owner Tg 1341): the queue's captionFr is not written out.
    `${topic.captionEn}\n\n${topic.hashtags}\n\n${MUSIC_CREDIT}\n`,
  );
  const images = ["post-1080x1350.png", "story-1080x1920.png"].map(
    (f) => `- \`${f}\`: ${pngSize(path.join(out, f))}, ${statSync(path.join(out, f)).size} bytes`,
  );
  writeFileSync(
    path.join(out, "notes.md"),
    `# Daily media ${date}: topic ${number} (${topic.slug})

- Engine: local only (\`scripts/media/daily-set.mjs\`: Playwright HTML-to-image + ffmpeg). Paid credits for the build: 0 (a voiceover is generated separately).
- Render time: ${Math.round((Date.now() - started) / 1000)} s.
- Colours and logo: \`media/brand-kit/\` (ink, paper, brass). ${MUSIC_CREDIT}
- ${voiceNote}
- Screens: live ${SITE} at 390 px, dark (\`screens/\`).
- Safe zones: checked by the script on every video scene and the story (top 250, bottom 400, sides 130/140 px).

## ffprobe video.mp4

\`\`\`
${probe(video)}
\`\`\`

## Images

${images.join("\n")}

## Prices and facts, filled from lib/pricing.ts

${Object.entries(values).map(([k, v]) => `- \`{${k}}\` = ${v}`).join("\n")}

## Frames

${stills.map(([name, at]) => `### ${name} (${at.toFixed(1)} s)\n\n![${name}](frames/${name}.jpg)`).join("\n\n")}
`,
  );

  const header = "# Daily media log\n\n| Date | Topic | Engine | Paid credits | Folder |\n|---|---|---|---|---|\n";
  const log = existsSync(LOG) ? readFileSync(LOG, "utf8") : header;
  if (!log.includes(`| ${date} |`)) {
    writeFileSync(LOG, `${log.trimEnd()}\n| ${date} | ${number} ${topic.slug} | local (Playwright + ffmpeg) | 0 | \`media/daily/${date}/\` |\n`);
  }
  console.log(`done: ${pathToFileURL(out).pathname}\n${probe(video)}`);
}

await main();
