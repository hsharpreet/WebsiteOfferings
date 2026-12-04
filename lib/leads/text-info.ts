/**
 * The sales text a caller sends after a verbal yes (WEB-110, r104 shorter wordings).
 * Prices, promo codes, cap, refund days, and phone come from lib/pricing.ts.
 * After splitInfoText() with (k/N) labels, single-interest texts fit in <=2 standalone GSM-7 texts
 * (and <=2 concatenated GSM-7 segments), and "all" fits in <=3 standalone GSM-7 texts (<=3 segments).
 * French and Spanish use plain GSM-7 without accented letters.
 */
import { AI_TILE, CANCEL, CHRISTMAS_CAP, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";

/** Default caller name for the /leads SMS field and outgoing greeting. */
export const DEFAULT_CALLER_NAME = "Kimmi";

/** 4 concatenated GSM-7 segments (153 septets each after the first) max for edited texts. */
export const INFO_TEXT_MAX_SEGMENTS = 4;
/** 2 concatenated GSM-7 segments (306 septets) hard cap for single-plan tailored texts. */
export const INFO_TEXT_SINGLE_MAX_SEGMENTS = 2;
/** Target standalone split part count (with "(k/N) " labels) for "all" templates. */
export const INFO_TEXT_ALL_MAX_PARTS = 3;
/** Target standalone split part count (with "(k/N) " labels) for single-interest templates. */
export const INFO_TEXT_SINGLE_MAX_PARTS = 2;
/** Maximum characters allowed for an edited info text (after trimming and STOP enforcement). */
export const INFO_TEXT_MAX_CHARS = 600;
/** Maximum recipients allowed in a single "Send SMS" click on /leads. */
export const MAX_INFO_TEXT_NUMBERS = 3;

export type InfoTextRecipientStatus = "sent" | "sms_failed" | "sms_timeout" | "bad_number" | "opted_out";

export interface InfoTextRecipientResult {
  /** Normalized E.164 when valid, otherwise the trimmed raw entry. */
  to: string;
  /** Human-readable North American format "(403) 555-0199" when valid, otherwise raw. */
  display: string;
  status: InfoTextRecipientStatus;
  sid?: string;
  error?: string;
  /** Number of SMS parts handed to VoIP.ms successfully for this recipient. */
  partsSent?: number;
  /** Total SMS parts planned for this message. */
  partsTotal?: number;
  /** 1-based part number that failed or timed out (remaining parts were not sent). */
  failedPart?: number;
}

export interface ParsedLeadPhone {
  raw: string;
  e164: string;
  display: string;
}

export interface ParsedLeadPhones {
  valid: ParsedLeadPhone[];
  invalid: string[];
  /** True when more than MAX_INFO_TEXT_NUMBERS non-empty comma-separated entries were entered. */
  tooMany: boolean;
  /** Total non-empty comma-separated entries before deduplication. */
  totalEntries: number;
}

/**
 * Client- and server-safe North American phone normalizer (10 digits, optional leading +1/1).
 * Matches lib/sms.ts normalisePhone rules: area code & exchange start 2-9, no 900/976/911/411/555 area codes.
 */
export function normaliseLeadPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject alphabetic characters so junk like "abc4035550100" does not silently pass.
  if (/[a-zA-Z]/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  const ten = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(ten)) return null;
  if (/^(900|976|911|411|555)/.test(ten)) return null;
  return `+1${ten}`;
}

/** "+14035550199" -> "(403) 555-0199". Falls back to the input unchanged if not E.164 +1. */
export function formatLeadPhone(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
}

/** Parses a comma-separated list of up to `max` North American phone numbers. */
export function parseLeadPhones(input: string, max: number = MAX_INFO_TEXT_NUMBERS): ParsedLeadPhones {
  const tokens = input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const valid: ParsedLeadPhone[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const raw of tokens) {
    const e164 = normaliseLeadPhone(raw);
    if (!e164) {
      invalid.push(raw);
      continue;
    }
    if (seen.has(e164)) continue;
    seen.add(e164);
    valid.push({ raw, e164, display: formatLeadPhone(e164) });
  }

  return {
    valid,
    invalid,
    tooMany: tokens.length > max || valid.length > max,
    totalEntries: tokens.length,
  };
}

export const INFO_TEXT_INTERESTS = ["website", "booking", "ai", "all"] as const;
export type InfoTextInterest = (typeof INFO_TEXT_INTERESTS)[number];
export const DEFAULT_INFO_TEXT_INTEREST: InfoTextInterest = "all";

