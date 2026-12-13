"use client";

import { useMemo, useState } from "react";
import { AI_RECEPTIONIST, AI_TILE, CHRISTMAS_PREPAID_MONTHS, PLAN_NAMES, PRICING, PROMO_CODES, SMS_ALLOWANCE } from "@/lib/pricing";
import { calculateRefund, type RefundInput } from "@/lib/admin/refund";

function todayAlberta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function fmtCad(n: number): string {
  return `$${Math.abs(n).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function defaultStandaloneInput(): RefundInput {
  const today = todayAlberta();
  return {
    orderDate: today,
    cancelDate: today,
    periodStartDate: today,
    setupPaid: PRICING.setupBundled,
    priorityPaid: 0,
    priorityWorkStarted: true,
    prepaidPaid: PRICING.monthlyBundled,
    prepaidMonths: 1,
    aiMinutesUsed: 0,
    textsUsed: 0,
    includedMinutesMonthly: 0,
    includedTextsMonthly: SMS_ALLOWANCE.included,
    managedDomain: false,
  };
}

interface RefundCalculatorProps {
  initial?: RefundInput;
  customerLabel?: string;
  stripeDashboardUrl?: string | null;
  showPresets?: boolean;
}

/**
 * Interactive Terms-compliant refund calculator (calculation only, Phase 1 — WEB-081).
 * Never moves money or writes to Stripe; includes disabled Phase 2 button + Stripe dashboard link.
 */
export function RefundCalculator({
  initial,
  customerLabel,
  stripeDashboardUrl,
  showPresets = false,
}: RefundCalculatorProps) {
  const [form, setForm] = useState<RefundInput>(() => initial ?? defaultStandaloneInput());
  const result = useMemo(() => calculateRefund(form), [form]);

  const setNum = (key: keyof RefundInput, raw: string) => {
    const parsed = Number(raw);
    setForm((prev) => ({ ...prev, [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 }));
  };

  const applyPreset = (preset: "basic" | "booking" | "christmas50" | "christmas60" | "ai") => {
    const orderDate = form.orderDate || todayAlberta();
    const cancelDate = form.cancelDate || orderDate;
    if (preset === "basic") {
      setForm({
        orderDate,
        cancelDate,
        periodStartDate: orderDate,
        setupPaid: PRICING.basicSetupRegular,
        priorityPaid: 0,
        priorityWorkStarted: true,
        prepaidPaid: PRICING.basicMonthlyRegular,
        prepaidMonths: 1,
        aiMinutesUsed: 0,
        textsUsed: 0,
        includedMinutesMonthly: 0,
        includedTextsMonthly: 0,
        managedDomain: false,
      });
    } else if (preset === "booking") {
      setForm({
        orderDate,
        cancelDate,
        periodStartDate: orderDate,
        setupPaid: PRICING.setupBundled,
        priorityPaid: 0,
        priorityWorkStarted: true,
        prepaidPaid: PRICING.monthlyBundled,
        prepaidMonths: 1,
        aiMinutesUsed: 0,
        textsUsed: 0,
        includedMinutesMonthly: 0,
        includedTextsMonthly: SMS_ALLOWANCE.included,
        managedDomain: false,
      });
    } else if (preset === "christmas50") {
      setForm({
        orderDate,
        cancelDate,
        periodStartDate: orderDate,
        setupPaid: PRICING.setupMonthlyPromo,
        priorityPaid: 0,
        priorityWorkStarted: true,
        prepaidPaid: PRICING.monthlyMonthlyPromo,
        prepaidMonths: 0,
        aiMinutesUsed: 0,
        textsUsed: 0,
        includedMinutesMonthly: 0,
        includedTextsMonthly: SMS_ALLOWANCE.included,
        managedDomain: false,
      });
    } else if (preset === "christmas60") {
      setForm({
        orderDate,
        cancelDate,
        periodStartDate: orderDate,
        setupPaid: PRICING.setupLaunch,
        priorityPaid: 0,
        priorityWorkStarted: true,
        prepaidPaid: PRICING.monthlyLaunch * CHRISTMAS_PREPAID_MONTHS,
        prepaidMonths: CHRISTMAS_PREPAID_MONTHS,
        aiMinutesUsed: 0,
        textsUsed: 0,
        includedMinutesMonthly: 0,
        includedTextsMonthly: SMS_ALLOWANCE.included,
        managedDomain: false,
      });
    } else {
      setForm({
        orderDate,
        cancelDate,
        periodStartDate: orderDate,
        setupPaid: AI_TILE.setup,
        priorityPaid: 0,
        priorityWorkStarted: true,
        prepaidPaid: AI_TILE.monthly,
        prepaidMonths: 1,
        aiMinutesUsed: 0,
        textsUsed: 0,
        includedMinutesMonthly: AI_RECEPTIONIST.baseMinutes,
        includedTextsMonthly: AI_TILE.texts,
        managedDomain: false,
      });
    }
  };

  const refundUrl = stripeDashboardUrl || "https://dashboard.stripe.com/payments";

  return (
    <section className="pane admin-panel" aria-label="Refund calculator">
      <div className="admin-panel-head">
        <div>
          <h2 className="leads-title">
            Refund calculator{customerLabel ? ` · ${customerLabel}` : ""}
          </h2>
          <p className="leads-sub">
            Calculation only under Bookfront Terms &amp; Refund policy. No money is moved here.
          </p>
        </div>
        {result.valid && (
          <div className="admin-refund-hero" aria-live="polite">
            <span className={`admin-pill ${result.window === "within_7_days" ? "is-active" : "is-pending"}`}>
              {result.window === "within_7_days"
                ? "Within 7 days (full)"
                : form.prepaidMonths === 0
                  ? "After 7 days (monthly, nothing prepaid)"
                  : "After 7 days (prorated)"} · Day {result.daysElapsed}
            </span>
            <strong className="admin-refund-amount">{fmtCad(result.refundAmount)} CAD</strong>
          </div>
        )}
      </div>

      {showPresets && (
        <div className="admin-presets" role="group" aria-label="Plan presets">
          <button type="button" className="ds-chip" onClick={() => applyPreset("basic")}>
            {PLAN_NAMES.basic}
          </button>
          <button type="button" className="ds-chip" onClick={() => applyPreset("booking")}>
            {PLAN_NAMES.booking}
          </button>
          <button type="button" className="ds-chip" onClick={() => applyPreset("christmas50")}>
            {PROMO_CODES.monthly} (monthly, 50% off)
          </button>
          <button type="button" className="ds-chip" onClick={() => applyPreset("christmas60")}>
            {PROMO_CODES.prepaid} (12 mo prepaid, 60% off)
          </button>
          <button type="button" className="ds-chip" onClick={() => applyPreset("ai")}>
            {PLAN_NAMES.ai}
          </button>
        </div>
      )}

      <div className="admin-calc-grid">
        <label className="intake-field">
          <span className="intake-label">Order date</span>
          <input
            className="intake-input"
            type="date"
            value={form.orderDate}
            onChange={(e) => {
              const nextOrder = e.target.value;
              setForm((prev) => ({
                ...prev,
                orderDate: nextOrder,
                periodStartDate: prev.periodStartDate === prev.orderDate ? nextOrder : prev.periodStartDate,
              }));
            }}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Cancel date</span>
          <input
            className="intake-input"
            type="date"
            value={form.cancelDate}
            onChange={(e) => setForm((prev) => ({ ...prev, cancelDate: e.target.value }))}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Billing period start</span>
          <input
            className="intake-input"
            type="date"
            value={form.periodStartDate ?? form.orderDate}
            onChange={(e) => setForm((prev) => ({ ...prev, periodStartDate: e.target.value }))}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Setup paid (CAD)</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step="0.01"
            value={form.setupPaid}
            onChange={(e) => setNum("setupPaid", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Prepaid plan paid (CAD)</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step="0.01"
            value={form.prepaidPaid}
            onChange={(e) => setNum("prepaidPaid", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Prepaid months (0 = monthly, 12 = prepaid year)</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            max={24}
            step={1}
            value={form.prepaidMonths}
            onChange={(e) => setNum("prepaidMonths", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Priority delivery paid (CAD)</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step="0.01"
            value={form.priorityPaid ?? 0}
            onChange={(e) => setNum("priorityPaid", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">AI minutes used</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step={1}
            value={form.aiMinutesUsed ?? 0}
            onChange={(e) => setNum("aiMinutesUsed", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Included AI min / mo</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step={10}
            value={form.includedMinutesMonthly ?? 0}
            onChange={(e) => setNum("includedMinutesMonthly", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Texts sent</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step={1}
            value={form.textsUsed ?? 0}
            onChange={(e) => setNum("textsUsed", e.target.value)}
          />
        </label>

        <label className="intake-field">
          <span className="intake-label">Included texts / mo</span>
          <input
            className="intake-input"
            type="number"
            min={0}
            step={50}
            value={form.includedTextsMonthly ?? 0}
            onChange={(e) => setNum("includedTextsMonthly", e.target.value)}
          />
        </label>
      </div>

      <div className="admin-calc-checks">
        <label className="admin-check">
          <input
            type="checkbox"
            checked={form.priorityWorkStarted !== false}
            onChange={(e) => setForm((prev) => ({ ...prev, priorityWorkStarted: e.target.checked }))}
          />
          <span>Priority build work started (kept after 7 days)</span>
        </label>
        <label className="admin-check">
          <input
            type="checkbox"
            checked={form.managedDomain === true}
            onChange={(e) => setForm((prev) => ({ ...prev, managedDomain: e.target.checked }))}
          />
          <span>Managed .ca domain on order</span>
        </label>
      </div>

      {!result.valid ? (
        <p className="onb-problems" role="alert">
          {result.error}
        </p>
      ) : (
        <div className="admin-working">
          <h3 className="leads-h">Working (line by line)</h3>
          <ul className="admin-working-list">
            {result.lines.map((line, i) => (
              <li key={`${line.label}-${i}`} className={`admin-working-row is-${line.kind}`}>
                <div className="admin-working-copy">
                  <strong>{line.label}</strong>
                  <span>{line.detail}</span>
                </div>
                <span className="admin-working-num">
                  {line.kind === "kept"
                    ? `${fmtCad(line.keptAmount ?? 0)} kept`
                    : line.kind === "info"
                      ? "—"
                      : line.kind === "total"
                        ? `${fmtCad(line.amount)} CAD`
                        : line.amount < 0
                          ? `−${fmtCad(line.amount)}`
                          : `+${fmtCad(line.amount)}`}
                </span>
              </li>
            ))}
          </ul>
          {result.notes.length > 0 && (
            <ul className="admin-notes">
              {result.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="admin-refund-actions">
        <button
          type="button"
          className="btn btn-glass"
          disabled
          aria-disabled="true"
          title="Direct Stripe refunds are Phase 2 and require owner approval."
        >
          Issue refund (Phase 2)
        </button>
        <a
          className="btn btn-primary"
          href={refundUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Refund in Stripe dashboard ↗
        </a>
      </div>
    </section>
  );
}
