"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { callBrief, OFFER_LABEL, type CallBriefSection } from "@/lib/leads/offer";
import { PLAYBOOK } from "@/lib/leads/playbook";
import { LEAD_STATUSES, STATUS_LABEL, type Lead, type LeadStatus } from "@/lib/leads/types";
import { PricingTable } from "@/components/portal/PricingTable";
import { AI_RECEPTIONIST as AI, AI_TILE, BUNDLE_SETUP, CANCEL, CHRISTMAS_PREPAID_MONTHS, CUSTOM_PRICING_TEXT, EXTRAS, FIRST_MONTH, PLAN_NAMES, PREPAID_YEAR, PRICING, SMS_ALLOWANCE, TEAM_MEMBERS, longDate, money, oneMonthAfter } from "@/lib/pricing";

/**
 * Bookfront's private call list. A caller signs in once, works through the businesses (best
 * first), and records what happened on each call. The Playbook tab is the script and the answers.
 */

type Tab = "list" | "playbook" | "pricing";
type Filter = "to_call" | "follow_up" | "interested" | "done" | "all";
type OfferFilter = "any" | "website" | "ai_receptionist" | "both";

const OFFER_FILTERS: [OfferFilter, string][] = [
  ["any", "Any offer"],
  ["website", "Needs a website"],
  ["both", "Website + AI"],
  ["ai_receptionist", "Custom AI Receptionist only"],
];

/** "yes" / "no" facts about the website, shown as small tags. */
function siteFacts(lead: Lead): [string, boolean][] {
  const r = lead.site_report ?? {};
  if (!lead.website || r.unchecked || r.mobileFriendly === undefined || ["none", "social_only", "broken"].includes(lead.site_verdict)) return [];
  return [
    ["Works on phones", r.mobileFriendly === true],
    ["Online booking", r.onlineBooking === true],
    ["Secure (padlock)", r.https === true],
    ["More than one page", r.onePage === false],
    ["Phone number shown", r.phoneOnSite === true],
    ["Address or map shown", r.addressOnSite === true],
  ];
}

const FILTERS: [Filter, string][] = [
  ["to_call", "To call"],
  ["follow_up", "Follow up"],
  ["interested", "Interested"],
  ["done", "Closed"],
  ["all", "All"],
];

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton" }).format(new Date());

function matches(lead: Lead, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "to_call") return lead.status === "new" || lead.status === "no_answer";
  if (filter === "follow_up") return lead.status === "call_back";
  if (filter === "interested") return lead.status === "interested" || lead.status === "customer";
  return lead.status === "not_interested" || lead.status === "do_not_call";
}

const SCORE_LABELS: ["website" | "newWebsite" | "ai", string][] = [
  ["website", "Their website today"],
  ["newWebsite", "Likely to want a new website"],
  ["ai", "Likely to want a Custom AI Receptionist"],
];

/** The date of the second payment if they signed up today: the same day next month (ADR 0020). */
function firstMonthlyDate(): string {
  return longDate(oneMonthAfter(new Date()));
}

/**
 * The prices, the same for every business, in the order a caller says them: the regular price,
 * the Christmas price, what is free, then when the card is charged. Numbers come from lib/pricing.
 */