export type InfoTextLocale = "en" | "fr" | "es";

export const TEXTS_OFF_MESSAGE = "Texts are off. The owner can turn them on in the Admin portal.";
export const NOT_SMS_MESSAGE = "This number can't get texts. Try email.";
export const SMS_TIMEOUT_MESSAGE =
  "The texting service didn't answer in time. The text may still arrive. Wait a minute before trying again.";

/** VoIP.ms has no landline code. `sms_failed` means the number was not delivered an SMS. */
const NOT_SMS = new Set(["sms_failed", "landline", "not_sms_capable", "sms_not_supported", "invalid_destination"]);
/** Slow or unreachable VoIP.ms response — never label the number as unable to receive texts. */
const TIMEOUT_ERRORS = new Set(["sms_timeout", "timeout", "unreachable"]);

/** GSM 03.38 7-bit tables for client-safe SMS segment counting (matches lib/booking/texts.ts). */
const GSM7_BASIC = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",
);
const GSM7_EXT = new Set("|^€{}[~]\\");

export interface InfoTextSegmentCount {
  encoding: "gsm7" | "ucs2";
  units: number;
  segments: number;
}

/** Exact SMS segment calculator (GSM-7 160/153 vs UCS-2 70/67), safe to run in client components. */
export function infoTextSegments(body: string): InfoTextSegmentCount {
  let septets = 0;
  let isGsm7 = true;
  for (const ch of body) {
    if (GSM7_BASIC.has(ch)) {
      septets += 1;
    } else if (GSM7_EXT.has(ch)) {
      septets += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }
  if (isGsm7) {
    const segments = septets === 0 ? 0 : septets <= 160 ? 1 : Math.ceil(septets / 153);
    return { encoding: "gsm7", units: septets, segments };
  }
  const units = body.length;
  const segments = units === 0 ? 0 : units <= 70 ? 1 : Math.ceil(units / 67);
  return { encoding: "ucs2", units, segments };
}

/** Per-part standalone SMS capacity (one VoIP.ms sendSMS call per part, no UDH header). */
export const INFO_TEXT_GSM7_PART_LIMIT = 160;
export const INFO_TEXT_UCS2_PART_LIMIT = 70;

export interface SplitInfoTextResult {
  encoding: "gsm7" | "ucs2";
  partLimit: number;
  /** Exact parts to send sequentially. Single-part messages have no "(1/1) " label. */
  parts: string[];
}

export function infoTextPartLimit(encoding: "gsm7" | "ucs2"): number {
  return encoding === "gsm7" ? INFO_TEXT_GSM7_PART_LIMIT : INFO_TEXT_UCS2_PART_LIMIT;
}

export function infoTextPartUnits(text: string, encoding: "gsm7" | "ucs2"): number {
  if (encoding === "ucs2") return text.length;
  let septets = 0;
  for (const ch of text) {
    septets += GSM7_EXT.has(ch) ? 2 : 1;
  }
  return septets;
}

function detectInfoTextEncoding(text: string): "gsm7" | "ucs2" {
  for (const ch of text) {
    if (!GSM7_BASIC.has(ch) && !GSM7_EXT.has(ch)) return "ucs2";
  }
  return "gsm7";
}

const TRAILING_OPTOUT_PATTERNS = [
  /(?:^|[\s\n])((?:reply|text|send|r[eé]pondez|responda|envoyer|env[ií]e)\s+stop\b[^\n.!?]*[.!?]?)$/i,
  /(?:^|[\s\n])(stop\b[^\n.!?]{0,24}\b(?:opt[\s-]*out|unsub(?:scribe)?|d[eé]sabonner|cancelar)[^\n.!?]*[.!?]?)$/i,
];

function extractTrailingOptOut(trimmed: string): { main: string; trailingStop: string } {
  for (const pattern of TRAILING_OPTOUT_PATTERNS) {
    const match = pattern.exec(trimmed);
    if (match && match[1]) {
      return {
        main: trimmed.slice(0, match.index).trim(),
        trailingStop: match[1].trim(),
      };
    }
  }
  return { main: trimmed, trailingStop: "" };
}

function splitIntoSentenceUnits(trimmed: string): string[] {
  const { main, trailingStop } = extractTrailingOptOut(trimmed);
  const units: string[] = [];

  if (main) {
    const lines = main
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    for (const line of lines) {
      const tokens = line.split(/\s+/).filter(Boolean);
      let cur = "";
      for (const tok of tokens) {
        cur = cur ? `${cur} ${tok}` : tok;
        if (/[.!?]+["')\]]*$/.test(tok) && !/^(?:Mr|Mrs|Ms|Dr|St|vs|etc)\.$/i.test(tok)) {
          units.push(cur);
          cur = "";
        }
      }
      if (cur) units.push(cur);
    }
  }

  if (trailingStop) units.push(trailingStop);
  return units;
}

function tokenizePreservingPhones(sentence: string): string[] {
  const tokens: string[] = [];
  const re = /(?:\+?1[\s.-]?)?\(\d{3}\)\s+\d{3}[-\s.]?\d{4}|\S+/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(sentence)) !== null) {
    tokens.push(match[0]);
  }
  return tokens;
}

