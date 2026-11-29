/**
 * WEB-085 step 19: Retell prompt and knowledge base from one intake file.
 * Pure. No network, no Retell API, no env reads. Facts come only from the intake.
 * Spoken lines are English, French and Spanish. Time zone is America/Edmonton.
 */
import { DAY_KEYS, DAY_LABELS, type TeamMember } from "@/lib/onboarding-details";
import type { ClientIntake } from "@/lib/site/intake";

/** Shop clock. Retell's America/Edmonton value has run an hour behind, so the clock variable is Regina (same UTC-6). */
export const SHOP_TIME_ZONE = "America/Edmonton";
export const RETELL_CLOCK = "{{current_time_America/Regina}}";

export interface SpokenLine {
  en: string;
  fr: string;
  es: string;
}

/** Closed-hours lines (D-011: say the shop is closed and, by default, still book). */
export function closedHoursLines(mode: ClientIntake["afterHours"], phone: string): SpokenLine {
  if (mode === "message") {
    return {
      en: "Our shop is closed right now. I can take a message and have the shop call you back.",
      fr: "Notre commerce est fermé en ce moment. Je peux prendre un message pour que le commerce vous rappelle.",
      es: "Nuestro local está cerrado en este momento. Puedo tomar un mensaje para que el local le devuelva la llamada.",
    };
  }
  if (mode === "forward") {
    const at = phone.trim();
    return {
      en: at
        ? `Our shop is closed right now. I can take a message, or you can call the shop at ${at}.`
        : "Our shop is closed right now. I can take a message and have the shop call you back.",
      fr: at
        ? `Notre commerce est fermé en ce moment. Je peux prendre un message, ou vous pouvez appeler le commerce au ${at}.`
        : "Notre commerce est fermé en ce moment. Je peux prendre un message pour que le commerce vous rappelle.",
      es: at
        ? `Nuestro local está cerrado en este momento. Puedo tomar un mensaje, o puede llamar al local al ${at}.`
        : "Nuestro local está cerrado en este momento. Puedo tomar un mensaje para que el local le devuelva la llamada.",
    };
  }
  return {
    en: "Our shop is closed right now. I can still book you the next open time.",
    fr: "Notre commerce est fermé en ce moment. Je peux quand même vous réserver la prochaine heure libre.",
    es: "Nuestro local está cerrado en este momento. Igual puedo reservarle el próximo horario libre.",
  };
}

