"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DailyPauseSwitch } from "@/components/leads/DailyPauseSwitch";
import { RefundCalculator } from "@/components/admin/RefundCalculator";
import type {
  AdminCustomerDetail,
  AdminCustomerSummary,
  AdminOverviewResponse,
  TimelineEvent,
} from "@/lib/admin/types";

type Tab = "customers" | "calculator";
type ModeFilter = "live" | "test" | "all";
type TimelineFilter = "all" | "payments" | "messages";

function fmtCad(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return `$${n.toLocaleString("en-CA", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(isoOrDay: string | null | undefined): string {
  if (!isoOrDay) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrDay)) {
    const d = new Date(`${isoOrDay}T12:00:00Z`);
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  }
  const d = new Date(isoOrDay);
  if (Number.isNaN(d.getTime())) return isoOrDay;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function AdminLogin({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", password }),
      });
      if (res.ok) {
        onDone();
      } else {
        setError(
          res.status === 429
            ? "Too many tries. Wait ten minutes."
            : res.status === 501
              ? "Admin portal is not switched on yet (LEADS_PASSWORD unset)."
              : "That password is not right.",
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="pane leads-login" onSubmit={submit}>
      <h1 className="leads-title">Bookfront admin</h1>
      <p className="leads-sub">Owner sign-in (same password as /leads).</p>
      <label className="intake-label" htmlFor="admin-pw">
        Password
      </label>
      <input
        id="admin-pw"
        className="intake-input"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="onb-problems" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary leads-wide" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function timelineTag(kind: TimelineEvent["kind"]): string {
  switch (kind) {
    case "order":
      return "Order";
    case "onboarding":
      return "Details";
    case "payment":
      return "Payment";
    case "sms_out":
      return "Text sent";
    case "sms_in":
      return "Reply";
    case "opt_out":
      return "Opt-out";
    case "opt_in":
      return "Opt-in";
  }
}

function CustomerDetailPanel({
  detail,
  loading,
  error,
  onBack,
}: {
  detail: AdminCustomerDetail | null;
  loading: boolean;
  error: string;
  onBack: () => void;
}) {
  const [tlFilter, setTlFilter] = useState<TimelineFilter>("all");

  const filteredTimeline = useMemo(() => {
    if (!detail) return [];
    if (tlFilter === "payments") return detail.timeline.filter((e) => e.kind === "payment" || e.kind === "order");
    if (tlFilter === "messages") {
      return detail.timeline.filter((e) =>
        e.kind === "sms_out" || e.kind === "sms_in" || e.kind === "opt_out" || e.kind === "opt_in",
      );
    }
    return detail.timeline;
  }, [detail, tlFilter]);

  if (loading) {
    return (
      <section className="pane admin-panel">
        <button type="button" className="btn btn-glass" onClick={onBack}>
          ← All customers
        </button>
        <p className="ds-note">Loading customer details…</p>
      </section>
    );
  }

  if (error || !detail) {
    return (
      <section className="pane admin-panel">
        <button type="button" className="btn btn-glass" onClick={onBack}>
          ← All customers
        </button>
        <p className="onb-problems" role="alert">
          {error || "Could not load this customer."}
        </p>
      </section>
    );
  }

  const { customer: c, record } = detail;

  return (
    <div className="admin-detail-stack">
      <section className="pane admin-panel">
        <div className="admin-panel-head">
          <div className="admin-detail-title-wrap">
            <button type="button" className="btn btn-glass" onClick={onBack}>
              ← All customers
            </button>
            <h2 className="leads-title">{c.businessName}</h2>
            <p className="leads-sub">
              {c.ownerName || "Owner name missing"} · {c.requestNumber} · Signed up {fmtDate(c.signupDate)}
            </p>
          </div>
          <div className="admin-badges">
            {c.mode === "test" && <span className="admin-pill is-warning">TEST</span>}
            <span className={`admin-pill is-${c.statusTone}`}>{c.status}</span>
            {c.smsOptedOut ? (
              <span className="admin-pill is-canceled">SMS opted out</span>
            ) : c.smsOptIn ? (
              <span className="admin-pill is-active">SMS opted in</span>
            ) : (
              <span className="admin-pill is-pending">No SMS opt-in</span>
            )}
          </div>
        </div>

        <dl className="admin-facts-grid">
          <div>
            <dt>Plan</dt>
            <dd>{c.planDisplay}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{c.email || "—"}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{c.phone || "—"}</dd>
          </div>
          <div>
            <dt>Paid at sign-up</dt>
            <dd>{fmtCad(c.paidTodayCad)} CAD{c.code ? ` (${c.code})` : ""}</dd>
          </div>
          <div>
            <dt>Last Stripe payment</dt>
            <dd>
              {c.stripe.lastPaymentAmountCad !== null
                ? `${fmtCad(c.stripe.lastPaymentAmountCad)} CAD · ${fmtDate(c.stripe.lastPaymentDate)}`
                : c.stripe.source === "skipped_mode"
                  ? "Different Stripe mode"
                  : "Not loaded"}
            </dd>
          </div>
          <div>
            <dt>Next charge</dt>
            <dd>
              {c.stripe.nextChargeDate
                ? `${fmtDate(c.stripe.nextChargeDate)}${c.stripe.nextChargeAmountCad ? ` · ${fmtCad(c.stripe.nextChargeAmountCad)}/mo` : ""}`
                : "None scheduled"}
            </dd>
          </div>
          <div>
            <dt>Texts this month</dt>
            <dd>
              {detail.textsSentThisMonth} sent / {c.includedTextsMonthly} included
            </dd>
          </div>
          <div>
            <dt>Domain &amp; delivery</dt>
            <dd>{[record.domain, record.delivery].filter(Boolean).join(" · ") || "—"}</dd>
          </div>
        </dl>

        {record.notes && (
          <p className="leads-quote">
            <strong>Order notes:</strong> {record.notes}
          </p>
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
            href={detail.stripeDashboardRefundUrl ?? "https://dashboard.stripe.com/payments"}
            target="_blank"
            rel="noopener noreferrer"
          >
            Refund in Stripe dashboard ↗
          </a>
          {c.stripe.dashboardCustomerUrl && (
            <a
              className="btn btn-glass"
              href={c.stripe.dashboardCustomerUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Customer in Stripe ↗
            </a>
          )}
        </div>
      </section>

      <section className="pane admin-panel" aria-label="Customer timeline">
        <div className="admin-panel-head">
          <h3 className="leads-title">Timeline</h3>
          <div className="leads-tabs" role="group" aria-label="Filter timeline">
            {(
              [
                ["all", `All (${detail.timeline.length})`],
                ["payments", "Order & payments"],
                ["messages", "Texts, replies & opt-outs"],
              ] as [TimelineFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`ds-chip${tlFilter === key ? " is-on" : ""}`}
                onClick={() => setTlFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredTimeline.length === 0 ? (
          <p className="leads-sub">No events match this filter yet.</p>
        ) : (
          <ol className="admin-timeline">
            {filteredTimeline.map((ev) => (
              <li key={ev.id} className={`admin-tl-item is-${ev.kind}`}>
                <div className="admin-tl-head">
                  <span className={`admin-tl-tag is-${ev.kind}`}>{timelineTag(ev.kind)}</span>
                  <strong>{ev.title}</strong>
                  <time className="admin-tl-time" dateTime={ev.at}>
                    {fmtDateTime(ev.at)}
                  </time>
                </div>
                <p className="admin-tl-detail">{ev.detail}</p>
                {(ev.meta || ev.url) && (
                  <p className="admin-tl-meta">
                    {ev.meta && <span>{ev.meta}</span>}
                    {ev.url && (
                      <a href={ev.url} target="_blank" rel="noopener noreferrer">
                        Open in Stripe ↗
                      </a>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <RefundCalculator
        key={c.id}
        initial={detail.refundDefaults}
        customerLabel={c.businessName}
        stripeDashboardUrl={detail.stripeDashboardRefundUrl}
      />
    </div>
  );
}

export function AdminView() {
  const [auth, setAuth] = useState<"checking" | "in" | "out" | "off">("checking");
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [tab, setTab] = useState<Tab>("customers");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminCustomerDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.status === 401) return setAuth("out");
      if (!res.ok) return setAuth("off");
      const json = (await res.json()) as AdminOverviewResponse;
      setData(json);
      setModeFilter((prev) =>
        prev === "all" && json.insights.signupsTotal > 0 && json.insights.testSignupsTotal > 0 ? "live" : prev,
      );
      setAuth("in");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial authenticated overview fetch
    void load();
  }, [load]);

  const openCustomer = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (res.status === 401) {
        setAuth("out");
        return;
      }
      if (!res.ok) {
        setDetailError("Could not load customer details.");
        return;
      }
      setDetail((await res.json()) as AdminCustomerDetail);
    } catch {
      setDetailError("Could not reach the server.");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const signOut = async () => {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => undefined);
    setData(null);
    setSelectedId(null);
    setDetail(null);
    setAuth("out");
  };

  const filteredCustomers = useMemo<AdminCustomerSummary[]>(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.customers.filter((c) => {
      if (modeFilter !== "all" && c.mode !== modeFilter) return false;
      if (!q) return true;
      return `${c.businessName} ${c.ownerName} ${c.email} ${c.requestNumber} ${c.planDisplay} ${c.status}`
        .toLowerCase()
        .includes(q);
    });
  }, [data, modeFilter, query]);

  if (auth === "checking") {
    return (
      <main className="leads-wrap">
        <p className="ds-note">Loading…</p>
      </main>
    );
  }
  if (auth === "off") {
    return (
      <main className="leads-wrap">
        <p className="ds-note">Admin portal is not switched on (set LEADS_PASSWORD).</p>
      </main>
    );
  }
  if (auth === "out") {
    return (
      <main className="leads-wrap">
        <AdminLogin onDone={() => void load()} />
      </main>
    );
  }

  const insights = data?.insights;

  return (
    <main className="leads-wrap admin-wrap">
      <header className="leads-top">
        <div className="admin-head-row">
          <div>
            <h1 className="leads-title">Bookfront admin</h1>
            <p className="leads-sub">
              Phase 1 (view only · no money moves) · Stripe:{" "}
              {insights?.stripeMode ? `${insights.stripeMode} read-only` : "not configured"}
            </p>
          </div>
          <div className="leads-actions">
            <button type="button" className="btn btn-glass" onClick={() => void load()} disabled={refreshing}>
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
            <Link className="btn btn-glass" href="/leads">
              Open /leads →
            </Link>
            <button type="button" className="btn btn-glass" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </div>

        <div className="leads-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "customers"}
            className={`ds-chip${tab === "customers" ? " is-on" : ""}`}
            onClick={() => setTab("customers")}
          >
            Customers &amp; insights
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "calculator"}
            className={`ds-chip${tab === "calculator" ? " is-on" : ""}`}
            onClick={() => setTab("calculator")}
          >
            Refund calculator
          </button>
        </div>
      </header>

      <DailyPauseSwitch />

      {insights && (
        <section className="admin-insights" aria-label="Business insights">
          <article className="pane admin-tile">
            <p className="admin-tile-label">Sign-ups (live)</p>
            <p className="admin-tile-value">
              {insights.signupsThisWeek} <small>week</small> · {insights.signupsThisMonth} <small>mo</small>
            </p>
            <p className="leads-sub">
              {insights.signupsTotal} live total
              {insights.testSignupsTotal > 0 ? ` · ${insights.testSignupsTotal} test` : ""}
            </p>
          </article>

          <article className="pane admin-tile">
            <p className="admin-tile-label">MRR estimate</p>
            <p className="admin-tile-value">{fmtCad(insights.mrrEstimateCad)}</p>
            <p className="leads-sub">
              CAD/mo across {insights.activeCustomers} active live {insights.activeCustomers === 1 ? "plan" : "plans"}
            </p>
          </article>

          <article className="pane admin-tile">
            <p className="admin-tile-label">Texts this month</p>
            <p className="admin-tile-value">
              {insights.textsSentThisMonth} <small>/ {insights.textsIncludedThisMonth}</small>
            </p>
            <p className="leads-sub">Sent vs monthly included allowance</p>
          </article>

          <article className="pane admin-tile">
            <p className="admin-tile-label">Demo-shop bookings</p>
            <p className="admin-tile-value">{insights.demoBookingsThisMonth}</p>
            <p className="leads-sub">
              This month · {insights.demoBookingsUpcoming} upcoming · {insights.demoBookingsTotal} total
            </p>
          </article>

          <article className="pane admin-tile">
            <p className="admin-tile-label">Leads called</p>
            <p className="admin-tile-value">
              {insights.leadsCalled} <small>/ {insights.leadsTotal}</small>
            </p>
            <p className="leads-sub">{insights.callAttemptsTotal} logged call attempts</p>
          </article>
        </section>
      )}

      {tab === "calculator" ? (
        <RefundCalculator showPresets />
      ) : selectedId ? (
        <CustomerDetailPanel
          detail={detail}
          loading={detailLoading}
          error={detailError}
          onBack={() => {
            setSelectedId(null);
            setDetail(null);
          }}
        />
      ) : (
        <section className="pane admin-panel" aria-label="Customers">
          <div className="admin-panel-head">
            <h2 className="leads-title">Customers ({filteredCustomers.length})</h2>
            <div className="leads-filters admin-cust-filters">
              {(
                [
                  ["live", `Live (${insights?.signupsTotal ?? 0})`],
                  ["test", `Test (${insights?.testSignupsTotal ?? 0})`],
                  ["all", `All (${data?.customers.length ?? 0})`],
                ] as [ModeFilter, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  className={`ds-chip${modeFilter === m ? " is-on" : ""}`}
                  onClick={() => setModeFilter(m)}
                >
                  {label}
                </button>
              ))}
              <input
                className="intake-input leads-search"
                type="search"
                placeholder="Search business, owner, BF-…, plan"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredCustomers.length === 0 ? (
            <p className="leads-sub">
              No sign-ups match this filter yet.
            </p>
          ) : (
            <ul className="admin-cust-list">
              {filteredCustomers.map((c) => (
                <li key={c.id} className="admin-cust-row">
                  <button
                    type="button"
                    className="admin-cust-btn"
                    onClick={() => void openCustomer(c.id)}
                  >
                    <div className="admin-cust-main">
                      <div className="admin-cust-title">
                        <strong>{c.businessName}</strong>
                        <span className="admin-req-num">{c.requestNumber}</span>
                        {c.mode === "test" && <span className="admin-pill is-warning">TEST</span>}
                      </div>
                      <p className="leads-sub">
                        {c.ownerName || c.email || "No contact name"} · {c.planDisplay}
                        {c.code ? ` · ${c.code}` : ""}
                      </p>
                    </div>

                    <div className="admin-cust-meta">
                      <div>
                        <span className="admin-meta-k">Signed up</span>
                        <span className="admin-meta-v">{fmtDate(c.signupDate)}</span>
                      </div>
                      <div>
                        <span className="admin-meta-k">Last payment</span>
                        <span className="admin-meta-v">
                          {c.stripe.lastPaymentAmountCad !== null
                            ? `${fmtCad(c.stripe.lastPaymentAmountCad)} · ${fmtDate(c.stripe.lastPaymentDate)}`
                            : c.paidTodayCad > 0
                              ? `${fmtCad(c.paidTodayCad)} (sign-up)`
                              : "—"}
                        </span>
                      </div>
                      <div>
                        <span className="admin-meta-k">Next charge</span>
                        <span className="admin-meta-v">
                          {c.stripe.nextChargeDate
                            ? `${fmtDate(c.stripe.nextChargeDate)}${c.stripe.nextChargeAmountCad ? ` (${fmtCad(c.stripe.nextChargeAmountCad)})` : ""}`
                            : "—"}
                        </span>
                      </div>
                      <div className="admin-cust-status-col">
                        <span className={`admin-pill is-${c.statusTone}`}>{c.status}</span>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
