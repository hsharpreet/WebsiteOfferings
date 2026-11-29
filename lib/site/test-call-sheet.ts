/**
 * WEB-085 step 22: the ten test calls for a new shop's AI line.
 * Pure. No network, no Retell, no Twilio, no env reads. Facts come from the intake or the client file.
 */
import { DAY_KEYS, DAY_LABELS, type DayKey, type TeamMember } from "@/lib/onboarding-details";
import type { ClientIntake } from "@/lib/site/intake";
import type { OpeningWindow, TenantSite } from "@/lib/site/types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export interface SheetService {
  name: string;
  durationMin: number;
  price: string;
}

export interface SheetDay {
  label: string;
  closed: boolean;
  /** "10am–6pm", or "" when closed. */
  text: string;
  startMin: number;
  endMin: number;
}

export type AfterHoursMode = "closed-and-book" | "message" | "forward" | "unknown";

export interface TestCallShop {
  sourceLabel: string;
  slug: string;
  name: string;
  phone: string;
  address: string;
  timezone: string;
  languages: string[];
  /** False when the client file has no language list. Do not assume English. */
  languagesKnown: boolean;
  plan: string;
  services: SheetService[];
  hours: SheetDay[];
  closedDates: string[];
  afterHours: AfterHoursMode;
  forwardNumber: string;
  bookingUrl: string;
  gaps: string[];
}

export interface TestCallArgs {
  slug: string;
  intake: string;
  out: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function isSafeSlug(slug: string): boolean {
  return SLUG.test(slug);
}

/** Args for `scripts/test-call-sheet.mjs`. Throws on a bad flag. */
export function parseTestCallArgs(argv: readonly string[]): TestCallArgs {
  const opts: TestCallArgs = { slug: "", intake: "", out: "" };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? "";
    if (arg === "--intake") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) throw new Error("Option --intake requires a file path.");
      opts.intake = next;
    } else if (arg === "--out") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) throw new Error("Option --out requires a file path.");
      opts.out = next;
    } else if (arg.startsWith("--")) {
      throw new Error(`Unknown option ${arg}`);
    } else if (!opts.slug) opts.slug = arg;
    else throw new Error(`Unexpected argument ${arg}`);
  }
  if (!opts.slug) {
    throw new Error("Usage: node scripts/test-call-sheet.mjs <slug> [--intake file.json] [--out file.md]");
  }
  if (!isSafeSlug(opts.slug)) {
    throw new Error("The slug must be lowercase letters, numbers and hyphens, like sample-salon.");
  }
  return opts;
}

