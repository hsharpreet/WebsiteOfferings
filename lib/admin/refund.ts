/**
 * Pure refund calculator following Bookfront's Terms & Refund policy
 * (`app/terms`, `app/refund`, `lib/i18n/legal.ts`, `lib/pricing.ts`).
 *
 * Rules (all amounts CAD):
 * - Within 7 days of the order (`0 <= daysElapsed <= CANCEL.days`):
 *   100% refund of everything paid (setup, prepaid monthly/multi-month/CHRISTMAS, Priority, add-ons),
 *   less any usage beyond the free 7-day allowance:
 *     - AI minutes beyond CANCEL.freeMinutes (100) at CANCEL.perMinute ($0.35/min)
 *     - Texts beyond CANCEL.freeTexts (100) at CANCEL.perText ($0.05/text)
 * - After 7 days (`daysElapsed > CANCEL.days`):
 *   - Setup fee is kept.
 *   - Priority delivery is kept once work has started (refundable only if work has not started).
 *   - Unused prepaid time in the active prepaid period is refunded pro-rata by calendar days:
 *       prepaidPaid * (unusedDays / totalPeriodDays)
 *     supporting 1-month billing, multi-month prepaid (e.g. 3 months), and 12-month CHRISTMAS years.
 *   - Usage beyond the plan's included monthly allowance is deducted at flat pack rates:
 *       - Texts: PACKS.texts ($5 per block of 100)
 *       - AI minutes: PACKS.minutes ($29 per pack of 100)
 *
 * Pure: no network, no Date.now(), no env reads.
 */
import { CANCEL, EXTRAS, PACKS } from "@/lib/pricing";

export interface RefundInput {
  /** Order date as YYYY-MM-DD (Alberta calendar date). */
  orderDate: string;
  /** Requested cancellation date as YYYY-MM-DD (Alberta calendar date). */
  cancelDate: string;
  /** Start of the prepaid period being prorated (YYYY-MM-DD). Defaults to orderDate. */
  periodStartDate?: string;
  /** Setup fees paid on the order (CAD). */
  setupPaid: number;
  /** Priority delivery fee paid on the order (CAD, e.g. 249). Defaults to 0. */
  priorityPaid?: number;
  /** Whether Priority delivery work has started (matters only after day 7). Defaults to true. */
  priorityWorkStarted?: boolean;
  /** Prepaid plan fees paid for the current prepaid period (CAD: 1 month, 3 months, or 12 months). */
  prepaidPaid: number;
  /** Length of the prepaid period in months (1 for monthly, 3 for 3-mo prepaid, 12 for CHRISTMAS year). */
  prepaidMonths: number;
  /** AI call minutes used in the current period. Defaults to 0. */
  aiMinutesUsed?: number;
  /** Texts sent in the current period. Defaults to 0. */
  textsUsed?: number;
  /** Plan's included AI minutes per month (e.g. 200 regular, 300 CHRISTMAS, 0 without AI). Defaults to 0. */
  includedMinutesMonthly?: number;
  /** Plan's included texts per month (e.g. 500 booking / AI tile, +300 per extra member). Defaults to 0. */
  includedTextsMonthly?: number;
  /** True when Bookfront registered a managed .ca domain on this order. */
  managedDomain?: boolean;
}

export type RefundLineKind = "credit" | "deduction" | "kept" | "info" | "total";

export interface RefundLine {
  label: string;
  detail: string;
  /** Signed CAD impact on the refund (+ for credit, - for deduction, 0 for kept/info). */
  amount: number;
  /** Non-refunded amount kept by Bookfront, when kind === "kept". */
  keptAmount?: number;
  kind: RefundLineKind;
}