function PriceBox({ offer }: { offer: "website" | "ai_receptionist" | "both" }) {
  const web = offer !== "ai_receptionist";
  const ai = offer !== "website";
  const m = CHRISTMAS_PREPAID_MONTHS;
  return (
    <aside className="leads-price">
      <h3 className="leads-h">Prices · say them only if they ask</h3>
      {web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.basic} (no appointments)</strong>
          <p>Regular: setup {money(PRICING.basicSetupRegular)}, then {money(PRICING.basicMonthlyRegular)} a month. Today without a code: {money(FIRST_MONTH.basic)} (setup and first month).</p>
          <p className="leads-price-now">CHRISTMAS, paid for the year: {money(PREPAID_YEAR.basic)} today ({money(PRICING.basicSetupLaunch)} setup + {m} × {money(PRICING.basicMonthlyLaunch)}), then {money(PRICING.basicMonthlyRegular)} a month from month {m + 1}.</p>
          <p>Animated look: available on request; additional charges may apply.</p>
          <p>Changes are {money(EXTRAS.extraRevision)} each.</p>
        </div>
      )}
      {web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.booking} (they take appointments)</strong>
          <p>Regular: setup {money(PRICING.setupRegular)}, then {money(PRICING.monthlyRegular)} a month. Today without a code: {money(FIRST_MONTH.booking)}.</p>
          <p className="leads-price-now">CHRISTMAS, paid for the year: {money(PREPAID_YEAR.booking)} today ({money(PRICING.setupLaunch)} + {m} × {money(PRICING.monthlyLaunch)}), then {money(PRICING.monthlyRegular)} a month from month {m + 1}.</p>
          <p>Extra team member: +{money(TEAM_MEMBERS.setupFee)} setup and {money(TEAM_MEMBERS.monthly)} a month each (+{money(TEAM_MEMBERS.setupLaunch)} + {m} × {money(TEAM_MEMBERS.monthlyLaunch)} with the code), {TEAM_MEMBERS.textsEach} more texts each.</p>
          <p>Texts: {SMS_ALLOWANCE.included} a month per business. More: {money(SMS_ALLOWANCE.blockPrice)} per {SMS_ALLOWANCE.blockSize}, on the next bill.</p>
          <p>Online booking, reminder texts, two changes a month.</p>
        </div>
      )}
      {ai && !web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.ai}</strong>
          <p>Regular: setup {money(AI_TILE.setup)}, then {money(AI_TILE.monthly)} a month. Phone bookings and {AI_TILE.texts} texts are included. {AI.baseMinutes} minutes a month (+{AI.bonusMinutes} bonus with CHRISTMAS), own toll-free number.</p>
          <p className="leads-price-now">CHRISTMAS, paid for the year: {money(PREPAID_YEAR.aiAlone)} today, then {money(AI_TILE.monthly)} a month from month {m + 1}.</p>
          <p>Premium AI and custom agents: {CUSTOM_PRICING_TEXT.toLowerCase()}. Past the minutes: {AI.extraPackMinutes} for {money(AI.extraPackPrice)} (packs are never discounted).</p>
        </div>
      )}
      {ai && web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.ai}, with a website</strong>
          <p>Quote the website first. Together, setup is {money(BUNDLE_SETUP.basicAi)} with the business website, or {money(BUNDLE_SETUP.bookingAi)} with online booking. The AI part is {money(AI.bundleMonthly)} a month with a website.</p>
          <p>{AI.baseMinutes} minutes a month (+{AI.bonusMinutes} bonus with CHRISTMAS). Premium AI and custom agents: {CUSTOM_PRICING_TEXT.toLowerCase()}. Past the minutes: {AI.extraPackMinutes} for {money(AI.extraPackPrice)}.</p>
        </div>
      )}
      <div className="leads-price-block">
        <strong>Free with it</strong>
        <ul>
          {web && <li>The website in two languages (English and French).</li>}
          <li>No contract. Cancel anytime.</li>
        </ul>
      </div>
      <div className="leads-price-block">
        <strong>When they pay</strong>
        <ul>
          <li>No code: setup and the first month today; the monthly fee starts one month later. If they sign up today, that is {firstMonthlyDate()}.</li>
          <li>CHRISTMAS: setup and {m} months today, 60% off; regular monthly from month {m + 1}. No discount for paying monthly.</li>
          <li>Changed their mind? Cancel within {CANCEL.days} days and they get 100% back (less use beyond {CANCEL.freeMinutes} call minutes or {CANCEL.freeTexts} texts). Setup is refunded too. After that they can cancel anytime: we charge to the cancel day and refund the unused prepaid time; the setup fee is kept.</li>
        </ul>
      </div>
      <div className="leads-price-block">
        <strong>Price promise</strong>
        <ul>
          <li>Year 1 is 60% off with CHRISTMAS, year 2 is 30% off when you renew the year, then the regular price.</li>
          <li>The Christmas offer is for the first 1,000 businesses, until {EXTRAS.promoEnds}. Code: CHRISTMAS.</li>
        </ul>
      </div>
      <p className="leads-sub">Prices are in Canadian dollars, before GST. They sign up at <strong>bookfront.ca</strong>. Never take a card number on the phone.</p>
    </aside>
  );
}