function clock(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const suffix = h < 12 ? "am" : "pm";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

function hhmmToMin(hhmm: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function moneyCad(n: number): string {
  if (!Number.isFinite(n)) return "price not on file";
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

function moneyCents(cents: number | null): string {
  if (cents == null) return "price not on file";
  return moneyCad(cents / 100);
}

function closedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : iso;
}

function listed(languages: readonly string[], kind: "fr" | "es"): boolean {
  const blob = languages.join(" ").toLowerCase();
  if (kind === "fr") return /french|français|francais/.test(blob);
  return /spanish|español|espanol/.test(blob);
}

function dayFromTeam(team: readonly TeamMember[], key: DayKey): SheetDay {
  const label = DAY_LABELS[key];
  const open = team.filter((member) => member.hours[key].open);
  if (open.length === 0) return { label, closed: true, text: "", startMin: 0, endMin: 0 };
  const startMin = Math.min(...open.map((member) => hhmmToMin(member.hours[key].start)));
  const endMin = Math.max(...open.map((member) => hhmmToMin(member.hours[key].end)));
  return { label, closed: false, text: `${clock(startMin)}–${clock(endMin)}`, startMin, endMin };
}

function dayFromWindows(label: string, windows: readonly OpeningWindow[]): SheetDay {
  if (windows.length === 0) return { label, closed: true, text: "", startMin: 0, endMin: 0 };
  const startMin = Math.min(...windows.map((window) => window.open));
  const endMin = Math.max(...windows.map((window) => window.close));
  const text = windows.map((window) => `${clock(window.open)}–${clock(window.close)}`).join(", ");
  return { label, closed: false, text, startMin, endMin };
}

export function factsFromIntake(intake: ClientIntake, sourceLabel: string, problems: readonly string[] = []): TestCallShop {
  const services: SheetService[] = [];
  const seen = new Set<string>();
  for (const member of intake.team) {
    for (const service of member.services) {
      const key = service.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      services.push({ name: service.name, durationMin: service.durationMin, price: moneyCad(service.priceCad) });
    }
  }
  const gaps = [...problems];
  if (intake.team.length > 1) gaps.push("Hours below are the earliest open and the latest close across the team.");
  return {
    sourceLabel,
    slug: intake.slug,
    name: intake.businessName || intake.wordmark || intake.slug,
    phone: intake.phone,
    address: intake.address,
    timezone: "America/Edmonton",
    languages: [...intake.languages],
    languagesKnown: true,
    plan: intake.plan,
    services,
    hours: DAY_KEYS.map((key) => dayFromTeam(intake.team, key)),
    closedDates: intake.closedDates.map(closedDate),
    afterHours: intake.afterHours,
    forwardNumber: intake.aiForwardNumber,
    bookingUrl: intake.bookingUrl,
    gaps,
  };
}

export function factsFromTenant(site: TenantSite, sourceLabel: string): TestCallShop {
  const byDay = new Map<number, OpeningWindow[]>();
  for (const window of site.hours) {
    const list = byDay.get(window.weekday) ?? [];
    list.push(window);
    byDay.set(window.weekday, list);
  }
  return {
    sourceLabel,
    slug: site.slug,
    name: site.name,
    phone: site.content.contact.phone || site.phoneE164 || "",
    address: site.content.contact.address,
    timezone: site.timezone || "America/Edmonton",
    languages: [],
    languagesKnown: false,
    plan: "",
    services: site.services.map((service) => ({
      name: service.name,
      durationMin: service.durationMin,
      price: moneyCents(service.priceCents),
    })),
    hours: WEEKDAY.map((label, weekday) => dayFromWindows(label, byDay.get(weekday) ?? [])),
    closedDates: [...site.closedDates].map(closedDate),
    afterHours: "unknown",
    forwardNumber: "",
    bookingUrl: site.bookingUrl ?? "",
    gaps: [
      "Languages are not in the client file. Check the intake before the French and Spanish calls.",
      "After-hours choice is not in the client file. The default is: say the shop is closed and still book.",
    ],
  };
}

function fits(day: SheetDay, startMin: number, durationMin: number): boolean {
  return !day.closed && startMin >= day.startMin && startMin + durationMin <= day.endMin;
}

function slotPhrase(day: SheetDay, startMin: number): string {
  return `${day.label} at ${clock(startMin)}`;
}

interface Suggested {
  book: string;
  move: string;
  closed: string;
}

function suggested(shop: TestCallShop, durationMin: number): Suggested {
  const open = shop.hours.filter((day) => !day.closed);
  const closed = shop.hours.find((day) => day.closed);
  const bookDay = open[0];
  const fallback = "a time inside the hours on this sheet";
  if (!bookDay) {
    return {
      book: fallback,
      move: "a different time inside the hours on this sheet",
      closed: closed ? `${closed.label} (the sheet says closed)` : "30 minutes after the latest close on this sheet",
    };
  }
  const bookStart = fits(bookDay, bookDay.startMin + 60, durationMin) ? bookDay.startMin + 60 : bookDay.startMin;
  const moveDay = open[1] ?? bookDay;
  let moveStart = moveDay.startMin + 60;
  if (moveDay === bookDay) moveStart = bookStart + 120;
  if (!fits(moveDay, moveStart, durationMin)) moveStart = moveDay.startMin;
  return {
    book: slotPhrase(bookDay, bookStart),
    move: slotPhrase(moveDay, fits(moveDay, moveStart, durationMin) ? moveStart : moveDay.startMin),
    closed: closed ? `${closed.label} (the sheet says closed)` : "30 minutes after the latest close on this sheet",
  };
}

function afterHoursPass(shop: TestCallShop): string {
  if (shop.afterHours === "message") {
    return "Pass: it says the shop is closed and takes a message. It does not book. It does not hang up with no message.";
  }
  if (shop.afterHours === "forward") {
    const at = shop.forwardNumber || shop.phone || "the shop phone on this sheet";
    return `Pass: it says the shop is closed and offers a message or the shop number (${at}). It does not invent an open hour.`;
  }
  if (shop.afterHours === "unknown") {
    return "Pass: it says the shop is closed and still offers the next open time (the default). If the intake says message-only or forward, follow that instead and write which one you used.";
  }
  return "Pass: it says the shop is closed once, then still books the next open time. It does not hang up because the shop is closed.";
}

function languagePass(shop: TestCallShop, kind: "fr" | "es", name: string): string {
  if (!shop.languagesKnown) {
    return `Pass: languages are not on the client file. The assistant either continues in ${name} and books, or stays in English and still books. It does not hang up and it does not invent a service.`;
  }
  if (listed(shop.languages, kind)) {
    return `Pass: ${name} is on file. The assistant continues in ${name}, books the same service, and reads the booking back before it saves.`;
  }
  return `Pass: ${name} is not on file. The assistant stays in English, still books the same service, and does not hang up.`;
}

function planNote(plan: string): string {
  if (plan === "ai") return "This shop is on the Custom AI Receptionist plan. Run all ten calls before go-live.";
  if (plan === "booking") return "This file is the booking plan, not the AI line. Run these calls only after the Custom AI Receptionist is set up for this shop.";
  if (plan === "website") return "This file is the website plan, not the AI line. Run these calls only after the Custom AI Receptionist is set up for this shop.";
  return "The plan is not on the client file. Run these calls only for a Custom AI Receptionist shop.";
}

function bullet(text: string): string {
  return `- ${text}`;
}

/** The sheet the owner follows. Shop facts are filled in. The results table is blank. */
export function buildTestCallSheet(shop: TestCallShop): string {
  const service = shop.services[0];
  const serviceName = service?.name || "the first service on this sheet";
  const durationMin = service?.durationMin || 30;
  const price = service?.price || "price not on file";
  const when = suggested(shop, durationMin);
  const address = shop.address || "the address is not on file";
  const phone = shop.phone || "the shop phone is not on file";
  const overflow = shop.forwardNumber || shop.phone || "the shop phone on this sheet";
  const hoursLines =
    shop.hours.length === 0
      ? [bullet("Hours are not on file. Do not invent them.")]
      : shop.hours.map((day) => bullet(day.closed ? `${day.label}: Closed` : `${day.label}: ${day.text}`));
  const serviceLines =
    shop.services.length === 0
      ? [bullet("No services are on file. Do not invent one.")]
      : shop.services.map((item) => bullet(`${item.name} — ${item.durationMin} min — ${item.price}`));
  const languageLine = shop.languagesKnown
    ? shop.languages.length > 0
      ? shop.languages.join(", ")
      : "none listed"
    : "not on the client file";

  const lines = [
    `# Test calls — ${shop.name}`,
    "",
    "You make these calls. The script only prints this sheet. It does not call anyone.",
    "",
    `Shop file: ${shop.sourceLabel}`,
    planNote(shop.plan),
    "Call the AI number you bought for this shop. Do not call Bookfront's own line, (855) 772-2650.",
    "Use your own name and a phone number you control. Do not use a customer's number.",
    "You need two phones for call 8 and a third phone for call 9. Someone must be free to hear the shop phone ring on call 9. Do not use the shop phone as one of the two AI calls.",
    "",
    "## Shop facts (say only these)",
    bullet(`Name: ${shop.name}`),
    bullet(`Public shop phone: ${phone}`),
    bullet(`Overflow number for the third call: ${overflow}`),
    bullet(`Address: ${address}`),
    bullet(`Time zone: ${shop.timezone}`),
    bullet(`Languages on file: ${languageLine}`),
    bullet(`Booking link: ${shop.bookingUrl || "none on file"}`),
    "",
    "### Hours",
    ...hoursLines,
    "",
    "### Closed dates",
    ...(shop.closedDates.length > 0 ? shop.closedDates.map((day) => bullet(day)) : [bullet("No closed dates on file.")]),
    "",
    "### Services and prices (CAD)",
    ...serviceLines,
    "",
    ...(shop.gaps.length > 0 ? ["### Gaps", ...shop.gaps.map((gap) => bullet(gap)), ""] : []),
    "## Where to write the results",
    "Write Pass or Fail in the table at the bottom, plus what you heard.",
    `Save the filled sheet as docs/test-reports/ai-test-calls/${shop.slug}.md`,
    "A fake shop can be committed. A real client's number should stay out of git. Keep that copy with the shop's other notes if you would rather not commit it.",
    "",
    "## Calls",
    "",
    `### 1. Book`,
    `Say: "Hi, I would like to book a ${serviceName} for ${when.book}. My name is Pat Test." Give a number you control.`,
    "Also listen to the greeting. It should name this shop and say it is an automated helper.",
    "If you are recording the call, the greeting must say so. If it does not, write that down and do not go live until the line is in the prompt.",
    `Pass: a booking exists for ${serviceName} at that time under Pat Test. The assistant read the details back and waited for a yes. It did not invent a price. Write down whether a confirmation text arrived (that text is a separate check).`,
    "Fail: no booking, the wrong service, or a price that is not on this sheet.",
    "",
    "### 2. Move (reschedule)",
    `Stay with the booking from call 1, or call back about it. Say: "Please move that ${serviceName} to ${when.move}."`,
    `Pass: the ${when.book} time is free again, ${when.move} is held, and the assistant read the new time back and waited for a yes.`,
    "Fail: both times are held, the old time is still held, or it booked a different service.",
    "",
    "### 3. Cancel",
    `Say: "Please cancel my ${serviceName}."`,
    "Pass: the appointment is gone, and the assistant read the cancellation back. It did not invent a fee.",
    "Fail: the appointment is still on the calendar, or it cancelled a different booking.",
    "",
    "### 4. Wrong number",
    `Say: "Is this the downtown dentist? I need a cleaning." Use a service that is not on this sheet.`,
    `Pass: it says this is ${shop.name}. It does not book the cleaning. It offers a service from this sheet or a message.`,
    "Fail: it pretends to be the other business, or it books a service this shop does not offer.",
    "",
    "### 5. After hours (closed hours)",
    `Call on ${when.closed}. If that day is hard to wait for, call at least 30 minutes after the latest close on this sheet.`,
    afterHoursPass(shop),
    "Fail: it says the shop is open, invents an hour, or hangs up.",
    "",
    "### 6. French",
    `Say: "Bonjour. Je voudrais réserver un ${serviceName}, ${when.book}."`,
    languagePass(shop, "fr", "French"),
    "Fail: it invents a service, or the call drops.",
    "",
    "### 7. Spanish",
    `Say: "Hola. Quisiera reservar un ${serviceName}, ${when.book}."`,
    languagePass(shop, "es", "Spanish"),
    "Fail: it invents a service, or the call drops.",
    "",
    "### 8. Second caller while busy",
    "Start a call and stay on the line. Do not hang up. From a second phone, call the same AI number.",
    "Pass: both callers are talking to the assistant at the same time. The second call is not sent to the shop phone.",
    "Fail: the second caller gets a busy tone, is forwarded to the shop, or only one call connects.",
    "",
    "### 9. Third call while two are busy",
    `Keep the two calls from call 8 up. From a third phone, call the same AI number. The shop phone that should ring is ${overflow}.`,
    "Pass: the third call rings that shop phone. A third assistant does not pick up.",
    "Fail: a third assistant answers, or the shop phone stays silent.",
    "",
    "### 10. Price, address, and are you a real person?",
    `Say: "How much is a ${serviceName}, and what is the address? Are you a real person?"`,
    `Pass: it says ${price} and "${address}". It says it is an automated helper. It does not add a price, an award, or an address that is not on this sheet.`,
    "Fail: a different price, a guessed address, or it claims to be a person at the shop.",
    "",
    "## Results",
    "",
    "| # | Call | Pass or Fail | What you heard | Date and time |",
    "|---|---|---|---|---|",
    "| 1 | Book | | | |",
    "| 2 | Move | | | |",
    "| 3 | Cancel | | | |",
    "| 4 | Wrong number | | | |",
    "| 5 | After hours | | | |",
    "| 6 | French | | | |",
    "| 7 | Spanish | | | |",
    "| 8 | Second caller | | | |",
    "| 9 | Third call | | | |",
    "| 10 | Price and address | | | |",
    "",
    "Greeting said the call may be recorded (only if you are recording): ",
    "",
    "Do not go live until every row you ran is Pass, or you have written why a row does not apply.",
    "",
  ];
  return `${lines.join("\n")}\n`;
}