function splitOversizedToken(token: string, maxUnits: number, encoding: "gsm7" | "ucs2"): string[] {
  const pieces: string[] = [];
  let piece = "";
  for (const cp of token) {
    if (piece && infoTextPartUnits(piece + cp, encoding) > maxUnits) {
      pieces.push(piece);
      piece = cp;
    } else {
      piece += cp;
    }
  }
  if (piece) pieces.push(piece);
  return pieces;
}

function splitLongUnit(unit: string, maxUnits: number, encoding: "gsm7" | "ucs2"): string[] {
  const tokens = tokenizePreservingPhones(unit);
  const chunks: string[] = [];
  let cur: string[] = [];

  const pushOversized = (tok: string) => {
    const pieces = splitOversizedToken(tok, maxUnits, encoding);
    chunks.push(...pieces.slice(0, -1));
    const last = pieces[pieces.length - 1];
    cur = last ? [last] : [];
  };

  for (const tok of tokens) {
    if (cur.length === 0) {
      if (infoTextPartUnits(tok, encoding) <= maxUnits) {
        cur.push(tok);
      } else {
        pushOversized(tok);
      }
      continue;
    }

    const candidate = [...cur, tok].join(" ");
    if (infoTextPartUnits(candidate, encoding) <= maxUnits) {
      cur.push(tok);
      continue;
    }

    // Prefer a clause boundary (comma/semicolon/colon) in the second half before falling back to space.
    let splitIdx = -1;
    for (let i = cur.length - 1; i >= 1; i -= 1) {
      if (/[,;:]$/.test(cur[i - 1])) {
        const left = cur.slice(0, i).join(" ");
        if (infoTextPartUnits(left, encoding) >= maxUnits * 0.5) {
          splitIdx = i;
          break;
        }
      }
    }

    if (splitIdx > 0) {
      chunks.push(cur.slice(0, splitIdx).join(" "));
      const carry = cur.slice(splitIdx);
      cur = [];
      for (const item of [...carry, tok]) {
        if (cur.length === 0) {
          if (infoTextPartUnits(item, encoding) <= maxUnits) cur.push(item);
          else pushOversized(item);
        } else if (infoTextPartUnits([...cur, item].join(" "), encoding) <= maxUnits) {
          cur.push(item);
        } else {
          chunks.push(cur.join(" "));
          if (infoTextPartUnits(item, encoding) <= maxUnits) cur = [item];
          else pushOversized(item);
        }
      }
    } else {
      chunks.push(cur.join(" "));
      if (infoTextPartUnits(tok, encoding) <= maxUnits) {
        cur = [tok];
      } else {
        pushOversized(tok);
      }
    }
  }

  if (cur.length > 0) chunks.push(cur.join(" "));
  return chunks;
}

/**
 * Splits a long info SMS into clean standalone parts that each fit ONE SMS including the
 * "(1/N) " label (GSM-7: <= 160 septets; Unicode: <= 70 UTF-16 units).
 * - Single-part messages return as-is with no label.
 * - Splits at sentence ends first, then clause punctuation / spaces; never inside a word,
 *   link, phone number, or promo code.
 * - Keeps the trailing STOP opt-out line whole in the last part.
 * Shared by both the /leads preview counter and POST /api/leads/text-info so what you see = what is sent.
 */