/** Open once. A later render must not snap the panel shut while the caller is reading. */
function openOnce(want: boolean) {
  return (node: HTMLDetailsElement | null) => {
    if (!node || !want || node.dataset.scriptOpen === "1") return;
    node.open = true;
    node.dataset.scriptOpen = "1";
  };
}

/** The researched script for the open lead. Collapsed parts stay one tap away. */
function CallScriptPanel({ lead }: { lead: Lead }) {
  const report = lead.site_report ?? {};
  const brief = callBrief({
    name: lead.name,
    city: lead.city,
    verdict: lead.site_verdict,
    offer: report.offer,
    openingLine: lead.opening_line,
    pointers: lead.pointers ?? [],
    rating: lead.rating,
    reviews: lead.review_count,
    onlineBooking: report.onlineBooking,
    unchecked: report.unchecked === true || lead.site_verdict === "unchecked",
  });
  return (
    <details className="leads-script-panel" ref={openOnce(true)}>
      <summary>Call script for {lead.name}</summary>
      {brief.sections.map((section, index) => (
        <ScriptPart key={section.id} section={section} startOpen={index < 2} />
      ))}
    </details>
  );
}

function ScriptPart({ section, startOpen }: { section: CallBriefSection; startOpen: boolean }) {
  return (
    <details className="leads-script-part" ref={openOnce(startOpen)}>
      <summary>{section.title}</summary>
      {section.lines.length > 0 && (
        <ul className="leads-script-lines">
          {section.lines.map((line) => <li key={line}>{line}</li>)}
        </ul>
      )}
      {section.blocks.map((block) => (
        <div key={block.label} className="leads-script-block">
          <p className="leads-script-label">{block.label}</p>
          <ul className="leads-script-lines">
            {block.lines.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      ))}
    </details>
  );
}

type PauseState = {
  available: boolean;
  paused: boolean;
  count: number;
  updatedAt: string | null;
  updatedBy: string | null;
};

function pausedOn(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Turns the weekday "add businesses" job on or off. The cron reads the same flag. */
function DailyPause() {
  const [state, setState] = useState<PauseState | "loading" | "error">("loading");
  const [note, setNote] = useState("");

  useEffect(() => {
    let gone = false;
    void fetch("/api/leads/daily", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as PauseState;
        if (!gone) setState(json);
      })
      .catch(() => { if (!gone) setState("error"); });
    return () => { gone = true; };
  }, []);

  const flip = async () => {
    if (state === "loading" || state === "error" || !state.available) return;
    setNote("");
    const next = !state.paused;
    const res = await fetch("/api/leads/daily", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paused: next }),
    });
    if (res.status === 503) {
      setState({ ...state, available: false, paused: false });
      return;
    }
    if (!res.ok) {
      setNote("Could not save that. Try again.");
      return;
    }
    setState((await res.json()) as PauseState);
  };

  const known = state !== "loading" && state !== "error" ? state : null;
  const unavailable = state === "error" || (known !== null && !known.available);
  const paused = known?.paused === true;
  const count = known?.count ?? 30;
  const label = state === "loading" ? "…" : unavailable ? "unavailable" : paused ? "Paused" : "On";

  return (
    <section className="pane leads-pause" aria-label="Daily new businesses">
      <div className="leads-pause-row">
        <p className="leads-pause-label">Daily new businesses: <strong>{label}</strong></p>
        {known?.available && (
          <button
            type="button"
            role="switch"
            aria-checked={!paused}
            className="btn btn-glass leads-pause-btn"
            onClick={() => void flip()}
          >
            {paused ? "Turn on" : "Pause"}
          </button>
        )}
      </div>
      <p className="leads-sub">
        Adds {count} {count === 1 ? "business" : "businesses"} each weekday at 7:30 AM Alberta time
      </p>
      {paused && known?.updatedAt && (
        <p className="leads-sub">Paused on {pausedOn(known.updatedAt)} by {known.updatedBy || "leads dashboard"}</p>
      )}
      {note && <p className="onb-problems" role="alert">{note}</p>}
    </section>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "login", password }) });
    if (res.ok) onDone();
    else setError(res.status === 429 ? "Too many tries. Wait ten minutes." : res.status === 501 ? "The call list is not switched on yet." : "That password is not right.");
  };
  return (
    <form className="pane leads-login" onSubmit={submit}>
      <h1 className="leads-title">Bookfront call list</h1>
      <label className="intake-label" htmlFor="leads-pw">Password</label>
      <input id="leads-pw" className="intake-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="onb-problems" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary leads-wide">Sign in</button>
    </form>
  );
}

