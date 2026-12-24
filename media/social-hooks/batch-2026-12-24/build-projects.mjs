/**
 * Builds the 10 hook-first HyperFrames projects in media/social-hooks/batch-2026-12-24/<nn-slug>/
 * (5 AI receptionist + 5 online booking & text reminders across 10 distinct trades/shops),
 * generates deterministic 48 kHz stereo WAV SFX, and extracts lightweight music clips from
 * media/ad-vertical/assets/music/track.mp3 (Sascha Ende, CC BY 4.0).
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const RATE = 48000;

function writeWav(filePath, durationSec, sampleFn) {
  const frames = Math.floor(RATE * durationSec);
  const dataBytes = frames * 4;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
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

function hashNoise(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function makeSfxDir(sfxDir) {
  mkdirSync(sfxDir, { recursive: true });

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

  writeWav(path.join(sfxDir, "pop.wav"), 0.09, (t) => {
    const freq = 340 + 380 * Math.min(1, t / 0.045);
    const env = Math.exp(-t * 55) * Math.min(1, t / 0.003);
    return Math.sin(2 * Math.PI * freq * t) * env * 0.52;
  });
}

function phoneBuzzSvg(x, y) {
  return `
    <g id="floorPhone" transform="translate(${x}, ${y})">
      <path class="buzz-ring" d="M -86 -26 Q -104 0 -86 26" fill="none" stroke="#ff4d5e" stroke-width="7" stroke-linecap="round" />
      <path class="buzz-ring" d="M -106 -38 Q -130 0 -106 38" fill="none" stroke="#ff4d5e" stroke-width="6" stroke-linecap="round" />
      <path class="buzz-ring" d="M 86 -26 Q 104 0 86 26" fill="none" stroke="#ff4d5e" stroke-width="7" stroke-linecap="round" />
      <path class="buzz-ring" d="M 106 -38 Q 130 0 106 38" fill="none" stroke="#ff4d5e" stroke-width="6" stroke-linecap="round" />
      <g id="phoneBody">
        <rect x="-66" y="-33" width="132" height="66" rx="16" fill="#131f35" stroke="#ff4d5e" stroke-width="6" />
        <circle cx="-33" cy="0" r="13" fill="#34d399" />
        <circle cx="33" cy="0" r="13" fill="#ff4d5e" />
        <rect x="-12" y="-17" width="24" height="6" rx="3" fill="#eef2f8" />
      </g>
    </g>
  `;
}

function wallClockSvg(x, y, hourX, hourY) {
  return `
    <g id="clockWrap" transform="translate(${x}, ${y})">
      <circle id="clockPulse" cx="0" cy="0" r="88" fill="none" stroke="#ff4d5e" stroke-width="6" opacity="0.75" />
      <circle cx="0" cy="0" r="80" fill="#eef2f8" stroke="#ff4d5e" stroke-width="11" />
      <rect x="-4" y="-65" width="8" height="14" rx="4" fill="#0c1422" />
      <rect x="51" y="-4" width="14" height="8" rx="4" fill="#0c1422" />
      <rect x="-4" y="51" width="8" height="14" rx="4" fill="#0c1422" />
      <rect x="-65" y="-4" width="14" height="8" rx="4" fill="#0c1422" />
      <line x1="0" y1="0" x2="${hourX}" y2="${hourY}" stroke="#0c1422" stroke-width="10" stroke-linecap="round" />
      <g id="minuteHand">
        <line x1="0" y1="0" x2="0" y2="-50" stroke="#ff4d5e" stroke-width="8" stroke-linecap="round" />
      </g>
      <circle cx="0" cy="0" r="7.5" fill="#0c1422" />
    </g>
  `;
}

const PHONE_BUZZ_GSAP = `
  [0.06, 0.98].forEach((t, idx) => {
    tl.fromTo(
      "#phoneBody",
      { rotation: -7, x: -5, svgOrigin: "0 0" },
      { rotation: 7, x: 5, svgOrigin: "0 0", duration: 0.055, repeat: 7, yoyo: true, ease: "sine.inOut", immediateRender: idx === 0 },
      t,
    );
    tl.fromTo(
      ".buzz-ring",
      { opacity: 0.25, scale: 0.92, svgOrigin: "0 0" },
      { opacity: 1, scale: 1.08, svgOrigin: "0 0", duration: 0.13, repeat: 3, yoyo: true, ease: "sine.inOut", immediateRender: idx === 0 },
      t,
    );
  });
`;

const CLOCK_TICK_GSAP = `
  [0.05, 0.55, 1.05, 1.55].forEach((t, idx) => {
    tl.fromTo(
      "#minuteHand",
      { rotation: idx * 18, svgOrigin: "0 0" },
      { rotation: (idx + 1) * 18, svgOrigin: "0 0", duration: 0.11, ease: "back.out(2.2)", immediateRender: idx === 0 },
      t,
    );
    tl.fromTo(
      "#clockPulse",
      { scale: 1, opacity: 0.85, svgOrigin: "0 0" },
      { scale: 1.28, opacity: 0, svgOrigin: "0 0", duration: 0.42, ease: "power2.out", immediateRender: idx === 0 },
      t,
    );
  });
`;

export const VIDEOS = [
  {
    slug: "01-hvac-ai",
    kind: "ai",
    trade: "HVAC / furnace",
    musicOffset: 13,
    kicker: "FURNACE OUT · CALL RINGING",
    hookLines: ["Head inside a furnace", "when a call comes in?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="485" width="820" height="105" fill="#09101d" />
      <line x1="0" y1="485" x2="820" y2="485" stroke="#223559" stroke-width="4" />
      <!-- Ductwork -->
      <rect x="135" y="0" width="130" height="115" fill="#32476e" stroke="#4d6694" stroke-width="4" />
      <!-- Furnace cabinet -->
      <rect x="88" y="110" width="240" height="375" rx="16" fill="#1d2d4a" stroke="#4b628a" stroke-width="5" />
      <rect x="114" y="142" width="188" height="70" rx="10" fill="#101a2d" />
      <!-- Louvers -->
      <line x1="132" y1="164" x2="284" y2="164" stroke="#3c537d" stroke-width="6" stroke-linecap="round" />
      <line x1="132" y1="188" x2="284" y2="188" stroke="#3c537d" stroke-width="6" stroke-linecap="round" />
      <!-- Open burner chamber -->
      <rect x="114" y="236" width="188" height="190" rx="12" fill="#070d18" stroke="#2b4069" stroke-width="4" />
      <g id="burnerFlames">
        <ellipse cx="155" cy="392" rx="15" ry="26" fill="#4c7dff" />
        <ellipse cx="195" cy="388" rx="16" ry="30" fill="#ff4d5e" />
        <ellipse cx="235" cy="392" rx="15" ry="25" fill="#4c7dff" />
      </g>
      <!-- Flashlight beam & kneeling HVAC tech leaning into cabinet -->
      <polygon id="flashBeam" points="285,328 145,275 145,375" fill="rgba(255, 214, 120, 0.24)" />
      <g id="hvacTech">
        <!-- Boots & kneeling legs -->
        <rect x="445" y="438" width="32" height="48" rx="10" fill="#28395c" />
        <rect x="338" y="418" width="120" height="44" rx="18" fill="#3b66db" />
        <!-- Torso leaning into furnace -->
        <rect x="236" y="318" width="138" height="66" rx="26" transform="rotate(14 305 350)" fill="#ff4d5e" />
        <!-- Head + cap half inside -->
        <circle cx="232" cy="316" r="28" fill="#f4c7a1" />
        <path d="M 204 308 Q 214 280 250 288 L 266 298 Z" fill="#4c7dff" />
        <!-- Arm with flashlight -->
        <line x1="286" y1="348" x2="245" y2="332" stroke="#f4c7a1" stroke-width="20" stroke-linecap="round" />
        <rect x="226" y="322" width="28" height="14" rx="5" fill="#ffc978" />
      </g>
      ${phoneBuzzSvg(655, 442)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#burnerFlames", { scaleY: 0.78, svgOrigin: "195 415" }, { scaleY: 1.18, svgOrigin: "195 415", duration: 0.28, repeat: 6, yoyo: true, ease: "sine.inOut" }, 0);
      tl.fromTo("#flashBeam", { opacity: 0.45 }, { opacity: 0.95, duration: 0.45, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.05);
    `,
    s2Cap: "Answered while you work",
    shopHeader: "Prairie Air · Call",
    chat1: ["Prairie Air Heating. I'm an", "automated assistant.", "How can I help?"],
    chat2: ["Our furnace quit blowing heat."],
    chat3: ["Today at 3:30 PM is open.", "Shall I book a tech?"],
    chat4: ["Booked: Today 3:30 PM", "Text confirmation sent"],
    iconPair: "phone-calendar",
    s3Lines: ["An AI receptionist that", "answers and books,", "on the hours you choose."],
    s3AccentIdx: 1,
    caption:
      "Elbow-deep in a furnace cabinet when the phone starts buzzing? Bookfront's Custom AI Receptionist answers during the hours you choose, takes up to 2 calls at once, books appointments into your calendar, and always lets callers know it's an automated assistant. Learn more at bookfront.ca",
    hashtags: ["#HVACBusiness", "#CanadianTrades", "#AIReceptionist"],
  },
  {
    slug: "02-dental-booking",
    kind: "booking",
    trade: "Dental",
    musicOffset: 33,
    kicker: "10:05 AM · EMPTY CHAIR",
    hookLines: ["Another empty chair", "at your 10 AM cleaning?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="490" width="820" height="110" fill="#09101d" />
      <line x1="0" y1="490" x2="820" y2="490" stroke="#1f3050" stroke-width="4" />
      <!-- Dental lamp -->
      <path d="M 95 0 L 95 105 L 265 105 L 312 158" fill="none" stroke="#4b628a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
      <g id="lampGroup">
        <polygon points="295,184 375,184 480,445 200,445" fill="rgba(255, 212, 130, 0.12)" />
        <rect x="278" y="155" width="110" height="36" rx="17" fill="#eef2f8" />
        <rect x="295" y="184" width="76" height="9" rx="4.5" fill="#ffc978" />
      </g>
      <!-- Empty dental chair -->
      <rect x="290" y="468" width="165" height="22" rx="10" fill="#374c73" />
      <polygon points="335,468 410,468 394,394 350,394" fill="#27395c" />
      <rect x="172" y="218" width="72" height="40" rx="16" transform="rotate(26 208 238)" fill="#4c7dff" />
      <rect x="220" y="258" width="172" height="50" rx="22" transform="rotate(28 306 283)" fill="#3b66db" />
      <rect x="336" y="338" width="185" height="46" rx="21" fill="#4c7dff" />
      <rect x="504" y="358" width="108" height="40" rx="19" transform="rotate(18 558 378)" fill="#3b66db" />
      <!-- Hygienist standing beside chair with clipboard -->
      <g id="hygienist">
        <rect x="86" y="350" width="66" height="140" rx="24" fill="#26a69a" />
        <circle cx="119" cy="306" r="30" fill="#f4c7a1" />
        <rect x="97" y="310" width="44" height="20" rx="8" fill="#eef2f8" />
        <rect x="132" y="366" width="44" height="56" rx="8" fill="#eef2f8" stroke="#374c73" stroke-width="4" />
      </g>
      ${wallClockSvg(655, 165, -28, -18)}
    `,
    hookGsap: `
      ${CLOCK_TICK_GSAP}
      tl.fromTo("#lampGroup", { rotation: -2.5, svgOrigin: "312 158" }, { rotation: 2.5, svgOrigin: "312 158", duration: 1.9, ease: "sine.inOut" }, 0);
      tl.fromTo("#hygienist", { y: 0 }, { y: -6, duration: 0.6, repeat: 2, yoyo: true, ease: "sine.inOut" }, 0.1);
    `,
    s2Cap: "Send reminders automatically",
    senderHeader: "Maple Creek Dental",
    timeHeader: "Tue · 10:00 AM",
    bubble1Lines: [
      "Bookfront for Maple Creek:",
      "Cleaning tomorrow at 10:00 AM.",
    ],
    bubble1Link: "Tap to change or cancel.",
    bubble2Text: "Confirmed: Wed 10:00 AM",
    iconPair: "calendar-sms",
    s3Lines: ["Online booking and", "text reminders,", "sent for you."],
    s3AccentIdx: 1,
    caption:
      "An empty hygiene chair from a forgotten morning slot adds up fast. Bookfront sets up online booking and automatic confirmation, day-before, and morning-of text reminders for opted-in patients—with nothing for your front desk to chase. Details at bookfront.ca",
    hashtags: ["#DentalClinic", "#PatientReminders", "#CanadianBusiness"],
  },
  {
    slug: "03-plumber-ai",
    kind: "ai",
    trade: "Plumber",
    musicOffset: 53,
    kicker: "2 CALLERS · HANDS FULL",
    hookLines: ["Two calls ringing while", "you're on a burst pipe?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="485" width="820" height="105" fill="#09101d" />
      <line x1="0" y1="485" x2="820" y2="485" stroke="#223559" stroke-width="4" />
      <!-- Horizontal copper pipe & valve -->
      <rect x="40" y="185" width="430" height="28" rx="10" fill="#d98a5f" />
      <rect x="230" y="175" width="48" height="48" rx="8" fill="#eef2f8" />
      <circle cx="254" cy="150" r="24" fill="none" stroke="#ff4d5e" stroke-width="9" />
      <!-- Spraying water droplets -->
      <g id="pipeSpray">
        <circle cx="222" cy="156" r="8" fill="#4c7dff" />
        <circle cx="202" cy="136" r="6" fill="#7aa2ff" />
        <circle cx="286" cy="154" r="8" fill="#4c7dff" />
        <circle cx="306" cy="134" r="6" fill="#7aa2ff" />
      </g>
      <!-- Cartoon plumber gripping wrench with both hands -->
      <g id="plumberStanding">
        <rect x="155" y="340" width="90" height="145" rx="26" fill="#3b66db" />
        <circle cx="200" cy="292" r="32" fill="#f4c7a1" />
        <path d="M 166 286 Q 174 252 214 256 L 238 268 Z" fill="#ff4d5e" />
        <g id="plumberWrench">
          <line x1="215" y1="348" x2="250" y2="232" stroke="#f4c7a1" stroke-width="22" stroke-linecap="round" />
          <line x1="246" y1="242" x2="254" y2="205" stroke="#cbd6ea" stroke-width="12" stroke-linecap="round" />
        </g>
      </g>
      <!-- Upturned bucket + buzzing phone with 2 call dots -->
      <polygon points="585,485 725,485 708,395 602,395" fill="#223559" stroke="#39548a" stroke-width="4" />
      ${phoneBuzzSvg(655, 354)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#pipeSpray", { y: 4, scale: 0.82, opacity: 0.95, svgOrigin: "254 175" }, { y: -18, scale: 1.25, opacity: 0.25, svgOrigin: "254 175", duration: 0.48, repeat: 3, ease: "power2.out" }, 0);
      tl.fromTo("#plumberWrench", { rotation: -6, svgOrigin: "215 348" }, { rotation: 7, svgOrigin: "215 348", duration: 0.45, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.05);
    `,
    s2Cap: "Up to 2 calls at once",
    shopHeader: "Ridge Plumbing · 2 Lines",
    chat1: ["Ridge Plumbing. I'm an", "automated assistant.", "How can I help?"],
    chat2: ["Kitchen pipe leaking—Thursday?"],
    chat3: ["Line 1: Booked Thu 10 AM", "Line 2: Message taken"],
    chat4: ["Both callers helped", "Calendar + text updated"],
    iconPair: "phone-calendar",
    s3Lines: ["Takes up to 2 calls", "at once and books,", "on the hours you choose."],
    s3AccentIdx: 1,
    caption:
      "Both hands on a shutoff valve when two callers ring at the same time? Bookfront's Custom AI Receptionist handles up to 2 calls at once during the hours you choose—booking jobs into your calendar or taking a message right away. See how it works at bookfront.ca",
    hashtags: ["#PlumbingBusiness", "#SmallBusinessCanada", "#AIReceptionist"],
  },
  {
    slug: "04-salon-booking",
    kind: "booking",
    trade: "Salon",
    musicOffset: 73,
    kicker: "FOILS IN · DMs WAITING",
    hookLines: ["Playing phone tag", "between colour clients?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="490" width="820" height="110" fill="#09101d" />
      <line x1="0" y1="490" x2="820" y2="490" stroke="#1f3050" stroke-width="4" />
      <!-- Arched backlit salon mirror -->
      <path d="M 110 430 L 110 185 A 135 135 0 0 1 380 185 L 380 430 Z" fill="#13223b" stroke="#ff7a87" stroke-width="7" />
      <rect x="75" y="425" width="340" height="22" rx="10" fill="#eef2f8" />
      <!-- Client silhouette in salon chair & stylist with foil brush -->
      <circle cx="235" cy="315" r="38" fill="#f4c7a1" />
      <path d="M 192 320 Q 195 258 242 264 Q 282 270 280 335 Z" fill="#ffc978" />
      <rect x="185" y="356" width="100" height="70" rx="24" fill="#2c3e63" />
      <g id="stylistBrush">
        <circle cx="385" cy="275" r="30" fill="#f4c7a1" />
        <rect x="352" y="312" width="72" height="115" rx="22" fill="#ff4d5e" />
        <line x1="355" y1="330" x2="278" y2="288" stroke="#f4c7a1" stroke-width="18" stroke-linecap="round" />
        <line x1="278" y1="288" x2="255" y2="276" stroke="#eef2f8" stroke-width="8" stroke-linecap="round" />
      </g>
      <!-- Stack of wobbling booking sticky-notes / alerts -->
      <g id="stickyStack" transform="translate(625, 250)">
        <rect x="-85" y="-110" width="170" height="74" rx="16" fill="#ff4d5e" />
        <rect x="-60" y="-84" width="118" height="10" rx="5" fill="#070d18" />
        <rect x="-60" y="-62" width="82" height="10" rx="5" fill="#070d18" />
        <rect x="-85" y="-18" width="170" height="74" rx="16" fill="#4c7dff" />
        <rect x="-60" y="8" width="118" height="10" rx="5" fill="#eef2f8" />
        <rect x="-60" y="30" width="90" height="10" rx="5" fill="#eef2f8" />
        <rect x="-85" y="74" width="170" height="74" rx="16" fill="#ff4d5e" />
        <rect x="-60" y="100" width="110" height="10" rx="5" fill="#070d18" />
      </g>
    `,
    hookGsap: `
      tl.fromTo("#stylistBrush", { rotation: -4, svgOrigin: "385 350" }, { rotation: 4, svgOrigin: "385 350", duration: 0.55, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0);
      tl.fromTo("#stickyStack", { rotation: -5, y: -4, svgOrigin: "0 20" }, { rotation: 5, y: 6, svgOrigin: "0 20", duration: 0.24, repeat: 7, yoyo: true, ease: "sine.inOut" }, 0.05);
    `,
    s2Cap: "Clients book in under a minute",
    senderHeader: "Loom & Mane Salon",
    timeHeader: "Online · Booked",
    bubble1Lines: [
      "Balayage + Cut · Sarah",
      "Booked online: Thu 1:30 PM.",
    ],
    bubble1Link: "Confirmation + reminders ready.",
    bubble2Text: "Text reminders sent for you",
    iconPair: "calendar-sms",
    s3Lines: ["Clients book in under", "a minute, with text", "reminders sent for you."],
    s3AccentIdx: 1,
    caption:
      "Gloves covered in colour is the worst moment to play phone tag. We load your salon's services, stylists, and hours so clients book in under a minute—and automatic text reminders go out for you. Built for Canadian salons at bookfront.ca",
    hashtags: ["#HairSalonOwner", "#SalonBooking", "#CanadianSmallBusiness"],
  },
  {
    slug: "05-electrician-ai",
    kind: "ai",
    trade: "Electrician",
    musicOffset: 93,
    kicker: "ON THE LADDER · RINGING",
    hookLines: ["Climb down the ladder", "when your phone rings?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="485" width="820" height="105" fill="#09101d" />
      <line x1="0" y1="485" x2="820" y2="485" stroke="#223559" stroke-width="4" />
      <!-- Open breaker panel on wall -->
      <rect x="82" y="88" width="170" height="240" rx="12" fill="#1b2b48" stroke="#5a74a3" stroke-width="5" />
      <rect x="108" y="116" width="50" height="184" rx="6" fill="#09101d" />
      <rect x="176" y="116" width="50" height="184" rx="6" fill="#09101d" />
      <circle id="testerGlow" cx="168" cy="195" r="18" fill="#ffc978" />
      <!-- A-frame yellow ladder -->
      <line x1="255" y1="485" x2="325" y2="230" stroke="#f0a400" stroke-width="14" stroke-linecap="round" />
      <line x1="425" y1="485" x2="345" y2="230" stroke="#d48e00" stroke-width="14" stroke-linecap="round" />
      <line x1="274" y1="415" x2="402" y2="415" stroke="#f0a400" stroke-width="10" />
      <line x1="294" y1="340" x2="380" y2="340" stroke="#f0a400" stroke-width="10" />
      <line x1="312" y1="270" x2="360" y2="270" stroke="#f0a400" stroke-width="10" />
      <!-- Electrician on ladder with hard hat -->
      <g id="electrician">
        <rect x="292" y="168" width="76" height="112" rx="22" fill="#3b66db" />
        <circle cx="330" cy="126" r="29" fill="#f4c7a1" />
        <path d="M 294 122 Q 300 84 360 92 L 368 122 Z" fill="#ffc978" />
        <line id="probeArm" x1="298" y1="194" x2="182" y2="195" stroke="#f4c7a1" stroke-width="18" stroke-linecap="round" />
      </g>
      <!-- Toolbox + buzzing phone on floor -->
      <rect x="575" y="425" width="160" height="60" rx="10" fill="#ff4d5e" />
      ${phoneBuzzSvg(655, 382)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#testerGlow", { scale: 0.65, opacity: 0.4, svgOrigin: "168 195" }, { scale: 1.45, opacity: 1, svgOrigin: "168 195", duration: 0.25, repeat: 6, yoyo: true, ease: "sine.inOut" }, 0);
      tl.fromTo("#probeArm", { rotation: -3, svgOrigin: "298 194" }, { rotation: 4, svgOrigin: "298 194", duration: 0.5, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.08);
    `,
    s2Cap: "Takes messages or books jobs",
    shopHeader: "Copperline Electric · Call",
    chat1: ["Copperline Electric. I'm an", "automated assistant.", "How can I help?"],
    chat2: ["Need an EV charger quote."],
    chat3: ["Got your address and number.", "Sending your message now"],
    chat4: ["Message sent right to you", "No climb-down needed"],
    iconPair: "phone-sms",
    s3Lines: ["Answers questions,", "books or takes messages", "on the hours you choose."],
    s3AccentIdx: 1,
    caption:
      "Halfway up a ladder testing a breaker panel is no place to grab a sales call. Bookfront's Custom AI Receptionist answers during the hours you choose, books routine visits, or takes a message and sends it straight to you. See more at bookfront.ca",
    hashtags: ["#ElectricianLife", "#CanadianContractors", "#AIReceptionist"],
  },
  {
    slug: "06-barber-booking",
    kind: "booking",
    trade: "Barber",
    musicOffset: 13,
    kicker: "MID-FADE · PHONE BUZZING",
    hookLines: ["Stop mid-fade just", "to book Friday's cut?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="490" width="820" height="110" fill="#09101d" />
      <line x1="0" y1="490" x2="820" y2="490" stroke="#1f3050" stroke-width="4" />
      <!-- Classic barber pole -->
      <defs>
        <clipPath id="poleClip">
          <rect x="92" y="135" width="64" height="260" rx="30" />
        </clipPath>
      </defs>
      <circle cx="124" cy="112" r="28" fill="#cbd6ea" />
      <rect x="92" y="135" width="64" height="260" rx="30" fill="#eef2f8" />
      <g clip-path="url(#poleClip)">
        <g id="poleStripes">
          <polygon points="70,130 180,80 180,115 70,165" fill="#ff4d5e" />
          <polygon points="70,195 180,145 180,180 70,230" fill="#4c7dff" />
          <polygon points="70,260 180,210 180,245 70,295" fill="#ff4d5e" />
          <polygon points="70,325 180,275 180,310 70,360" fill="#4c7dff" />
          <polygon points="70,390 180,340 180,375 70,425" fill="#ff4d5e" />
          <polygon points="70,455 180,405 180,440 70,490" fill="#4c7dff" />
        </g>
      </g>
      <rect x="84" y="392" width="80" height="22" rx="10" fill="#cbd6ea" />
      <!-- Client in barber chair + barber with clippers -->
      <rect x="295" y="420" width="90" height="70" rx="14" fill="#27395c" />
      <path d="M 255 470 Q 340 340 425 470 Z" fill="#1e2f4f" stroke="#4c7dff" stroke-width="5" />
      <circle cx="340" cy="312" r="40" fill="#f4c7a1" />
      <path d="M 302 302 Q 340 262 378 302 Z" fill="#131f35" />
      <g id="barberArm">
        <rect x="430" y="290" width="82" height="195" rx="26" fill="#ff4d5e" />
        <circle cx="471" cy="242" r="32" fill="#f4c7a1" />
        <line x1="440" y1="315" x2="386" y2="292" stroke="#f4c7a1" stroke-width="20" stroke-linecap="round" />
        <rect x="366" y="278" width="28" height="18" rx="6" fill="#eef2f8" />
      </g>
      ${phoneBuzzSvg(662, 430)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#poleStripes", { y: 0 }, { y: -65, duration: 1.9, ease: "none" }, 0);
      tl.fromTo("#barberArm", { x: -3 }, { x: 4, duration: 0.14, repeat: 12, yoyo: true, ease: "sine.inOut" }, 0);
    `,
    s2Cap: "Let your booking page take it",
    senderHeader: "Northline Barber Co.",
    timeHeader: "Thu · 2:00 PM",
    bubble1Lines: [
      "Bookfront for Northline:",
      "Skin Fade tomorrow 2:00 PM",
    ],
    bubble1Link: "with Marcus. Tap to change.",
    bubble2Text: "Booked & reminded: Fri 2 PM",
    iconPair: "calendar-sms",
    s3Lines: ["Online booking +", "text reminders,", "set up for you."],
    s3AccentIdx: 1,
    caption:
      "Keep the clippers moving while your next chair fills itself. Bookfront builds your barbershop site with online booking for your services and barbers, plus automatic text reminders sent for you. Check out demos at bookfront.ca",
    hashtags: ["#BarbershopCanada", "#BarberBooking", "#Bookfront"],
  },
  {
    slug: "07-garage-door-ai",
    kind: "ai",
    trade: "Garage door",
    musicOffset: 33,
    kicker: "TORSION SPRING · HANDS BUSY",
    hookLines: ["Let go of a torsion bar", "to grab the phone?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="485" width="820" height="105" fill="#09101d" />
      <line x1="0" y1="485" x2="820" y2="485" stroke="#223559" stroke-width="4" />
      <!-- Garage door panels & torsion spring shaft -->
      <rect x="55" y="135" width="440" height="345" rx="8" fill="#132038" stroke="#354d7a" stroke-width="5" />
      <line x1="55" y1="220" x2="495" y2="220" stroke="#293d63" stroke-width="5" />
      <line x1="55" y1="305" x2="495" y2="305" stroke="#293d63" stroke-width="5" />
      <line x1="55" y1="390" x2="495" y2="390" stroke="#293d63" stroke-width="5" />
      <!-- Torsion shaft above door -->
      <line x1="45" y1="95" x2="505" y2="95" stroke="#cbd6ea" stroke-width="12" stroke-linecap="round" />
      <rect x="175" y="79" width="110" height="32" rx="8" fill="#ff4d5e" />
      <rect x="285" y="77" width="28" height="36" rx="5" fill="#eef2f8" />
      <!-- Tech holding steel winding bar on spring cone -->
      <g id="doorTech">
        <rect x="246" y="285" width="86" height="200" rx="26" fill="#3b66db" />
        <circle cx="289" cy="236" r="32" fill="#f4c7a1" />
        <path d="M 255 230 Q 266 196 314 202 L 325 224 Z" fill="#4c7dff" />
        <g id="windingBarGroup">
          <line x1="274" y1="286" x2="296" y2="168" stroke="#f4c7a1" stroke-width="20" stroke-linecap="round" />
          <line x1="298" y1="185" x2="298" y2="95" stroke="#eef2f8" stroke-width="11" stroke-linecap="round" />
        </g>
      </g>
      ${phoneBuzzSvg(658, 440)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#windingBarGroup", { rotation: -7, svgOrigin: "298 95" }, { rotation: 6, svgOrigin: "298 95", duration: 0.62, repeat: 2, yoyo: true, ease: "sine.inOut" }, 0);
    `,
    s2Cap: "Answered on your schedule",
    shopHeader: "Parkview Doors · Call",
    chat1: ["Parkview Garage Doors. I'm", "an automated assistant.", "How can I help?"],
    chat2: ["Our garage door spring broke."],
    chat3: ["Tomorrow at 9:00 AM is open.", "Shall I book the repair?"],
    chat4: ["Booked: Tomorrow 9:00 AM", "Confirmation text sent"],
    iconPair: "phone-calendar",
    s3Lines: ["Your AI receptionist", "answers and books,", "on the hours you choose."],
    s3AccentIdx: 1,
    caption:
      "You cannot let go of a wound torsion spring just because the work phone starts ringing. Bookfront's Custom AI Receptionist answers up to 2 calls at once during the hours you choose, books service calls, and takes urgent messages. Visit bookfront.ca",
    hashtags: ["#GarageDoorRepair", "#HomeServicesCanada", "#AIReceptionist"],
  },
  {
    slug: "08-physio-booking",
    kind: "booking",
    trade: "Physio",
    musicOffset: 53,
    kicker: "3:05 PM · FORGOTTEN VISIT",
    hookLines: ["Tired of gap hours", "from forgotten visits?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="490" width="820" height="110" fill="#09101d" />
      <line x1="0" y1="490" x2="820" y2="490" stroke="#1f3050" stroke-width="4" />
      <!-- Empty padded physio treatment table -->
      <line x1="125" y1="365" x2="125" y2="490" stroke="#6d82a8" stroke-width="14" stroke-linecap="round" />
      <line x1="455" y1="365" x2="455" y2="490" stroke="#6d82a8" stroke-width="14" stroke-linecap="round" />
      <line x1="125" y1="435" x2="455" y2="435" stroke="#3c537d" stroke-width="10" />
      <rect x="95" y="322" width="290" height="44" rx="18" fill="#3b66db" />
      <rect x="382" y="295" width="108" height="42" rx="18" transform="rotate(-18 436 316)" fill="#4c7dff" />
      <!-- Bouncing blue stability ball -->
      <g id="physioBall">
        <circle cx="555" cy="422" r="64" fill="#ff4d5e" />
        <path d="M 498 405 Q 555 438 612 405" fill="none" stroke="#ff8f9a" stroke-width="7" stroke-linecap="round" />
      </g>
      ${wallClockSvg(655, 168, 44, 0)}
    `,
    hookGsap: `
      ${CLOCK_TICK_GSAP}
      tl.fromTo("#physioBall", { y: -24 }, { y: 0, duration: 0.48, repeat: 3, yoyo: true, ease: "power1.inOut" }, 0);
    `,
    s2Cap: "Cut no-shows with texts",
    senderHeader: "Summit View Physio",
    timeHeader: "Thu · 3:00 PM",
    bubble1Lines: [
      "Bookfront for Summit Physio:",
      "Follow-up tomorrow at 3:00 PM.",
    ],
    bubble1Link: "Tap to move or cancel.",
    bubble2Text: "Patient confirmed: 3:00 PM",
    iconPair: "calendar-sms",
    s3Lines: ["Fewer no-shows with", "online booking and", "text reminders."],
    s3AccentIdx: 1,
    caption:
      "Gap hours from forgotten follow-up visits hurt the whole clinic schedule. With Bookfront, patients book online in under a minute and opted-in clients get automatic confirmation and reminder texts with a link to move or cancel. More at bookfront.ca",
    hashtags: ["#PhysioClinic", "#ClinicBooking", "#CanadianHealthcare"],
  },
  {
    slug: "09-auto-repair-ai",
    kind: "ai",
    trade: "Auto repair",
    musicOffset: 73,
    kicker: "UNDER THE LIFT · RINGING",
    hookLines: ["Greasy gloves under a lift", "when a customer calls?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="485" width="820" height="105" fill="#09101d" />
      <line x1="0" y1="485" x2="820" y2="485" stroke="#223559" stroke-width="4" />
      <!-- Two-post hydraulic car lift -->
      <rect x="78" y="90" width="24" height="395" fill="#4b628a" />
      <rect x="468" y="90" width="24" height="395" fill="#4b628a" />
      <rect x="65" y="218" width="440" height="16" rx="6" fill="#f0a400" />
      <!-- Raised car body -->
      <path d="M 105 215 L 125 155 L 195 112 L 365 112 L 435 155 L 460 215 Z" fill="#3b66db" />
      <path d="M 205 124 L 355 124 L 402 158 L 162 158 Z" fill="#9cb7ff" />
      <g id="frontWheel" transform="translate(175, 215)">
        <circle cx="0" cy="0" r="36" fill="#131f35" stroke="#eef2f8" stroke-width="8" />
        <line x1="-22" y1="0" x2="22" y2="0" stroke="#ff4d5e" stroke-width="6" />
      </g>
      <circle cx="390" cy="215" r="36" fill="#131f35" stroke="#eef2f8" stroke-width="8" />
      <!-- Mechanic on creeper underneath -->
      <rect x="150" y="462" width="250" height="14" rx="7" fill="#ff4d5e" />
      <rect x="208" y="420" width="148" height="42" rx="18" fill="#2c3e63" />
      <circle cx="176" cy="434" r="28" fill="#f4c7a1" />
      <g id="mechanicArm">
        <line x1="236" y1="426" x2="255" y2="278" stroke="#f4c7a1" stroke-width="20" stroke-linecap="round" />
        <rect x="242" y="248" width="32" height="24" rx="6" fill="#eef2f8" />
      </g>
      ${phoneBuzzSvg(658, 436)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#frontWheel", { rotation: 0, svgOrigin: "0 0" }, { rotation: 160, svgOrigin: "0 0", duration: 1.85, ease: "power1.inOut" }, 0);
      tl.fromTo("#mechanicArm", { rotation: -4, svgOrigin: "236 426" }, { rotation: 5, svgOrigin: "236 426", duration: 0.35, repeat: 4, yoyo: true, ease: "sine.inOut" }, 0.05);
    `,
    s2Cap: "Trained on your shop",
    shopHeader: "Ironwood Auto · Call",
    chat1: ["Ironwood Auto Repair. I'm an", "automated assistant.", "How can I help?"],
    chat2: ["Brake check open this Friday?"],
    chat3: ["Friday at 8:30 AM is open.", "Booked under Alex"],
    chat4: ["Bay booked: Fri 8:30 AM", "Calendar + text updated"],
    iconPair: "phone-calendar",
    s3Lines: ["Trained on your shop.", "Answers and books", "in the hours you choose."],
    s3AccentIdx: 1,
    caption:
      "Wiping down greasy gloves every time the shop phone rings slows the whole bay down. Bookfront trains a Custom AI Receptionist on your auto shop's services, hours, and policies—answering up to 2 calls at once on the hours you choose. Details at bookfront.ca",
    hashtags: ["#AutoRepairShop", "#CanadianMechanic", "#AIReceptionist"],
  },
  {
    slug: "10-pet-groomer-booking",
    kind: "booking",
    trade: "Pet groomer",
    musicOffset: 93,
    kicker: "SUDS FLYING · NEW BOOKING",
    hookLines: ["Soap on the doodle", "and clients trying to book?"],
    hookAccentIdx: 1,
    svg: `
      <rect x="0" y="490" width="820" height="110" fill="#09101d" />
      <line x1="0" y1="490" x2="820" y2="490" stroke="#1f3050" stroke-width="4" />
      <!-- Stainless grooming tub -->
      <rect x="95" y="315" width="380" height="140" rx="22" fill="#4b628a" stroke="#cbd6ea" stroke-width="6" />
      <line x1="145" y1="455" x2="145" y2="490" stroke="#6d82a8" stroke-width="14" />
      <line x1="425" y1="455" x2="425" y2="490" stroke="#6d82a8" stroke-width="14" />
      <!-- Fluffy golden doodle in suds -->
      <g id="happyDog">
        <circle cx="285" cy="268" r="56" fill="#e6ac65" />
        <ellipse cx="232" cy="266" rx="20" ry="36" fill="#c98b42" />
        <ellipse cx="338" cy="266" rx="20" ry="36" fill="#c98b42" />
        <circle cx="268" cy="256" r="6.5" fill="#0c1422" />
        <circle cx="302" cy="256" r="6.5" fill="#0c1422" />
        <ellipse cx="285" cy="276" rx="11" ry="8" fill="#0c1422" />
        <!-- White foam crown -->
        <circle cx="258" cy="214" r="22" fill="#eef2f8" />
        <circle cx="286" cy="204" r="26" fill="#ffffff" />
        <circle cx="314" cy="216" r="20" fill="#eef2f8" />
      </g>
      <!-- Tub rim foam -->
      <circle cx="155" cy="312" r="24" fill="#eef2f8" />
      <circle cx="202" cy="308" r="28" fill="#ffffff" />
      <circle cx="368" cy="308" r="26" fill="#ffffff" />
      <circle cx="416" cy="314" r="22" fill="#eef2f8" />
      <!-- Floating soap bubbles -->
      <g id="soapBubbles">
        <circle cx="185" cy="170" r="18" fill="rgba(156, 183, 255, 0.25)" stroke="#9cb7ff" stroke-width="4" />
        <circle cx="385" cy="155" r="24" fill="rgba(255, 133, 145, 0.22)" stroke="#ff8591" stroke-width="4" />
        <circle cx="448" cy="215" r="15" fill="rgba(156, 183, 255, 0.25)" stroke="#9cb7ff" stroke-width="4" />
      </g>
      ${phoneBuzzSvg(658, 430)}
    `,
    hookGsap: `
      ${PHONE_BUZZ_GSAP}
      tl.fromTo("#happyDog", { rotation: -5, svgOrigin: "285 315" }, { rotation: 5, svgOrigin: "285 315", duration: 0.24, repeat: 7, yoyo: true, ease: "sine.inOut" }, 0);
      tl.fromTo("#soapBubbles", { y: 18, opacity: 0.95 }, { y: -52, opacity: 0.35, duration: 1.85, ease: "sine.out" }, 0);
    `,
    s2Cap: "Bookings run on their own",
    senderHeader: "Sudsy Paws Grooming",
    timeHeader: "Sat · 11:00 AM",
    bubble1Lines: [
      "Full Groom · Barnaby",
      "Booked online: Sat 11:00 AM.",
    ],
    bubble1Link: "Confirmation + reminders set.",
    bubble2Text: "Text reminders sent for you",
    iconPair: "calendar-sms",
    s3Lines: ["Online booking and", "text reminders,", "built and run for you."],
    s3AccentIdx: 1,
    caption:
      "Hands full of puppy shampoo when pet parents want to book Saturdays? Bookfront builds your grooming website, sets up online booking, and sends confirmation and reminder texts for you—with nothing new to wrestle with. Visit bookfront.ca",
    hashtags: ["#PetGroomer", "#DogGroomingCanada", "#OnlineBooking"],
  },
];

function iconTileSvg(type) {
  if (type === "phone") {
    return `<svg viewBox="0 0 64 64" width="80" height="80" aria-hidden="true"><path d="M18 14 h8 l4 10 l-5 4 a22 22 0 0 0 11 11 l4 -5 l10 4 v8 a6 6 0 0 1 -6 6 A34 34 0 0 1 12 20 a6 6 0 0 1 6 -6 z" fill="#ff4d5e" /></svg>`;
  }
  if (type === "calendar") {
    return `<svg viewBox="0 0 64 64" width="80" height="80" aria-hidden="true"><rect x="8" y="12" width="48" height="44" rx="10" fill="#4c7dff" /><rect x="8" y="12" width="48" height="14" rx="6" fill="#eef2f8" /><rect x="18" y="6" width="6" height="12" rx="3" fill="#ff4d5e" /><rect x="40" y="6" width="6" height="12" rx="3" fill="#ff4d5e" /><path d="M22 38 l7 7 l14 -14" fill="none" stroke="#eef2f8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" /></svg>`;
  }
  return `<svg viewBox="0 0 64 64" width="80" height="80" aria-hidden="true"><path d="M10 14 h44 a6 6 0 0 1 6 6 v24 a6 6 0 0 1 -6 6 h-26 l-12 10 v-10 h-6 a6 6 0 0 1 -6 -6 v-24 a6 6 0 0 1 6 -6 z" fill="#ff4d5e" /><rect x="18" y="25" width="28" height="5" rx="2.5" fill="#070d18" /><rect x="18" y="35" width="18" height="5" rx="2.5" fill="#070d18" /></svg>`;
}

function renderHtml(v) {
  const isAi = v.kind === "ai";
  const totalDur = isAi ? 9.5 : 8.5;
  const s2Dur = isAi ? 5.2 : 4.2;
  const s3Start = isAi ? 7.2 : 6.2;
  const s3Dur = 2.3;
  const [iconA, iconB] =
    v.iconPair === "phone-calendar"
      ? ["phone", "calendar"]
      : v.iconPair === "phone-sms"
        ? ["phone", "sms"]
        : ["calendar", "sms"];

  const hookSpans = v.hookLines
    .map((line, i) => `<span${i === v.hookAccentIdx ? ' class="red"' : ""}>${line}</span>`)
    .join("\n            ");

  const s3Spans = v.s3Lines
    .map((line, i) => `<span${i === v.s3AccentIdx ? ' class="red"' : ""}>${line}</span>`)
    .join("\n            ");

  const scene2Markup = isAi
    ? `
      <div id="s2" class="clip" data-start="2" data-duration="${s2Dur}" data-track-index="1">
        <div class="stage">
          <p id="s2Cap" class="display cap-heading"><span>${v.s2Cap}</span></p>
          <div id="callCard" class="call-card">
            <div class="call-header">
              <span class="call-title">${v.shopHeader}</span>
              <div id="waveMini" class="wave-mini">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>
            <div id="chat1" class="chat-ai">
              <span class="role-tag">AI ASSISTANT</span>
              ${v.chat1.map((l) => `<div>${l}</div>`).join("")}
            </div>
            <div id="chat2" class="chat-caller">
              <span class="role-tag caller">CALLER</span>
              ${v.chat2.map((l) => `<div>${l}</div>`).join("")}
            </div>
            <div id="chat3" class="chat-ai">
              <span class="role-tag">AI ASSISTANT</span>
              ${v.chat3.map((l, idx) => `<div>${l}${idx === v.chat3.length - 1 ? ' <span class="check-mark">✓</span>' : ""}</div>`).join("")}
            </div>
            <div id="chat4" class="sms-confirm-bar">
              ${v.chat4.map((l, idx) => `<div>${l}${idx === v.chat4.length - 1 ? ' <span class="check-mark">✓</span>' : ""}</div>`).join("")}
            </div>
          </div>
        </div>
      </div>`
    : `
      <div id="s2" class="clip" data-start="2" data-duration="${s2Dur}" data-track-index="1">
        <div class="stage">
          <p id="s2Cap" class="display cap-heading"><span>${v.s2Cap}</span></p>
          <div id="phoneCard" class="phone-frame">
            <div class="phone-notch"></div>
            <div class="phone-header">
              <span class="phone-sender">${v.senderHeader}</span>
              <span class="phone-time">${v.timeHeader}</span>
            </div>
            <div id="bubble1" class="sms-bubble">
              ${v.bubble1Lines.map((l) => `<div>${l}</div>`).join("")}
              <div class="sms-link">${v.bubble1Link}</div>
            </div>
            <div id="bubble2" class="sms-confirm">
              <span>${v.bubble2Text} </span><span class="check-mark">✓</span>
            </div>
          </div>
        </div>
      </div>`;

  const usesClockAudio = v.slug === "02-dental-booking" || v.slug === "08-physio-booking";
  const hookSfx = usesClockAudio
    ? `
      <audio id="sfxTick1" data-start="0.05" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/tick.wav"></audio>
      <audio id="sfxTock1" data-start="0.55" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/tock.wav"></audio>
      <audio id="sfxTick2" data-start="1.05" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/tick.wav"></audio>
      <audio id="sfxTock2" data-start="1.55" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/tock.wav"></audio>`
    : v.slug === "04-salon-booking"
      ? `
      <audio id="sfxPopHook1" data-start="0.12" data-duration="0.09" data-volume="0.82" data-track-index="3" src="assets/sfx/pop.wav"></audio>
      <audio id="sfxPopHook2" data-start="0.62" data-duration="0.09" data-volume="0.82" data-track-index="3" src="assets/sfx/pop.wav"></audio>
      <audio id="sfxPingHook" data-start="1.15" data-duration="0.42" data-volume="0.82" data-track-index="3" src="assets/sfx/ping.wav"></audio>`
      : `
      <audio id="sfxBuzz1" data-start="0.06" data-duration="0.52" data-volume="0.88" data-track-index="3" src="assets/sfx/buzz.wav"></audio>
      <audio id="sfxBuzz2" data-start="0.98" data-duration="0.52" data-volume="0.88" data-track-index="3" src="assets/sfx/buzz.wav"></audio>`;

  const scene2Sfx = isAi
    ? `
      <audio id="sfxPop1" data-start="2.16" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/pop.wav"></audio>
      <audio id="sfxPop2" data-start="3.25" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/pop.wav"></audio>
      <audio id="sfxPop3" data-start="4.3" data-duration="0.09" data-volume="0.85" data-track-index="3" src="assets/sfx/pop.wav"></audio>
      <audio id="sfxConfirm" data-start="5.35" data-duration="0.48" data-volume="0.95" data-track-index="3" src="assets/sfx/confirm.wav"></audio>`
    : `
      <audio id="sfxPing" data-start="2.28" data-duration="0.42" data-volume="0.95" data-track-index="3" src="assets/sfx/ping.wav"></audio>
      <audio id="sfxConfirm" data-start="4.0" data-duration="0.48" data-volume="0.95" data-track-index="3" src="assets/sfx/confirm.wav"></audio>`;

  const scene2Gsap = isAi
    ? `
      tl.fromTo("#s2Cap", { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.26, ease: "power3.out" }, 2.02);
      tl.fromTo("#callCard", { opacity: 0, y: 78 }, { opacity: 1, y: 0, duration: 0.32, ease: "expo.out" }, 2.0);
      const bars = [0.35, 0.9, 0.55, 1.0, 0.45];
      document.querySelectorAll("#waveMini span").forEach((bar, i) => {
        tl.fromTo(bar, { scaleY: 0.25 }, { scaleY: bars[i], duration: 0.22, repeat: 20, yoyo: true, ease: "sine.inOut" }, 2.05 + i * 0.04);
      });
      tl.fromTo("#chat1", { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "back.out(1.3)" }, 2.16);
      tl.fromTo("#chat2", { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "back.out(1.3)" }, 3.25);
      tl.fromTo("#chat3", { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "back.out(1.3)" }, 4.3);
      tl.fromTo("#chat4", { opacity: 0, y: 20, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "back.out(1.5)" }, 5.35);`
    : `
      tl.fromTo("#s2Cap", { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.26, ease: "power3.out" }, 2.02);
      tl.fromTo("#phoneCard", { opacity: 0, y: 88 }, { opacity: 1, y: 0, duration: 0.34, ease: "expo.out" }, 2.0);
      tl.fromTo("#bubble1", { opacity: 0, y: 24, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.4)" }, 2.28);
      tl.fromTo("#bubble2", { opacity: 0, y: 22, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.6)" }, 4.0);
      tl.to("#bubble2", { scale: 1.03, duration: 0.24, yoyo: true, repeat: 1, ease: "sine.inOut" }, 5.1);`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Bookfront — ${v.slug}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face {
        font-family: "Unbounded";
        src: url("assets/fonts/unbounded.woff2") format("woff2");
        font-weight: 200 900;
        font-display: block;
      }
      @font-face {
        font-family: "Onest";
        src: url("assets/fonts/onest.woff2") format("woff2");
        font-weight: 100 900;
        font-display: block;
      }
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      html,
      body {
        width: 1080px;
        height: 1920px;
        margin: 0;
        background: #070d18;
      }
      #root {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #070d18;
        color: #eef2f8;
        font-family: "Onest", sans-serif;
      }
      .bg-plate {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 46% 36%, rgba(255, 77, 94, 0.13), transparent 52%),
          radial-gradient(circle at 48% 64%, rgba(76, 125, 255, 0.11), transparent 56%),
          #070d18;
      }
      .clip {
        position: absolute;
        inset: 0;
      }
      /* Strictly inside safe zones: top >= 255px, bottom <= 1310px (clears 400+ px bottom & right action rail) */
      .stage {
        position: absolute;
        left: 132px;
        width: 684px;
        top: 255px;
        height: 1055px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      .display {
        font-family: "Unbounded", sans-serif;
        font-weight: 800;
        line-height: 1.14;
        letter-spacing: -0.02em;
      }
      .red {
        color: #ff4d5e;
      }
      .kicker-pill {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        background: #131f35;
        border: 2px solid #2b3f66;
        color: #eef2f8;
        font-family: "Unbounded", sans-serif;
        font-weight: 700;
        font-size: 28px;
        padding: 14px 26px;
        border-radius: 999px;
        margin-bottom: 26px;
      }
      .kicker-dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #ff4d5e;
        display: inline-block;
      }
      .cartoon-card {
        width: 678px;
        height: 485px;
        background: #0c1422;
        border: 3px solid #223354;
        border-radius: 36px;
        position: relative;
        overflow: hidden;
        margin-bottom: 28px;
        box-shadow: 0 28px 60px rgba(0, 0, 0, 0.45);
      }
      .cartoon-card svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .hook-title {
        font-size: 44px;
        width: 100%;
        color: #eef2f8;
      }
      .hook-title span {
        display: block;
      }
      .cap-heading {
        font-size: 35px;
        margin-bottom: 20px;
        color: #eef2f8;
      }
      .phone-frame,
      .call-card {
        width: 678px;
        background: #0c1422;
        border: 4px solid #283c63;
        border-radius: 44px;
        padding: 24px 26px 28px;
        box-shadow: 0 32px 70px rgba(0, 0, 0, 0.55);
        display: flex;
        flex-direction: column;
        gap: 18px;
        text-align: left;
      }
      .phone-notch {
        width: 156px;
        height: 11px;
        border-radius: 999px;
        background: #1e2d4a;
        margin: 0 auto 4px;
      }
      .phone-header,
      .call-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 16px;
        border-bottom: 2px solid #1b2945;
      }
      .phone-sender,
      .call-title {
        font-family: "Unbounded", sans-serif;
        font-weight: 700;
        font-size: 28px;
        color: #eef2f8;
      }
      .phone-time {
        font-size: 28px;
        font-weight: 700;
        color: #b8c5dc;
      }
      .wave-mini {
        display: flex;
        align-items: center;
        gap: 6px;
        height: 32px;
      }
      .wave-mini span {
        width: 7px;
        height: 28px;
        border-radius: 4px;
        background: #ff4d5e;
        display: block;
      }
      .sms-bubble {
        background: #16233b;
        border: 2px solid #2d4470;
        border-radius: 30px 30px 30px 10px;
        padding: 24px 28px;
        color: #eef2f8;
        font-size: 34px;
        font-weight: 700;
        line-height: 1.32;
      }
      .sms-link {
        display: inline-block;
        margin-top: 10px;
        color: #ff7a87;
        font-weight: 800;
      }
      .sms-confirm {
        align-self: flex-end;
        background: #0f2b24;
        border: 3px solid #34d399;
        border-radius: 26px 26px 10px 26px;
        padding: 18px 24px;
        color: #eef2f8;
        font-family: "Unbounded", sans-serif;
        font-size: 28px;
        font-weight: 800;
        line-height: 1.25;
      }
      .chat-ai {
        align-self: flex-start;
        max-width: 95%;
        background: #15223a;
        border: 2px solid #2c436e;
        border-radius: 26px 26px 26px 8px;
        padding: 16px 22px;
        color: #eef2f8;
        font-size: 30px;
        font-weight: 700;
        line-height: 1.28;
      }
      .chat-caller {
        align-self: flex-end;
        max-width: 93%;
        background: #1f3358;
        border: 2px solid #4c7dff;
        border-radius: 26px 26px 8px 26px;
        padding: 16px 22px;
        color: #eef2f8;
        font-size: 30px;
        font-weight: 700;
        line-height: 1.28;
      }
      .role-tag {
        display: block;
        font-family: "Unbounded", sans-serif;
        font-size: 28px;
        font-weight: 800;
        letter-spacing: 0.02em;
        color: #ff8591;
        margin-bottom: 5px;
      }
      .role-tag.caller {
        color: #9cb7ff;
      }
      .sms-confirm-bar {
        background: #0f2b24;
        border: 3px solid #34d399;
        border-radius: 24px;
        padding: 15px 20px;
        color: #eef2f8;
        font-family: "Unbounded", sans-serif;
        font-size: 28px;
        font-weight: 800;
        line-height: 1.28;
      }
      .check-mark {
        color: #34d399;
      }
      .feature-icons {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 28px;
        margin-bottom: 40px;
      }
      .icon-tile {
        width: 152px;
        height: 152px;
        border-radius: 38px;
        background: #111c30;
        border: 3px solid #293e66;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .icon-plus {
        font-family: "Unbounded", sans-serif;
        font-size: 54px;
        font-weight: 800;
        color: #ff4d5e;
      }
      .value-title {
        font-size: 39px;
        line-height: 1.26;
        width: 100%;
      }
      .value-title span {
        display: block;
      }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${totalDur}"
      data-width="1080"
      data-height="1920"
      data-fps="30"
    >
      <div class="bg-plate" data-layout-ignore></div>

      <!-- Scene 1 (0-2 s): Hook question + funny/relatable trade cartoon -->
      <div id="s1" class="clip" data-start="0" data-duration="2" data-track-index="1">
        <div id="s1Stage" class="stage">
          <div class="kicker-pill">
            <span class="kicker-dot"></span>
            <span>${v.kicker}</span>
          </div>
          <div id="cartoonCard" class="cartoon-card">
            <svg viewBox="0 0 820 590" width="820" height="590" aria-hidden="true">${v.svg}</svg>
          </div>
          <h1 id="hookText" class="display hook-title">
            ${hookSpans}
          </h1>
        </div>
      </div>

      <!-- Scene 2: AI call chat or online booking + SMS reminder -->
      ${scene2Markup}

      <!-- Scene 3: True Bookfront value prop (held cleanly before Canada outro) -->
      <div id="s3" class="clip" data-start="${s3Start}" data-duration="${s3Dur}" data-track-index="1">
        <div id="s3Stage" class="stage" data-hold>
          <div id="s3Icons" class="feature-icons">
            <div class="icon-tile">${iconTileSvg(iconA)}</div>
            <span class="icon-plus">+</span>
            <div class="icon-tile">${iconTileSvg(iconB)}</div>
          </div>
          <h2 id="s3Title" class="display value-title">
            ${s3Spans}
          </h2>
        </div>
      </div>

      <!-- Audio: low CC-BY music clip + deterministic WAV SFX -->
      <audio
        id="bgm"
        data-start="0"
        data-duration="${totalDur}"
        data-volume="0.22"
        data-fade-in="0.2"
        data-fade-out="0.65"
        data-track-index="2"
        src="assets/music/track-clip.mp3"
      ></audio>
      ${hookSfx}
      ${scene2Sfx}
    </div>

    <script>
      const tl = gsap.timeline({ paused: true });

      // Scene 1 hook motion
      ${v.hookGsap}

      // Scene 2 product motion
      ${scene2Gsap}

      // Scene 3 value prop (immediately legible at ${s3Start}s so final lines hold >= 2.3s)
      tl.fromTo(
        "#s3Icons",
        { scale: 0.9 },
        { scale: 1, duration: 0.28, ease: "back.out(1.5)" },
        ${s3Start},
      );
      tl.fromTo(
        "#s3Title",
        { y: 18, scale: 0.96 },
        { y: 0, scale: 1, duration: 0.26, ease: "power3.out" },
        ${s3Start},
      );

      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
}