export function splitInfoText(raw: string): SplitInfoTextResult {
  const trimmed = raw.trim();
  if (!trimmed) return { encoding: "gsm7", partLimit: INFO_TEXT_GSM7_PART_LIMIT, parts: [] };

  const encoding = detectInfoTextEncoding(trimmed);
  const partLimit = infoTextPartLimit(encoding);
  if (infoTextPartUnits(trimmed, encoding) <= partLimit) {
    return { encoding, partLimit, parts: [trimmed] };
  }

  const units = splitIntoSentenceUnits(trimmed);
  let estTotal = 2;

  for (let iter = 0; iter < 6; iter += 1) {
    const labelReserve = `(${estTotal}/${estTotal}) `.length;
    const bodyLimit = Math.max(1, partLimit - labelReserve);
    const rawParts: string[] = [];
    let cur = "";

    const appendUnit = (unit: string) => {
      if (!cur) {
        if (infoTextPartUnits(unit, encoding) <= bodyLimit) {
          cur = unit;
        } else {
          const pieces = splitLongUnit(unit, bodyLimit, encoding);
          rawParts.push(...pieces.slice(0, -1));
          cur = pieces[pieces.length - 1] ?? "";
        }
        return;
      }
      const joined = `${cur} ${unit}`;
      if (infoTextPartUnits(joined, encoding) <= bodyLimit) {
        cur = joined;
        return;
      }
      rawParts.push(cur);
      if (infoTextPartUnits(unit, encoding) <= bodyLimit) {
        cur = unit;
      } else {
        const pieces = splitLongUnit(unit, bodyLimit, encoding);
        rawParts.push(...pieces.slice(0, -1));
        cur = pieces[pieces.length - 1] ?? "";
      }
    };

    for (const unit of units) appendUnit(unit);
    if (cur) rawParts.push(cur);

    if (rawParts.length <= 1) {
      return { encoding, partLimit, parts: rawParts };
    }

    const total = rawParts.length;
    const labeled = rawParts.map((part, i) => `(${i + 1}/${total}) ${part}`);
    if (labeled.every((part) => infoTextPartUnits(part, encoding) <= partLimit)) {
      return { encoding, partLimit, parts: labeled };
    }
    estTotal = total;
  }

  // Fallback should never be reached for any <= 600 char SMS, but guarantees termination.
  const fallbackLabel = `(${estTotal}/${estTotal}) `.length;
  const fallbackBody = splitLongUnit(trimmed, Math.max(1, partLimit - fallbackLabel), encoding);
  const total = fallbackBody.length;
  return {
    encoding,
    partLimit,
    parts: total <= 1 ? fallbackBody : fallbackBody.map((part, i) => `(${i + 1}/${total}) ${part}`),
  };
}

function infoTextHost(appUrl: string = process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca"): string {
  return appUrl.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "") || "bookfront.ca";
}

/** Shortest demo link without scheme ("bookfront.ca/demos", 18 chars — shorter than /b/<code>). */
export function infoTextDemoLink(appUrl?: string): string {
  return `${infoTextHost(appUrl)}/demos`;
}

/** Shortest pricing link without scheme ("bookfront.ca/pricing", 20 chars). */
export function infoTextPricingLink(appUrl?: string): string {
  return `${infoTextHost(appUrl)}/pricing`;
}

export function infoTextMaxSegments(interest: InfoTextInterest): number {
  return interest === "all" ? INFO_TEXT_MAX_SEGMENTS : INFO_TEXT_SINGLE_MAX_SEGMENTS;
}

export function infoTextMaxParts(interest: InfoTextInterest): number {
  return interest === "all" ? INFO_TEXT_ALL_MAX_PARTS : INFO_TEXT_SINGLE_MAX_PARTS;
}

export function isInfoInterest(value: unknown): value is InfoTextInterest {
  return value === "website" || value === "booking" || value === "ai" || value === "all";
}