function LeadCard({ lead, index, onSaved }: { lead: Lead; index: number; onSaved: (lead: Lead) => void }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [followUp, setFollowUp] = useState(lead.follow_up ?? "");
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  const [rechecking, setRechecking] = useState<"" | "working" | "failed">("");
  const dirty = status !== lead.status || notes !== lead.notes || followUp !== (lead.follow_up ?? "");
  const noCall = lead.status === "do_not_call";
  const report = lead.site_report ?? {};
  const facts = siteFacts(lead);

  // The tel: link opens the softphone; this notes the attempt without delaying it.
  const logCall = () => {
    void fetch("/api/leads", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "call", id: lead.id }) })
      .then(async (res) => { if (res.ok) onSaved(((await res.json()) as { lead: Lead }).lead); })
      .catch(() => undefined);
  };

  const recheck = async () => {
    setRechecking("working");
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "recheck", id: lead.id }) });
      if (!res.ok) return setRechecking("failed");
      onSaved(((await res.json()) as { lead: Lead }).lead);
      setRechecking("");
    } catch {
      setRechecking("failed");
    }
  };

  const save = async () => {
    setState("saving");
    const res = await fetch("/api/leads", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: lead.id, status, notes, followUp }) });
    if (!res.ok) return setState("failed");
    onSaved(((await res.json()) as { lead: Lead }).lead);
    setState("saved");
  };

  return (
    <li className={`pane leads-card is-${lead.site_verdict}${noCall ? " is-off" : ""}`}>
      <button type="button" className="leads-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="leads-num">{index}</span>
        <span className="leads-head-main">
          <strong>{lead.name}</strong>
          <span className="leads-sub">
            {lead.category} · {lead.rating !== null ? `${lead.rating.toFixed(1)}★ (${lead.review_count ?? 0} reviews)` : "no reviews yet"}
          </span>
          <span className="leads-site">{lead.site_summary}</span>
          {report.offer && <span className={`leads-offer is-${report.offer}`}>{OFFER_LABEL[report.offer]}</span>}
        </span>
        <span className="leads-head-side">
          <span className="leads-score" title="How good a fit, 0 to 100">{lead.score}</span>
          <span className={`leads-status is-${lead.status}`}>{STATUS_LABEL[lead.status]}</span>
        </span>
      </button>

      {open && (
        <div className="leads-body">
          <div className="leads-actions">
            {noCall ? <span className="leads-site">Asked not to be called.</span>
              : lead.phone ? <a className="btn btn-primary" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} onClick={logCall}>Call {lead.phone}</a>
              : <span className="leads-missing">No phone number available</span>}
            {lead.website ? <a className="btn btn-glass" href={lead.website} target="_blank" rel="noopener noreferrer nofollow">Their website</a> : <span className="leads-missing">No website</span>}
            {lead.maps_url && <a className="btn btn-glass" href={lead.maps_url} target="_blank" rel="noopener noreferrer">Google listing</a>}
            {lead.website && (
              <button type="button" className="btn btn-glass" onClick={recheck} disabled={rechecking === "working"}>
                {rechecking === "working" ? "Checking the site…" : rechecking === "failed" ? "Re-check failed, try again" : "Re-check site"}
              </button>
            )}
          </div>
          <p className="leads-sub">{lead.address || "No address available"}</p>

          {report.scores && (
            <>
              <h3 className="leads-h">At a glance</h3>
              <ul className="leads-scores">
                {SCORE_LABELS.map(([key, label]) => {
                  const score = report.scores?.[key];
                  if (!score) return null;
                  return (
                    <li key={key}>
                      <span className="leads-scores-num">{score.value === null ? "?" : score.value}<small> / 100</small></span>
                      <span><strong>{label}.</strong> {score.why}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {report.offer && (
            <>
              <h3 className="leads-h">What to offer</h3>
              <p className="leads-quote"><strong>{OFFER_LABEL[report.offer].replace("Offer: ", "")}.</strong> {report.offerWhy}</p>
            </>
          )}

          <CallScriptPanel lead={lead} />

          <div className="leads-two">
            <div className="leads-two-main">
              <h3 className="leads-h">About their website{lead.site_year ? ` (last updated about ${lead.site_year})` : ""}</h3>
              {report.ai?.impression && <p className="leads-site">{report.ai.impression}</p>}
              {facts.length > 0 && (
                <p className="leads-facts">
                  {facts.map(([label, yes]) => <span key={label} className={yes ? "is-yes" : "is-no"}>{yes ? "✓" : "✕"} {label}</span>)}
                </p>
              )}
              {report.ai?.found?.length ? (
                <ul className="leads-points">
                  {report.ai.found.map((p) => <li key={p}>{p}</li>)}
                </ul>
              ) : null}

              <h3 className="leads-h">Things you can mention</h3>
              <ul className="leads-points">
                {lead.pointers.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <p className="leads-sub">
                These come from an automatic read of their page{report.ai ? " by AI" : ""}. It reads the words, not the pictures, and it can be wrong. Open their website before you say any of it.
              </p>
            </div>
            {report.offer && <PriceBox offer={report.offer} />}
          </div>

          <h3 className="leads-h">After the call</h3>
          <div className="leads-form">
            <label className="intake-field">
              <span className="intake-label">What happened</span>
              <select className="intake-input" value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)}>
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </label>
            <label className="intake-field">
              <span className="intake-label">Follow up on</span>
              <input className="intake-input" type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
            </label>
            <label className="intake-field leads-notes">
              <span className="intake-label">Notes: who you spoke to, what they said, what they asked for</span>
              <textarea className="intake-input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
          </div>
          <button type="button" className="btn btn-primary" disabled={!dirty || state === "saving"} onClick={save}>
            {state === "saving" ? "Saving…" : "Save"}
          </button>
          {state === "saved" && !dirty && <span className="leads-saved" role="status"> ✓ Saved</span>}
          {state === "failed" && <span className="leads-failed" role="alert"> Not saved. Try again.</span>}
        </div>
      )}
    </li>
  );
}

function Playbook() {
  return (
    <div className="leads-playbook">
      {PLAYBOOK.map((section) => (
        <section key={section.title} className="pane leads-pb">
          <h2 className="leads-title">{section.title}</h2>
          {section.items.map((item) => (
            <div key={item.q ?? item.lines[0]} className="leads-pb-item">
              {item.q && <p className="leads-pb-q">{item.q}</p>}
              <ul className="leads-pb-lines">
                {item.lines.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function LeadsView() {
  const [auth, setAuth] = useState<"checking" | "in" | "out" | "off">("checking");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>("list");
  const [filter, setFilter] = useState<Filter>("to_call");
  const [query, setQuery] = useState("");
  const [offer, setOffer] = useState<OfferFilter>("any");
  const [find, setFind] = useState({ city: "", type: "all", count: 20 });
  const [finding, setFinding] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/leads", { cache: "no-store" });
    if (res.status === 401) return setAuth("out");
    if (!res.ok) return setAuth("off");
    const json = (await res.json()) as { leads: Lead[]; types: string[]; defaultCity: string };
    setLeads(json.leads);
    setTypes(json.types);
    setFind((f) => (f.city ? f : { ...f, city: json.defaultCity }));
    setAuth("in");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first load of the list
    void load();
  }, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = leads.filter((l) => matches(l, filter) && (offer === "any" || l.site_report?.offer === offer) && (!q || `${l.name} ${l.category} ${l.address} ${l.notes}`.toLowerCase().includes(q)));
    if (filter === "follow_up") list.sort((a, b) => (a.follow_up ?? "9999").localeCompare(b.follow_up ?? "9999"));
    return list;
  }, [leads, filter, query, offer]);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([f]) => [f, leads.filter((l) => matches(l, f)).length])) as Record<Filter, number>, [leads]);
  const dueToday = leads.filter((l) => l.status === "call_back" && l.follow_up && l.follow_up <= today()).length;
  const newToday = leads.filter((l) => l.batch_date === today()).length;

  const runFind = async () => {
    setFinding("Searching Google and checking each website. This takes about a minute…");
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "find", ...find }) });
    const json = (await res.json().catch(() => ({}))) as { added?: number; error?: string; detail?: string };
    setFinding(res.ok ? `Added ${json.added} new businesses.` : json.error === "too_many" ? "That is enough searches for this hour. Try again later." : `The search failed. ${json.detail ?? ""}`);
    if (res.ok) await load();
  };

  if (auth === "checking") return <main className="leads-wrap"><p className="ds-note">Loading…</p></main>;
  if (auth === "off") return <main className="leads-wrap"><p className="ds-note">The call list is not switched on.</p></main>;
  if (auth === "out") return <main className="leads-wrap"><Login onDone={load} /></main>;

  return (
    <main className="leads-wrap">
      <DailyPause />
      <header className="leads-top">
        <h1 className="leads-title">Bookfront call list</h1>
        <p className="leads-sub">
          {newToday} new today · {counts.to_call} to call · {dueToday} follow-up{dueToday === 1 ? "" : "s"} due
        </p>
        <div className="leads-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "list"} className={`ds-chip${tab === "list" ? " is-on" : ""}`} onClick={() => setTab("list")}>Businesses</button>
          <button type="button" role="tab" aria-selected={tab === "playbook"} className={`ds-chip${tab === "playbook" ? " is-on" : ""}`} onClick={() => setTab("playbook")}>Playbook: what to say</button>
          <button type="button" role="tab" aria-selected={tab === "pricing"} className={`ds-chip${tab === "pricing" ? " is-on" : ""}`} onClick={() => setTab("pricing")}>Pricing table</button>
        </div>
      </header>

      {tab === "pricing" ? <PricingTable locale="en" withCustom /> : tab === "playbook" ? <Playbook /> : (
        <>
          <div className="leads-filters">
            {FILTERS.map(([f, label]) => (
              <button key={f} type="button" className={`ds-chip${filter === f ? " is-on" : ""}`} onClick={() => setFilter(f)}>
                {label} ({counts[f]})
              </button>
            ))}
            <select className="intake-input leads-offer-pick" aria-label="What to offer" value={offer} onChange={(e) => setOffer(e.target.value as OfferFilter)}>
              {OFFER_FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <input className="intake-input leads-search" type="search" placeholder="Search name, type, notes" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>

          {shown.length === 0 && <p className="ds-note">Nothing here yet.</p>}
          <ol className="leads-list">
            {shown.map((lead, i) => (
              <LeadCard key={`${lead.id}:${lead.status}:${lead.follow_up ?? ""}`} lead={lead} index={i + 1} onSaved={(saved) => setLeads((all) => all.map((l) => (l.id === saved.id ? saved : l)))} />
            ))}
          </ol>

          <details className="pane leads-find">
            <summary>Find more businesses · Download the list</summary>
            <p className="leads-sub">New businesses are added every weekday morning on their own. A business is never added twice. Use this to add more now, or for another city or kind of business.</p>
            <div className="leads-form">
              <label className="intake-field"><span className="intake-label">City</span>
                <input className="intake-input" value={find.city} onChange={(e) => setFind((f) => ({ ...f, city: e.target.value }))} /></label>
              <label className="intake-field"><span className="intake-label">Kind of business</span>
                <select className="intake-input" value={find.type} onChange={(e) => setFind((f) => ({ ...f, type: e.target.value }))}>
                  <option value="all">All kinds</option>
                  {types.map((t) => <option key={t} value={t}>{t}</option>)}
                </select></label>
              <label className="intake-field"><span className="intake-label">How many</span>
                <select className="intake-input" value={find.count} onChange={(e) => setFind((f) => ({ ...f, count: Number(e.target.value) }))}>
                  {[10, 20, 30, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                </select></label>
            </div>
            <div className="leads-actions">
              <button type="button" className="btn btn-primary" onClick={runFind} disabled={finding.startsWith("Searching")}>Find businesses</button>
              <a className="btn btn-glass" href="/api/leads?format=csv">Download as a spreadsheet (CSV)</a>
            </div>
            {finding && <p className="ds-note" role="status">{finding}</p>}
          </details>
        </>
      )}
    </main>
  );
}
