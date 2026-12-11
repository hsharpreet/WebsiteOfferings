"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { appendEmailFooter } from "@/lib/email";
import {
  LEAD_EMAIL_INTERESTS,
  LEAD_EMAIL_INTEREST_LABEL,
  LEAD_EMAIL_RESEND_DAYS,
  LEAD_EMAILS_OFF_MESSAGE,
  cleanLeadEmail,
  leadEmailedLabel,
  leadInfoEmail,
  type LeadEmailInterest,
} from "@/lib/leads/info-email";
import type { Lead } from "@/lib/leads/types";

/** The /leads info email (WEB-146): the "Emailed …" line on a lead row and the send box. */

interface Sent {
  lead_id: string;
  email: string;
  interests: LeadEmailInterest[];
  sent_at: string;
}

interface LeadEmailState {
  /** HQ switch. */
  on: boolean;
  /** False until migration 0016 is applied. */
  ready: boolean;
  /** Latest sent email per lead id. */
  latest: Record<string, Sent>;
  record: (sent: Sent) => void;
}

const Context = createContext<LeadEmailState>({ on: false, ready: false, latest: {}, record: () => undefined });

export function LeadEmailProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Omit<LeadEmailState, "record">>({ on: false, ready: false, latest: {} });

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const res = await fetch("/api/leads/email", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { on?: boolean; ready?: boolean; sent?: Sent[] };
        const latest: Record<string, Sent> = {};
        for (const row of json.sent ?? []) latest[row.lead_id] ??= row;
        if (live) setData({ on: json.on === true, ready: json.ready === true, latest });
      } catch {
        // The rest of the call list works without this.
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const record = (sent: Sent) => setData((d) => ({ ...d, latest: { ...d.latest, [sent.lead_id]: sent } }));
  return <Context.Provider value={{ ...data, record }}>{children}</Context.Provider>;
}

export function LeadEmailedTag({ leadId }: { leadId: string }) {
  const sent = useContext(Context).latest[leadId];
  if (!sent) return null;
  return <span className="leads-sub" data-role="lead-emailed">{leadEmailedLabel(sent.sent_at, sent.interests)}</span>;
}

const ERRORS: Record<string, string> = {
  bad_email: "That email address does not look right.",
  no_interest: "Tick at least one box.",
  emails_off: LEAD_EMAILS_OFF_MESSAGE,
  not_ready: "Email is not set up yet.",
  no_call: "This business asked not to be contacted.",
  rate_limited: "Too many emails at once. Wait a minute.",
  address_no_contact: "This email address belongs to a business that asked not to be contacted.",
  just_sent: "Just sent. Wait a minute before sending again.",
  daily_cap: "Daily limit of 100 emails reached. Try again tomorrow.",
};

export function LeadEmailBox({ lead }: { lead: Lead }) {
  const { on, ready, latest, record } = useContext(Context);
  const [email, setEmail] = useState(latest[lead.id]?.email ?? "");
  const [interests, setInterests] = useState<LeadEmailInterest[]>([]);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");
  /** Set after "already sent": the next press sends anyway. */
  const [confirming, setConfirming] = useState(false);

  const noCall = lead.status === "do_not_call";
  const address = cleanLeadEmail(email);
  const preview = interests.length > 0 ? leadInfoEmail(lead.name, interests) : null;
  const blockedNote = noCall ? ERRORS.no_call : !on ? LEAD_EMAILS_OFF_MESSAGE : !ready ? ERRORS.not_ready : "";

  const toggle = (interest: LeadEmailInterest) => {
    setConfirming(false);
    setInterests((list) => LEAD_EMAIL_INTERESTS.filter((i) => (i === interest ? !list.includes(i) : list.includes(i))));
  };

  const send = async () => {
    if (!address) return;
    setSending(true);
    setNote("");
    try {
      const res = await fetch("/api/leads/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lead.id, email: address, interests, confirm: confirming }),
      });
      const json = (await res.json().catch(() => ({}))) as { sent?: Sent; error?: string };
      if (res.ok && json.sent) {
        record(json.sent);
        setConfirming(false);
        setNote(`Sent to ${address}.`);
      } else if (json.error === "too_soon") {
        setConfirming(true);
        setNote(`This address was already emailed in the last ${LEAD_EMAIL_RESEND_DAYS} days. Press "Send again" to send anyway.`);
      } else {
        setNote(ERRORS[json.error ?? ""] ?? "Not sent. Try again.");
      }
    } catch {
      setNote("No answer from the server. Check hello@bookfront.ca before trying again.");
    }
    setSending(false);
  };

  return (
    <div className="leads-email">
      <h3 className="leads-h">Email them the info</h3>
      <label className="intake-field">
        <span className="intake-label">Their email</span>
        <input
          className="intake-input"
          type="email"
          inputMode="email"
          autoComplete="off"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setConfirming(false);
          }}
        />
      </label>
      {LEAD_EMAIL_INTERESTS.map((interest) => (
        <label key={interest} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
          <input type="checkbox" checked={interests.includes(interest)} onChange={() => toggle(interest)} />
          <span>{LEAD_EMAIL_INTEREST_LABEL[interest]}</span>
        </label>
      ))}
      {preview && (
        <details>
          <summary>Preview the email</summary>
          <p className="leads-sub">Subject: {preview.subject}</p>
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{appendEmailFooter(preview.text)}</pre>
        </details>
      )}
      <button
        type="button"
        className="btn btn-primary"
        disabled={Boolean(blockedNote) || !address || interests.length === 0 || sending}
        onClick={send}
      >
        {sending ? "Sending…" : confirming ? "Send again" : "Send email"}
      </button>
      {blockedNote && <p className="leads-sub">{blockedNote}</p>}
      {note && <p className="leads-sub" role="status">{note}</p>}
    </div>
  );
}