export interface InfoTextPrices {
  /** Regular (non-promo) prices formatted with money() from lib/pricing.ts. */
  websiteMonthlyRegular: string;
  websiteSetupRegular: string;
  bookingMonthlyRegular: string;
  bookingSetupRegular: string;
  aiMonthlyRegular: string;
  aiSetupRegular: string;
  /** Already formatted with money() from lib/pricing.ts. CHRISTMAS50 monthly prices (50% off, cancel anytime). */
  websiteMonthly: string;
  websiteSetup: string;
  bookingMonthly: string;
  bookingSetup: string;
  aiMonthly: string;
  aiSetup: string;
  /** Same as websiteMonthly / websiteSetup. Kept so older checks still read the Custom Website price. */
  monthly: string;
  setup: string;
  /** CHRISTMAS60 basic monthly (year prepaid starting price), from PRICING.basicMonthlyLaunch. */
  websiteMonthlyPrepaid: string;
  /** CHRISTMAS60 booking monthly (year prepaid starting price), from PRICING.monthlyLaunch. */
  bookingMonthlyPrepaid: string;
  /** CHRISTMAS60 AI receptionist monthly (year prepaid starting price), from launchPrice(AI_TILE.monthly, 60). */
  aiMonthlyPrepaid: string;
  /** 50% monthly discount (CHRISTMAS50). */
  offPercent: number;
  /** 60% prepaid-year discount (CHRISTMAS60). */
  prepaidOffPercent: number;
  monthlyCode: string;
  prepaidCode: string;
  /** First-N businesses cap, from CHRISTMAS_CAP. */
  promoCap: number;
  cancelDays: number;
  /** From EXTRAS.promoEnds, e.g. "31 December 2026". */
  promoEnds: string;
  /** Harry's line, from PRICING.contactPhoneDisplay. */
  phone: string;
  /** Pricing page host and path, no scheme, e.g. "bookfront.ca/pricing". */
  pricingLink: string;
  /** Demos page host and path, no scheme, e.g. "bookfront.ca/demos". */
  link: string;
}

function pricingLinkFromDemoLink(demoLink: string): string {
  const trimmed = demoLink.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/demos")) return `${trimmed.slice(0, -"/demos".length)}/pricing`;
  return infoTextPricingLink();
}

/** Prices, codes, cap, phone, and links from lib/pricing.ts. Never a handwritten dollar amount. */
export function infoTextPrices(link: string = infoTextDemoLink(), pricingLink?: string): InfoTextPrices {
  const websiteMonthly = money(PRICING.basicMonthlyMonthlyPromo);
  const websiteSetup = money(PRICING.basicSetupMonthlyPromo);
  return {
    websiteMonthlyRegular: money(PRICING.basicMonthlyRegular),
    websiteSetupRegular: money(PRICING.basicSetupRegular),
    bookingMonthlyRegular: money(PRICING.monthlyRegular),
    bookingSetupRegular: money(PRICING.setupRegular),
    aiMonthlyRegular: money(AI_TILE.monthly),
    aiSetupRegular: money(AI_TILE.setup),
    websiteMonthly,
    websiteSetup,
    bookingMonthly: money(PRICING.monthlyMonthlyPromo),
    bookingSetup: money(PRICING.setupMonthlyPromo),
    aiMonthly: money(launchPrice(AI_TILE.monthly, 50)),
    aiSetup: money(launchPrice(AI_TILE.setup, 50)),
    monthly: websiteMonthly,
    setup: websiteSetup,
    websiteMonthlyPrepaid: money(PRICING.basicMonthlyLaunch),
    bookingMonthlyPrepaid: money(PRICING.monthlyLaunch),
    aiMonthlyPrepaid: money(launchPrice(AI_TILE.monthly, 60)),
    offPercent: PRICING.monthlyOffPercent,
    prepaidOffPercent: PRICING.prepaidOffPercent,
    monthlyCode: PROMO_CODES.monthly,
    prepaidCode: PROMO_CODES.prepaid,
    promoCap: CHRISTMAS_CAP,
    cancelDays: CANCEL.days,
    promoEnds: EXTRAS.promoEnds,
    phone: PRICING.contactPhoneDisplay,
    pricingLink: pricingLink ?? pricingLinkFromDemoLink(link),
    link,
  };
}

const MONTHS_FR: Record<string, string> = {
  january: "janvier",
  february: "fevrier",
  march: "mars",
  april: "avril",
  may: "mai",
  june: "juin",
  july: "juillet",
  august: "aout",
  september: "septembre",
  october: "octobre",
  november: "novembre",
  december: "decembre",
};

const MONTHS_ES: Record<string, string> = {
  january: "enero",
  february: "febrero",
  march: "marzo",
  april: "abril",
  may: "mayo",
  june: "junio",
  july: "julio",
  august: "agosto",
  september: "septiembre",
  october: "octubre",
  november: "noviembre",
  december: "diciembre",
};

/**
 * Localizes an English promo end date (e.g. "31 December 2026") to plain GSM-7 FR or ES
 * without accented letters: FR "31 decembre 2026", ES "31 de diciembre de 2026".
 * EN stays unchanged.
 */