export interface RefundResult {
  valid: boolean;
  error?: string;
  /** "within_7_days" when 0 <= daysElapsed <= CANCEL.days; "after_7_days" when daysElapsed > CANCEL.days. */
  window: "within_7_days" | "after_7_days";
  /** Whole calendar days from orderDate to cancelDate (day 0 = same day). */
  daysElapsed: number;
  /** End date of the prepaid period (YYYY-MM-DD). */
  periodEndDate: string;
  totalPeriodDays: number;
  usedPeriodDays: number;
  unusedPeriodDays: number;
  /** Total paid across setup + priority + prepaid period (CAD). */
  totalPaid: number;
  /** Setup fee refunded (CAD). */
  setupRefunded: number;
  /** Setup fee kept (CAD). */
  setupKept: number;
  /** Priority fee refunded (CAD). */
  priorityRefunded: number;
  /** Priority fee kept (CAD). */
  priorityKept: number;
  /** Prepaid plan fees refunded (CAD). */
  prepaidRefunded: number;
  /** Usage overage deducted for AI minutes (CAD). */
  aiOverage: number;
  /** Usage overage deducted for texts (CAD). */
  textsOverage: number;
  /** Total usage overage deducted (CAD). */
  overageTotal: number;
  /** Final net refund amount to return to the customer (CAD, >= 0, <= totalPaid). */
  refundAmount: number;
  /** Positive only if usage overage exceeds refundable credit (CAD). */
  balanceOwed: number;
  /** Line-by-line calculation working for display in the admin UI. */
  lines: RefundLine[];
  /** Policy reminders (e.g. managed .ca domain transfer fee within first 12 months). */
  notes: string[];
}

const MS_PER_DAY = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const round2 = (n: number): number => Math.round(n * 100) / 100;
const nonNeg = (n: number | undefined): number => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