function renderMotionJson(v) {
  const isAi = v.kind === "ai";
  const assertions = isAi
    ? [
        { kind: "appearsBy", selector: "#hookText", bySec: 0.2 },
        { kind: "appearsBy", selector: "#chat1", bySec: 2.6 },
        { kind: "before", a: "#chat1", b: "#chat2" },
        { kind: "before", a: "#chat2", b: "#chat3" },
        { kind: "before", a: "#chat3", b: "#chat4" },
        { kind: "staysInFrame", selector: "#cartoonCard" },
        { kind: "staysInFrame", selector: "#callCard" },
        { kind: "staysInFrame", selector: "#s3Title" },
      ]
    : [
        { kind: "appearsBy", selector: "#hookText", bySec: 0.2 },
        { kind: "appearsBy", selector: "#bubble1", bySec: 2.7 },
        { kind: "before", a: "#bubble1", b: "#bubble2" },
        { kind: "staysInFrame", selector: "#cartoonCard" },
        { kind: "staysInFrame", selector: "#phoneCard" },
        { kind: "staysInFrame", selector: "#s3Title" },
      ];

  return `${JSON.stringify(
    {
      duration: isAi ? 9.5 : 8.5,
      assertions,
    },
    null,
    2,
  )}\n`;
}

function buildAll() {
  const srcTrack = path.join(ROOT, "media/ad-vertical/assets/music/track.mp3");
  const clipCache = new Map();

  for (const v of VIDEOS) {
    const projDir = path.join(HERE, v.slug);
    const fontsDir = path.join(projDir, "assets/fonts");
    const musicDir = path.join(projDir, "assets/music");
    const sfxDir = path.join(projDir, "assets/sfx");

    mkdirSync(fontsDir, { recursive: true });
    mkdirSync(musicDir, { recursive: true });
    makeSfxDir(sfxDir);

    copyFileSync(
      path.join(ROOT, "media/ad-vertical/assets/fonts/unbounded.woff2"),
      path.join(fontsDir, "unbounded.woff2"),
    );
    copyFileSync(
      path.join(ROOT, "media/ad-vertical/assets/fonts/onest.woff2"),
      path.join(fontsDir, "onest.woff2"),
    );

    const clipOut = path.join(musicDir, "track-clip.mp3");
    if (!clipCache.has(v.musicOffset)) {
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-ss",
          String(v.musicOffset),
          "-t",
          "13",
          "-i",
          srcTrack,
          "-c:a",
          "libmp3lame",
          "-b:a",
          "128k",
          "-ar",
          "48000",
          clipOut,
        ],
        { stdio: "ignore" },
      );
      clipCache.set(v.musicOffset, clipOut);
    } else if (!existsSync(clipOut) || clipCache.get(v.musicOffset) !== clipOut) {
      copyFileSync(clipCache.get(v.musicOffset), clipOut);
    }

    writeFileSync(
      path.join(projDir, "hyperframes.json"),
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

    writeFileSync(path.join(projDir, "index.html"), renderHtml(v));
    writeFileSync(path.join(projDir, "index.motion.json"), renderMotionJson(v));
  }

  mkdirSync(path.join(HERE, "renders"), { recursive: true });
  console.log(`Built ${VIDEOS.length} HyperFrames projects in ${HERE}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildAll();
}