export function formatPromoEnds(locale: InfoTextLocale, promoEnds: string): string {
  if (locale === "en") return promoEnds;
  const trimmed = promoEnds.trim();
  const dayFirst = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  const monthFirst = !dayFirst ? /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(trimmed) : null;
  const day = dayFirst ? dayFirst[1] : monthFirst?.[2];
  const rawMonth = dayFirst ? dayFirst[2] : monthFirst?.[1];
  const year = dayFirst ? dayFirst[3] : monthFirst?.[3];
  if (!day || !rawMonth || !year) return promoEnds;
  const key = rawMonth.toLowerCase();
  if (locale === "fr") {
    const month = MONTHS_FR[key];
    return month ? `${day} ${month} ${year}` : promoEnds;
  }
  const month = MONTHS_ES[key];
  return month ? `${day} de ${month} de ${year}` : promoEnds;
}

/**
 * Caller name inserted into the outgoing SMS greeting.
 * Defaults to DEFAULT_CALLER_NAME ("Kimmi") when blank/missing, and folds accents to plain ASCII
 * GSM-7 so a name with diacritics never forces UCS-2 encoding.
 */
export function infoTextCaller(raw?: unknown): string {
  if (typeof raw !== "string") return DEFAULT_CALLER_NAME;
  const ascii = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 19)
    .trim();
  return ascii || DEFAULT_CALLER_NAME;
}

function singleInterestPlanLine(
  locale: InfoTextLocale,
  interest: Exclude<InfoTextInterest, "all">,
  prices: InfoTextPrices,
): string {
  if (interest === "website") {
    if (locale === "fr") return `Site web sur mesure des ${prices.websiteMonthlyPrepaid}/mois.`;
    if (locale === "es") return `Sitio web a medida desde ${prices.websiteMonthlyPrepaid}/mes.`;
    return `Custom website for your business, from ${prices.websiteMonthlyPrepaid}/mo.`;
  }
  if (interest === "booking") {
    if (locale === "fr") return `Site web, reservation en ligne et textos des ${prices.bookingMonthlyPrepaid}/mois.`;
    if (locale === "es") return `Sitio web, reservas en linea y textos de confirmacion desde ${prices.bookingMonthlyPrepaid}/mes.`;
    return `Custom website, online booking & text confirmations from ${prices.bookingMonthlyPrepaid}/mo.`;
  }
  if (locale === "fr") return `Receptionniste IA: repond et reserve 24x7 des ${prices.aiMonthlyPrepaid}/mois.`;
  if (locale === "es") return `Recepcionista IA que contesta y agenda llamadas 24x7, desde ${prices.aiMonthlyPrepaid}/mes.`;
  return `AI receptionist that answers and books calls 24x7, from ${prices.aiMonthlyPrepaid}/mo.`;
}