const fmtCad = (n: number): string =>
  `$${Math.abs(n).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Parses YYYY-MM-DD strictly into a UTC midnight timestamp, or null if invalid. */
export function parseIsoDate(iso: string): number | null {
  const m = DATE_RE.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt.getTime();
}

/** Formats a UTC midnight timestamp back to YYYY-MM-DD. */
function formatIsoDate(utcMs: number): string {
  const d = new Date(utcMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Adds `months` calendar months to a YYYY-MM-DD date, clamping to the target month's last day. */
export function addCalendarMonths(iso: string, months: number): string {
  const m = DATE_RE.exec(iso.trim());
  if (!m) return iso;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const total = mo + Math.max(1, Math.floor(months));
  const ny = y + Math.floor(total / 12);
  const nmo = ((total % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(ny, nmo + 1, 0)).getUTCDate();
  return formatIsoDate(Date.UTC(ny, nmo, Math.min(d, lastDay)));
}

/** Whole calendar days from `fromIso` to `toIso` (can be negative). */
export function diffCalendarDays(fromIso: string, toIso: string): number | null {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  if (a === null || b === null) return null;
  return Math.round((b - a) / MS_PER_DAY);
}

function invalidResult(error: string): RefundResult {
  return {
    valid: false,
    error,
    window: "within_7_days",
    daysElapsed: 0,
    periodEndDate: "",
    totalPeriodDays: 0,
    usedPeriodDays: 0,
    unusedPeriodDays: 0,
    totalPaid: 0,
    setupRefunded: 0,
    setupKept: 0,
    priorityRefunded: 0,
    priorityKept: 0,
    prepaidRefunded: 0,
    aiOverage: 0,
    textsOverage: 0,
    overageTotal: 0,
    refundAmount: 0,
    balanceOwed: 0,
    lines: [],
    notes: [],
  };
}

export function calculateRefund(input: RefundInput): RefundResult {
  const orderMs = parseIsoDate(input.orderDate);
  const cancelMs = parseIsoDate(input.cancelDate);
  if (orderMs === null) return invalidResult("Order date must be a valid YYYY-MM-DD date.");
  if (cancelMs === null) return invalidResult("Cancel date must be a valid YYYY-MM-DD date.");

  const periodStartIso = input.periodStartDate?.trim() || input.orderDate.trim();
  const periodStartMs = parseIsoDate(periodStartIso);
  if (periodStartMs === null) return invalidResult("Period start date must be a valid YYYY-MM-DD date.");

  const daysElapsed = Math.round((cancelMs - orderMs) / MS_PER_DAY);
  if (daysElapsed < 0) {
    return invalidResult("Cancel date cannot be before the order date.");
  }

  const hasPrepaidPeriod = input.prepaidMonths > 0;
  const prepaidMonths = hasPrepaidPeriod ? Math.floor(nonNeg(input.prepaidMonths)) : 0;
  const periodEndDate = hasPrepaidPeriod ? addCalendarMonths(periodStartIso, prepaidMonths) : periodStartIso;
  const periodEndMs = hasPrepaidPeriod ? (parseIsoDate(periodEndDate) ?? periodStartMs + MS_PER_DAY) : periodStartMs;
  const totalPeriodDays = hasPrepaidPeriod ? Math.max(1, Math.round((periodEndMs - periodStartMs) / MS_PER_DAY)) : 0;
  const rawPeriodUsed = Math.round((cancelMs - periodStartMs) / MS_PER_DAY);
  const usedPeriodDays = hasPrepaidPeriod ? Math.max(0, Math.min(totalPeriodDays, rawPeriodUsed)) : 0;
  const unusedPeriodDays = hasPrepaidPeriod ? totalPeriodDays - usedPeriodDays : 0;

  const setupPaid = round2(nonNeg(input.setupPaid));
  const priorityPaid = round2(nonNeg(input.priorityPaid));
  const prepaidPaid = round2(nonNeg(input.prepaidPaid));
  const totalPaid = round2(setupPaid + priorityPaid + prepaidPaid);
  const aiMinutesUsed = Math.floor(nonNeg(input.aiMinutesUsed));
  const textsUsed = Math.floor(nonNeg(input.textsUsed));
  const includedMinutesMonthly = Math.floor(nonNeg(input.includedMinutesMonthly));
  const includedTextsMonthly = Math.floor(nonNeg(input.includedTextsMonthly));
  const priorityWorkStarted = input.priorityWorkStarted ?? true;

  const lines: RefundLine[] = [];
  const notes: string[] = [];

  if (input.managedDomain) {
    if (daysElapsed < 365) {
      notes.push(
        `Managed .ca domain: transferring the domain before 12 months carries a one-time ${fmtCad(EXTRAS.domainReleaseFee)} release fee (not deducted above; free after 12 months).`,
      );
    } else {
      notes.push("Managed .ca domain: customer has been paying for 12+ months, so domain transfer is free.");
    }
  }

  // ── Window 1: Within 7 days of the order (day 0 through day 7 inclusive) ──
  if (daysElapsed <= CANCEL.days) {
    const extraMinutes = Math.max(0, aiMinutesUsed - CANCEL.freeMinutes);
    const extraTexts = Math.max(0, textsUsed - CANCEL.freeTexts);
    const aiOverage = round2(extraMinutes * CANCEL.perMinute);
    const textsOverage = round2(extraTexts * CANCEL.perText);
    const overageTotal = round2(aiOverage + textsOverage);
    const refundAmount = round2(Math.max(0, totalPaid - overageTotal));
    const balanceOwed = round2(Math.max(0, overageTotal - totalPaid));

    lines.push({
      label: `${CANCEL.days}-day full refund window`,
      detail: `Day ${daysElapsed} of ${CANCEL.days} from order (${input.orderDate} → ${input.cancelDate}): 100% of setup, prepaid plan and add-ons eligible.`,
      amount: 0,
      kind: "info",
    });

    if (setupPaid > 0) {
      lines.push({
        label: "Setup fee refunded",
        detail: `Included in ${CANCEL.days}-day guarantee`,
        amount: setupPaid,
        kind: "credit",
      });
    }
    if (priorityPaid > 0) {
      lines.push({
        label: "Priority delivery refunded",
        detail: `Included in ${CANCEL.days}-day guarantee`,
        amount: priorityPaid,
        kind: "credit",
      });
    }
    if (prepaidPaid > 0) {
      const spanLabel = prepaidMonths <= 1 ? "First month" : `${prepaidMonths} prepaid months`;
      lines.push({
        label: `${spanLabel} refunded`,
        detail: prepaidMonths === 0 ? "100% of first monthly payment" : "100% of prepaid plan fees",
        amount: prepaidPaid,
        kind: "credit",
      });
    }
    if (extraMinutes > 0) {
      lines.push({
        label: "AI minutes overage",
        detail: `${extraMinutes} extra min × ${fmtCad(CANCEL.perMinute)}/min (${aiMinutesUsed} used − ${CANCEL.freeMinutes} free)`,
        amount: -aiOverage,
        kind: "deduction",
      });
    } else if (aiMinutesUsed > 0) {
      lines.push({
        label: "AI minutes used",
        detail: `${aiMinutesUsed} of ${CANCEL.freeMinutes} free 7-day allowance — no deduction`,
        amount: 0,
        kind: "info",
      });
    }
    if (extraTexts > 0) {
      lines.push({
        label: "Text messages overage",
        detail: `${extraTexts} extra texts × ${fmtCad(CANCEL.perText)}/text (${textsUsed} used − ${CANCEL.freeTexts} free)`,
        amount: -textsOverage,
        kind: "deduction",
      });
    } else if (textsUsed > 0) {
      lines.push({
        label: "Texts sent",
        detail: `${textsUsed} of ${CANCEL.freeTexts} free 7-day allowance — no deduction`,
        amount: 0,
        kind: "info",
      });
    }

    lines.push({
      label: "Estimated refund",
      detail: balanceOwed > 0 ? `Clamped at $0.00 (overage exceeds payment by ${fmtCad(balanceOwed)})` : "Return to original card in Stripe",
      amount: refundAmount,
      kind: "total",
    });

    notes.push(`Terms rule: cancel within ${CANCEL.days} days for a full refund (setup included), less use over ${CANCEL.freeMinutes} AI min or ${CANCEL.freeTexts} texts.`);

    return {
      valid: true,
      window: "within_7_days",
      daysElapsed,
      periodEndDate,
      totalPeriodDays,
      usedPeriodDays,
      unusedPeriodDays,
      totalPaid,
      setupRefunded: setupPaid,
      setupKept: 0,
      priorityRefunded: priorityPaid,
      priorityKept: 0,
      prepaidRefunded: prepaidPaid,
      aiOverage,
      textsOverage,
      overageTotal,
      refundAmount,
      balanceOwed,
      lines,
      notes,
    };
  }

  // ── Window 2: After 7 days (day 8+) ──
  const priorityRefunded = priorityPaid > 0 && !priorityWorkStarted ? priorityPaid : 0;
  const priorityKept = round2(priorityPaid - priorityRefunded);
  const proratedPrepaid =
    hasPrepaidPeriod && prepaidPaid > 0 && unusedPeriodDays > 0
      ? round2((prepaidPaid * unusedPeriodDays) / totalPeriodDays)
      : 0;

  const extraMinutes = Math.max(0, aiMinutesUsed - includedMinutesMonthly);
  const extraTexts = Math.max(0, textsUsed - includedTextsMonthly);
  const minutePacks = extraMinutes > 0 ? Math.ceil(extraMinutes / PACKS.minutes.size) : 0;
  const textBlocks = extraTexts > 0 ? Math.ceil(extraTexts / PACKS.texts.size) : 0;
  const aiOverage = round2(minutePacks * PACKS.minutes.price);
  const textsOverage = round2(textBlocks * PACKS.texts.price);
  const overageTotal = round2(aiOverage + textsOverage);

  const grossEligible = round2(proratedPrepaid + priorityRefunded);
  const refundAmount = round2(Math.max(0, Math.min(totalPaid, grossEligible - overageTotal)));
  const balanceOwed = round2(Math.max(0, overageTotal - grossEligible));

  lines.push({
    label: `After ${CANCEL.days}-day window`,
    detail: hasPrepaidPeriod
      ? `Day ${daysElapsed} from order (${input.orderDate} → ${input.cancelDate}): setup fee kept, unused prepaid days refunded.`
      : `Day ${daysElapsed} from order (${input.orderDate} → ${input.cancelDate}): monthly plan (nothing prepaid ahead), setup fee kept.`,
    amount: 0,
    kind: "info",
  });

  if (setupPaid > 0) {
    lines.push({
      label: "Setup fee (kept)",
      detail: `Not refunded after ${CANCEL.days} days under Terms`,
      amount: 0,
      keptAmount: setupPaid,
      kind: "kept",
    });
  }

  if (priorityPaid > 0) {
    if (priorityWorkStarted) {
      lines.push({
        label: "Priority delivery (kept)",
        detail: "Not refunded once priority build work has started",
        amount: 0,
        keptAmount: priorityKept,
        kind: "kept",
      });
    } else {
      lines.push({
        label: "Priority delivery refunded",
        detail: "Priority work has not started yet",
        amount: priorityRefunded,
        kind: "credit",
      });
    }
  }

  if (!hasPrepaidPeriod) {
    lines.push({
      label: "Monthly billing (nothing prepaid)",
      detail: "No prepaid balance to prorate after 7 days; cancel the monthly subscription in Stripe before the next billing date.",
      amount: 0,
      kind: "info",
    });
  } else if (prepaidPaid > 0) {
    const approxMonths =
      prepaidMonths > 1 ? ` (~${((unusedPeriodDays / totalPeriodDays) * prepaidMonths).toFixed(1)} of ${prepaidMonths} mo)` : "";
    lines.push({
      label: "Unused prepaid time",
      detail:
        unusedPeriodDays > 0
          ? `${unusedPeriodDays} of ${totalPeriodDays} days unused${approxMonths} (${periodStartIso} → ${periodEndDate}): ${fmtCad(prepaidPaid)} × ${unusedPeriodDays}/${totalPeriodDays}`
          : `0 of ${totalPeriodDays} days unused (period ended ${periodEndDate})`,
      amount: proratedPrepaid,
      kind: proratedPrepaid > 0 ? "credit" : "info",
    });
  }

  if (minutePacks > 0) {
    lines.push({
      label: "Extra AI minute packs",
      detail: `${minutePacks} × ${PACKS.minutes.size}-min pack at ${fmtCad(PACKS.minutes.price)} (${aiMinutesUsed} used − ${includedMinutesMonthly} included = ${extraMinutes} extra min)`,
      amount: -aiOverage,
      kind: "deduction",
    });
  } else if (aiMinutesUsed > 0) {
    lines.push({
      label: "AI minutes used",
      detail: `${aiMinutesUsed} of ${includedMinutesMonthly} included — no overage`,
      amount: 0,
      kind: "info",
    });
  }

  if (textBlocks > 0) {
    lines.push({
      label: "Extra text blocks",
      detail: `${textBlocks} × ${PACKS.texts.size}-text block at ${fmtCad(PACKS.texts.price)} (${textsUsed} used − ${includedTextsMonthly} included = ${extraTexts} extra texts)`,
      amount: -textsOverage,
      kind: "deduction",
    });
  } else if (textsUsed > 0) {
    lines.push({
      label: "Texts sent",
      detail: `${textsUsed} of ${includedTextsMonthly} included — no overage`,
      amount: 0,
      kind: "info",
    });
  }

  lines.push({
    label: "Estimated refund",
    detail:
      balanceOwed > 0
        ? `Clamped at $0.00 (overage exceeds unused prepaid credit by ${fmtCad(balanceOwed)})`
        : "Return to original card in Stripe and cancel subscription",
    amount: refundAmount,
    kind: "total",
  });

  notes.push(
    `Terms rule: after ${CANCEL.days} days, setup is kept; unused prepaid time is refunded to the cancel date; extra texts (${fmtCad(PACKS.texts.price)}/${PACKS.texts.size}) and extra AI minutes (${fmtCad(PACKS.minutes.price)}/${PACKS.minutes.size}) beyond included allowances are deducted.`,
  );

  return {
    valid: true,
    window: "after_7_days",
    daysElapsed,
    periodEndDate,
    totalPeriodDays,
    usedPeriodDays,
    unusedPeriodDays,
    totalPaid,
    setupRefunded: 0,
    setupKept: setupPaid,
    priorityRefunded,
    priorityKept,
    prepaidRefunded: proratedPrepaid,
    aiOverage,
    textsOverage,
    overageTotal,
    refundAmount,
    balanceOwed,
    lines,
    notes,
  };
}