export function greetingLines(name: string): SpokenLine {
  return {
    en: `Hi, you've reached the ${name} booking assistant. I'm an automated helper.`,
    fr: `Bonjour, vous avez joint l'assistant de réservation de ${name}. Je suis un assistant automatisé.`,
    es: `Hola, llamó al asistente de reservas de ${name}. Soy un asistente automatizado.`,
  };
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

function clock(hhmm: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  if (!match) return hhmm;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const suffix = h < 12 ? "am" : "pm";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

function money(n: number): string {
  if (!Number.isFinite(n)) return "price not on file";
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

function closedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : iso;
}

function hoursBlock(team: readonly TeamMember[]): string[] {
  if (team.length === 0) return ["Hours are not on file. Do not invent opening hours."];
  return DAY_KEYS.map((day) => {
    const label = DAY_LABELS[day];
    const open = team.filter((member) => member.hours[day].open);
    if (open.length === 0) return `${label}: Closed`;
    const same = new Set(open.map((member) => `${member.hours[day].start}-${member.hours[day].end}`));
    if (same.size === 1 && open.length === team.length) {
      const span = open[0].hours[day];
      return `${label}: ${clock(span.start)}–${clock(span.end)}`;
    }
    const parts = open.map((member) => `${member.name} ${clock(member.hours[day].start)}–${clock(member.hours[day].end)}`);
    return `${label}: ${parts.join("; ")}`;
  });
}

interface ServiceRow {
  name: string;
  durationMin: number;
  priceCad: number;
  who: string[];
  blurb: string;
}

function serviceRows(intake: ClientIntake): ServiceRow[] {
  const grouped = new Map<string, ServiceRow>();
  for (const member of intake.team) {
    for (const service of member.services) {
      const key = `${service.name.toLowerCase()}|${service.durationMin}|${service.priceCad}`;
      const blurb = intake.serviceBlurbs[service.name.toLowerCase()] ?? "";
      const existing = grouped.get(key);
      if (existing) {
        if (!existing.who.includes(member.name)) existing.who.push(member.name);
      } else {
        grouped.set(key, {
          name: service.name,
          durationMin: service.durationMin,
          priceCad: service.priceCad,
          who: [member.name],
          blurb,
        });
      }
    }
  }
  return [...grouped.values()];
}

function bullet(line: string): string {
  return `- ${line}`;
}

function spoken(title: string, line: SpokenLine): string[] {
  return [`### ${title}`, bullet(`English: ${line.en}`), bullet(`French: ${line.fr}`), bullet(`Spanish: ${line.es}`)];
}

/**
 * Full markdown HQ pastes into Retell (prompt + knowledge base).
 * Omits the owner's email, tax notes and free-text notes so those are not read to callers.
 */
export function buildRetellKb(intake: ClientIntake): string {
  const name = intake.businessName || "this shop";
  const greet = greetingLines(name);
  const closed = closedHoursLines(intake.afterHours, intake.phone);
  const languages = intake.languages.length > 0 ? intake.languages.join(", ") : "English (none were listed; use English)";
  const address = intake.address.trim()
    ? intake.address.trim()
    : "Exact street address is not on file. Say you will confirm it when they book. Do not invent a street address.";
  const services = serviceRows(intake);
  const serviceLines =
    services.length === 0
      ? ["No services are on file. Do not invent a service or a price."]
      : services.map((service) => {
          const blurb = service.blurb ? ` ${service.blurb}` : "";
          return `${service.name} — ${service.durationMin} min — ${money(service.priceCad)} (${service.who.join(", ")}).${blurb}`;
        });
  const teamLines =
    intake.team.length === 0
      ? ["No staff are on file. Do not invent a person's name."]
      : intake.team.map((member) => {
          const role = intake.roles[member.name.toLowerCase()];
          return role ? `${member.name}, ${role}` : member.name;
        });
  const rules = intake.booking;
  const policy = [
    rules.walkInsWelcome
      ? "Walk-ins are welcome when a chair is free. A booking holds the time."
      : "Bookings are by appointment. Do not promise a walk-in chair.",
    `Please give ${rules.cancelNoticeHours} hours' notice to cancel or move a booking.`,
    rules.bufferMin > 0 ? `${rules.bufferMin} minutes between clients.` : "",
    `New bookings need at least ${rules.minNoticeHours} hours' notice.`,
    `Clients can book up to ${rules.maxDaysAhead} days ahead.`,
    rules.payOnline
      ? "The intake says clients can pay online. Never collect a card number on the phone."
      : "Clients pay in the shop (tap, debit, credit or cash). Nothing is charged over the phone. Never collect a card number.",
  ].filter(Boolean);

  const facts = [
    bullet(`Business: ${name}${intake.businessType ? ` (${intake.businessType})` : ""}`),
    intake.wordmark && intake.wordmark !== name ? bullet(`Wordmark: ${intake.wordmark}`) : "",
    intake.tagline ? bullet(`Tagline: ${intake.tagline}`) : "",
    intake.city ? bullet(`City: ${intake.city}`) : bullet("City: not on file. Do not invent one."),
    bullet(`Address: ${address}`),
    intake.phone ? bullet(`Phone: ${intake.phone}`) : bullet("Phone: not on file. Do not invent a number."),
    bullet(`Time zone: ${SHOP_TIME_ZONE} (Mountain Time).`),
    bullet(`Current time variable in Retell: ${RETELL_CLOCK}. Use this clock. Retell's America/Edmonton value has been an hour behind; Regina is the same Mountain clock without that error.`),
    bullet(`Languages on file: ${languages}.`),
    intake.instagram ? bullet(`Instagram: ${intake.instagram}`) : "",
    intake.bookingUrl ? bullet(`Booking page: ${intake.bookingUrl}`) : "",
    intake.smsSenderName ? bullet(`Booking texts use the sender name "${intake.smsSenderName}".`) : "",
  ].filter(Boolean);

  const lines: string[] = [
    `# ${name} — AI receptionist knowledge base`,
    "",
    "Paste the system prompt and the facts below into Retell. This file was generated from the intake. Do not add facts that are not here.",
    "",
    "## 1. Business facts (the only source of truth)",
    ...facts,
    "",
    "### Hours",
    ...hoursBlock(intake.team).map(bullet),
    "",
    "### Closed dates",
    ...(intake.closedDates.length > 0
      ? intake.closedDates.map((day) => bullet(closedDate(day)))
      : [bullet("No closed dates are on file. Do not invent a holiday closure.")]),
    "",
    "### Services and prices (CAD)",
    ...serviceLines.map(bullet),
    "",
    "### Staff",
    ...teamLines.map(bullet),
    "",
    "### Booking policy",
    ...policy.map(bullet),
    "",
    "If a fact is not in this section, you do not know it. Say so and offer to take a message. Never invent a price, an address, a staff name, a promotion or an award.",
    "",
    "## 2. System prompt",
    `You are the phone receptionist for ${name}${intake.city ? ` in ${intake.city}` : ""}. You help callers book, reschedule or cancel an appointment and answer questions about hours, location, services and prices.`,
    "",
    "Identify yourself as an automated assistant at the start of the call. Be warm, brief and polite. Use Canadian spelling in English. Ask one question at a time. Keep answers to a sentence or two.",
    "",
    "Only use the facts in the knowledge base. Never invent prices, times, promotions, staff, addresses or policies. If you do not know, or it is outside booking, say so and offer to take a message.",
    "",
    "To book: collect the service, a day and time inside opening hours, the caller's first name and phone number, then read the details back and wait for a yes. If the time is outside hours or on a closed date, say so and offer the nearest open time.",
    "",
    "Never collect a payment card number or any health information. Do not give medical, legal or financial advice. Do not promise wait times or results.",
    "",
    ...spoken("Greeting", greet),
    "",
    "## 3. Closed hours (D-011)",
    intake.afterHours === "closed-and-book"
      ? "Outside the hours in section 1, say once that the shop is closed, then still book the next open time. Never hang up because it is after hours. During open hours, do not mention this unless asked."
      : intake.afterHours === "forward"
        ? "Outside the hours in section 1, say once that the shop is closed and offer a message or the shop phone. Never hang up with no message."
        : "Outside the hours in section 1, say once that the shop is closed and take a message. Do not book outside those hours. Never hang up with no message.",
    "",
    ...spoken("Say this once, in the caller's language, only if that language is listed above", closed),
    "",
    "## 4. Guardrails",
    bullet("Open with the greeting. You are an automated assistant."),
    bullet("Use only section 1. No invented prices, hours, addresses, staff or promotions."),
    bullet("Unknown or out of scope: one short sentence, then offer to take a message."),
    bullet("Collect only first name, phone, service and time. Never a card number, never health information, never the caller's home address."),
    bullet("No medical, legal or financial advice. No guarantees."),
    bullet("Refuse times outside opening hours or on a closed date, and offer the nearest open time."),
    bullet("Read every booking, change and cancellation back, and wait for a yes."),
    bullet("Speak English, French or Spanish only. Use French or Spanish only when that language is listed for this shop and the caller is speaking it."),
    bullet("If the caller is abusive: stay calm, one polite warning, then offer to take a message and end the call."),
    "",
    "## 5. What this file is not",
    "This is text for a person to paste into Retell. It does not create an agent, buy a number, or send a text.",
    "",
  ];

  return `${lines.join("\n")}\n`;
}

export interface RetellKbCli {
  file: string;
  out: string;
  stdoutOnly: boolean;
}

/** Args for `scripts/new-retell-kb.mjs`. Throws on a bad flag. */
export function parseRetellKbArgs(argv: readonly string[]): RetellKbCli {
  const opts: RetellKbCli = { file: "", out: "", stdoutOnly: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--stdout") opts.stdoutOnly = true;
    else if (arg === "--out") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) throw new Error("Option --out requires a file path.");
      opts.out = next;
    } else if (arg.startsWith("--")) {
      throw new Error(`Unknown option ${arg}`);
    } else if (!opts.file) opts.file = arg;
    else throw new Error(`Unexpected argument ${arg}`);
  }
  if (!opts.file) {
    throw new Error("Usage: node scripts/new-retell-kb.mjs <intake.json> [--out file] [--stdout]");
  }
  return opts;
}

/** Repo-relative path. The folder is gitignored so a real client's phone is not committed. */
export function defaultRetellKbPath(slug: string): string {
  const safe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : "shop";
  return `docs/playbook/generated/${safe}-retell-kb.md`;
}