export function leadInfoMessage(
  locale: InfoTextLocale,
  prices: InfoTextPrices,
  interest: InfoTextInterest = DEFAULT_INFO_TEXT_INTEREST,
  caller: unknown = DEFAULT_CALLER_NAME,
): string {
  const p = prices;
  const name = infoTextCaller(caller);

  if (interest !== "all") {
    const planLine = singleInterestPlanLine(locale, interest, p);
    if (locale === "fr") {
      const capLine =
        interest === "website"
          ? `Offre de Noel, ${p.promoCap} premieres entreprises.`
          : `${p.promoCap} premieres entreprises.`;
      return [
        `Bonjour, c'est ${name} de Bookfront.`,
        planLine,
        capLine,
        `Remboursement total ${p.cancelDays} jours.`,
        `${p.prepaidCode}: ${p.prepaidOffPercent}% rabais, an prepaye.`,
        `${p.monthlyCode}: ${p.offPercent}% mensuel, annulez en tout temps.`,
        p.pricingLink,
        `Tel ${p.phone}.`,
        "Repondez STOP pour arreter.",
      ].join(" ");
    }
    if (locale === "es") {
      const capLine =
        interest === "website"
          ? `Oferta de Navidad, primeros ${p.promoCap} negocios.`
          : `Primeros ${p.promoCap} negocios.`;
      return [
        `Hola, soy ${name} de Bookfront.`,
        planLine,
        capLine,
        `Reembolso total ${p.cancelDays} dias.`,
        `${p.prepaidCode}: ${p.prepaidOffPercent}% menos, pago anual.`,
        `${p.monthlyCode}: ${p.offPercent}% mensual, cancele cuando quiera.`,
        p.pricingLink,
        `Tel ${p.phone}.`,
        "Responda STOP para cancelar.",
      ].join(" ");
    }
    const capLine =
      interest === "website"
        ? `Christmas deal, first ${p.promoCap} businesses.`
        : `Christmas: first ${p.promoCap} businesses.`;
    return [
      `Hi, it's ${name} from Bookfront.`,
      planLine,
      capLine,
      `${p.cancelDays}-day full refund.`,
      `${p.prepaidCode}: ${p.prepaidOffPercent}% off year prepaid.`,
      `${p.monthlyCode}: ${p.offPercent}% off monthly, cancel anytime.`,
      `Pricing: ${p.pricingLink}`,
      `Call ${p.phone}.`,
      "Reply STOP to opt out.",
    ].join(" ");
  }

  if (locale === "fr") {
    return [
      `Bonjour, c'est ${name} de Bookfront.`,
      "Sites web sur mesure, reservation en ligne avec textos et receptionniste IA qui repond et reserve 24x7.",
      `Offre de Noel, ${p.promoCap} premieres entreprises: sites des ${p.websiteMonthlyPrepaid}/mois.`,
      `${p.prepaidCode}: ${p.prepaidOffPercent}% de rabais (an prepaye).`,
      `${p.monthlyCode}: ${p.offPercent}% mensuel, annulez en tout temps.`,
      `Remboursement complet ${p.cancelDays} jours.`,
      `Tarifs: ${p.pricingLink}`,
      `Demos: ${p.link}`,
      `Tel ${p.phone}.`,
      "Repondez STOP pour vous desabonner.",
    ].join(" ");
  }
  if (locale === "es") {
    return [
      `Hola, soy ${name} de Bookfront.`,
      "Creamos sitios web a medida, reservas en linea con textos y recepcionista IA que contesta y agenda llamadas 24x7.",
      `Oferta de Navidad, primeros ${p.promoCap} negocios: sitios desde ${p.websiteMonthlyPrepaid}/mes.`,
      `${p.prepaidCode}: ${p.prepaidOffPercent}% menos (pago anual).`,
      `${p.monthlyCode}: ${p.offPercent}% mensual, cancele cuando quiera.`,
      `Reembolso total ${p.cancelDays} dias.`,
      `Precios: ${p.pricingLink}`,
      `Demos: ${p.link}`,
      `Llame ${p.phone}.`,
      "Responda STOP para cancelar.",
    ].join(" ");
  }
  return [
    `Hi, it's ${name} from Bookfront.`,
    "We build custom websites, online booking with text confirmations, and an AI receptionist that answers and books calls 24x7.",
    `Christmas deal, first ${p.promoCap} businesses: websites from ${p.websiteMonthlyPrepaid}/mo.`,
    `${p.prepaidCode}: ${p.prepaidOffPercent}% off year prepaid.`,
    `${p.monthlyCode}: ${p.offPercent}% off monthly, cancel anytime.`,
    `${p.cancelDays}-day full refund.`,
    `Pricing: ${p.pricingLink}`,
    `Demos: ${p.link}`,
    `Call ${p.phone}.`,
    "Reply STOP to opt out.",
  ].join(" ");
}

/** This path only. Other texts keep their own flags. */
export function leadsTextInfoEnabled(env?: { LEADS_TEXT_INFO_ENABLED?: string }): boolean {
  const flag = env ? env.LEADS_TEXT_INFO_ENABLED : process.env.LEADS_TEXT_INFO_ENABLED;
  return flag === "1";
}

export function voipmsCannotText(error: string | undefined): boolean {
  if (!error) return false;
  const code = error.trim().toLowerCase();
  return NOT_SMS.has(code) || code.includes("landline");
}

export function voipmsTimedOut(error: string | undefined): boolean {
  if (!error) return false;
  const code = error.trim().toLowerCase();
  return TIMEOUT_ERRORS.has(code) || code.includes("timeout");
}

export function cleanCaller(raw: unknown): string {
  if (typeof raw !== "string") return "the caller";
  const name = raw.replace(/[\r\n\t]+/g, " ").trim().slice(0, 60);
  return name || "the caller";
}

