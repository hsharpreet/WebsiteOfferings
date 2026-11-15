"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { OFFER_LABEL } from "@/lib/leads/offer";
import { PLAYBOOK } from "@/lib/leads/playbook";
import { LEAD_STATUSES, STATUS_LABEL, type Lead, type LeadStatus } from "@/lib/leads/types";

/**
 * Bookfront's private call list. A caller signs in once, works through the businesses (best
 * first), and records what happened on each call. The Playbook tab is the script and the answers.
 */

type Tab = "list" | "playbook";
type Filter = "to_call" | "follow_up" | "interested" | "done" | "all";
type OfferFilter = "any" | "website" | "ai_receptionist" | "both";

const OFFER_FILTERS: [OfferFilter, string][] = [
  ["any", "Any offer"],
  ["website", "Needs a website"],
  ["both", "Website + AI"],
  ["ai_receptionist", "AI receptionist only"],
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
  const dirty = status !== lead.status || notes !== lead.notes || followUp !== (lead.follow_up ?? "");
  const noCall = lead.status === "do_not_call";
  const report = lead.site_report ?? {};
  const facts = siteFacts(lead);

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
            {noCall ? <span className="leads-site">Asked not to be called.</span> : <a className="btn btn-primary" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>Call {lead.phone}</a>}
            {lead.website && <a className="btn btn-glass" href={lead.website} target="_blank" rel="noopener noreferrer nofollow">Their website</a>}
            {lead.maps_url && <a className="btn btn-glass" href={lead.maps_url} target="_blank" rel="noopener noreferrer">Google listing</a>}
          </div>
          <p className="leads-sub">{lead.address}</p>

          {report.offer && (
            <>
              <h3 className="leads-h">What to offer</h3>
              <p className="leads-quote"><strong>{OFFER_LABEL[report.offer].replace("Offer: ", "")}.</strong> {report.offerWhy}</p>
            </>
          )}

          {report.script?.length ? (
            <>
              <h3 className="leads-h">Call script for this business</h3>
              <ol className="leads-script">
                {report.script.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </>
          ) : (
            <>
              <h3 className="leads-h">Opening line</h3>
              <p className="leads-quote">{lead.opening_line}</p>
            </>
          )}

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
            <div key={item.a} className="leads-pb-item">
              {item.q && <p className="leads-pb-q">{item.q}</p>}
              <p>{item.a}</p>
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
      <header className="leads-top">
        <h1 className="leads-title">Bookfront call list</h1>
        <p className="leads-sub">
          {newToday} new today · {counts.to_call} to call · {dueToday} follow-up{dueToday === 1 ? "" : "s"} due
        </p>
        <div className="leads-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "list"} className={`ds-chip${tab === "list" ? " is-on" : ""}`} onClick={() => setTab("list")}>Businesses</button>
          <button type="button" role="tab" aria-selected={tab === "playbook"} className={`ds-chip${tab === "playbook" ? " is-on" : ""}`} onClick={() => setTab("playbook")}>Playbook: what to say</button>
        </div>
      </header>

      {tab === "playbook" ? <Playbook /> : (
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