/** Exact note stored on the lead. */
export function consentNote(caller: string): string {
  return `verbal yes on call by ${cleanCaller(caller)}`;
}

export function isInfoLocale(value: unknown): value is InfoTextLocale {
  return value === "en" || value === "fr" || value === "es";
}

export function appendInfoTextNote(notes: string, line: string): string {
  const extra = line.trim();
  const base = notes.trim();
  if (!extra) return base.slice(0, 4000);
  const joiner = base ? "\n" : "";
  const room = 4000 - extra.length - joiner.length;
  const kept = room >= base.length ? base : room > 0 ? base.slice(base.length - room) : "";
  return `${kept}${kept ? joiner : ""}${extra}`.slice(0, 4000);
}

export function infoTextNoteLine(
  atIso: string,
  locale: InfoTextLocale,
  caller: string,
  interest: InfoTextInterest = DEFAULT_INFO_TEXT_INTEREST,
  recipients: string[] = [],
  editedText?: string,
): string {
  const cleaned = cleanCaller(caller);
  const numbers = recipients.length > 0 ? ` to ${recipients.map(formatLeadPhone).join(", ")}` : "";
  if (editedText !== undefined) {
    const oneLine = editedText.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
    return `${atIso} Info text sent (edited): ${interest}${numbers} (verbal yes, ${cleaned}) [${locale}]. Text: ${oneLine}`;
  }
  return `${atIso} Info text sent: ${interest}${numbers} (verbal yes, ${cleaned}) [${locale}].`;
}

/** Standard localized opt-out line enforced on every outgoing info text. */
export function infoTextOptOutLine(locale: InfoTextLocale): string {
  if (locale === "fr") return "Repondez STOP pour vous desabonner.";
  if (locale === "es") return "Responda STOP para cancelar.";
  return "Reply STOP to opt out.";
}

/**
 * True when the message already contains a clear STOP opt-out instruction (EN/FR/ES).
 * Requires an opt-out verb or opt-out phrase alongside STOP so unrelated words like
 * "stop by" do not bypass opt-out enforcement.
 */
export function hasInfoTextOptOut(body: string): boolean {
  const normalized = body.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return (
    /\b(?:reply|text|send|repondez|responda|envoyer|envie)\s+stop\b/i.test(normalized) ||
    /\bstop\b.{0,24}\b(?:opt[\s-]*out|unsub(?:scribe)?|desabonner|cancelar)\b/i.test(normalized)
  );
}

/**
 * Ensures an info text carries a STOP opt-out line.
 * Trims surrounding whitespace; appends the localized opt-out line if missing.
 */
export function ensureInfoTextOptOut(body: string, locale: InfoTextLocale): { text: string; appended: boolean } {
  const trimmed = body.trim();
  if (!trimmed) return { text: "", appended: false };
  if (hasInfoTextOptOut(trimmed)) return { text: trimmed, appended: false };
  return { text: `${trimmed} ${infoTextOptOutLine(locale)}`, appended: true };
}

export type CustomInfoTextError = "bad_message" | "message_too_long" | "message_too_many_segments";

export type ValidateCustomInfoTextResult =
  | {
      ok: true;
      text: string;
      chars: number;
      segments: InfoTextSegmentCount;
      stopAppended: boolean;
    }
  | {
      ok: false;
      error: CustomInfoTextError;
      chars: number;
      segments: InfoTextSegmentCount;
      stopAppended: boolean;
    };

/**
 * Validates an edited info text: trimmed, 1–600 chars, max 4 SMS segments (GSM-7 or Unicode),
 * with the localized STOP opt-out line guaranteed on the final text.
 */
export function validateCustomInfoText(
  raw: string,
  locale: InfoTextLocale,
): ValidateCustomInfoTextResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "bad_message",
      chars: 0,
      segments: { encoding: "gsm7", units: 0, segments: 0 },
      stopAppended: false,
    };
  }
  const { text, appended } = ensureInfoTextOptOut(trimmed, locale);
  const chars = text.length;
  const segments = infoTextSegments(text);
  if (chars > INFO_TEXT_MAX_CHARS) {
    return { ok: false, error: "message_too_long", chars, segments, stopAppended: appended };
  }
  if (segments.segments > INFO_TEXT_MAX_SEGMENTS) {
    return { ok: false, error: "message_too_many_segments", chars, segments, stopAppended: appended };
  }
  return { ok: true, text, chars, segments, stopAppended: appended };
}
