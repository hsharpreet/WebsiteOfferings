"use client";

import Link from "next/link";
import { useState } from "react";
import { SlotPicker } from "@/components/demo-shop/SlotPicker";
import { PortalShell } from "@/components/portal/PortalShell";
import { DEMO_SHOP, type BookingStatus, type ReminderKind } from "@/lib/demo-shop/reminders";

/** What the server sends for one booking. Times are already written out in Alberta time. */
export interface ManageData {
  token: string;
  firstName: string;
  status: BookingStatus;
  when: string;
  over: boolean;
  smsConsent: boolean;
  previewsLeft: number;
  /** Reminders this booking will get, with the day each goes out. */
  plan: { kind: ReminderKind; label: string; sendsOn: string; sent: boolean }[];
  isNew: boolean;
}

const KIND_LABEL: Record<ReminderKind, string> = { "7d": "7 days before", "3d": "3 days before", "1d": "1 day before" };

const ERRORS: Record<string, string> = {
  slot_taken: "That time was just taken. Please pick another.",
  closed: "This call can no longer be changed.",
  limit: "You have used the three previews for this booking.",
  too_many: "Too many tries. Please wait a few minutes.",
};

export function ManageView({ data }: { data: ManageData }) {
  const [status, setStatus] = useState(data.status);
  const [when, setWhen] = useState(data.when);
  const [mode, setMode] = useState<"view" | "cant" | "move">("view");
  const [slot, setSlot] = useState({ iso: "", label: "" });
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [previewsLeft, setPreviewsLeft] = useState(data.previewsLeft);
  const [moved, setMoved] = useState(false);

  const act = async (action: string, extra: Record<string, string> = {}) => {
    setBusy(action + (extra.kind ?? ""));
    setError("");
    setNote("");
    try {
      const res = await fetch("/api/demo-shop/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: data.token, action, ...extra }),
      });
      const json = (await res.json()) as { status?: BookingStatus; when?: string; previewsSent?: number; texted?: boolean; error?: string };
      if (!res.ok || !json.status) {
        setError(ERRORS[json.error ?? ""] ?? "Something went wrong. Please try again, or email hello@bookfront.ca.");
        return;
      }
      setStatus(json.status);
      if (json.when) setWhen(json.when);
      if (typeof json.previewsSent === "number") setPreviewsLeft(Math.max(0, 3 - json.previewsSent));
      if (action === "reschedule") {
        setMoved(true);
        setMode("view");
        setSlot({ iso: "", label: "" });
      }
      if (action === "cancel") setMode("view");
      if (action === "preview") setNote(json.texted ? "Sent. Check your phone." : "We could not send that text. If you replied STOP earlier, texts are off for your number.");
    } finally {
      setBusy("");
    }
  };

  const cancelled = status === "cancelled";
  const open = !cancelled && !data.over;

  return (
    <PortalShell demoShop>
      <section className="portal-section portal-spread">
        <div className="pane ds-card">
          <p className="ds-shop">{DEMO_SHOP.name}</p>
          <p className="ds-note">A demo booking site run by Bookfront at bookfront.ca/demo-shop. Questions? Email <a href="mailto:hello@bookfront.ca">hello@bookfront.ca</a>.</p>
          <h1 className="ds-service">
            {cancelled ? "Your call is cancelled" : data.over ? "This call has passed" : status === "confirmed" ? `You're confirmed, ${data.firstName}` : data.isNew ? `You're booked, ${data.firstName}` : `Hi ${data.firstName}, are you still coming?`}
          </h1>
          <p className={`ds-when${cancelled ? " is-off" : ""}`}>{DEMO_SHOP.service} with {DEMO_SHOP.host}<br /><strong>{when}</strong> · Alberta time</p>

          {cancelled && (
            <>
              <p className="ds-note">No more reminders will be sent. Thanks for letting us know.</p>
              <Link href="/demo-shop" className="btn btn-primary ds-submit">Book another time</Link>
            </>
          )}

          {open && moved && <p className="intake-promo is-on" role="status">✓ Moved. {data.smsConsent ? "We texted you the new time, and your reminders now follow it." : "Your calendar invite has been updated."}</p>}
          {open && data.isNew && !moved && (
            <p className="intake-promo is-on" role="status">
              ✓ {data.smsConsent ? "A confirmation text is on its way, and a calendar invite is in your email." : "A calendar invite is in your email. You did not ask for texts, so none will be sent."}
            </p>
          )}

          {open && mode === "view" && (
            <div className="ds-actions">
              {status !== "confirmed" && (
                <button type="button" className="btn btn-primary" disabled={busy !== ""} onClick={() => act("confirm")}>
                  {busy === "confirm" ? "Confirming…" : "Yes, I'll be there"}
                </button>
              )}
              <button type="button" className="btn btn-glass" disabled={busy !== ""} onClick={() => setMode("cant")}>
                {status === "confirmed" ? "Change or cancel" : "No, I can't make it"}
              </button>
            </div>
          )}

          {open && mode === "cant" && (
            <div className="ds-panel">
              <h2 className="ds-step-title">Would you like another time?</h2>
              <div className="ds-actions">
                <button type="button" className="btn btn-primary" onClick={() => setMode("move")}>Yes, pick a new time</button>
                <button type="button" className="btn btn-glass" disabled={busy !== ""} onClick={() => act("cancel")}>
                  {busy === "cancel" ? "Cancelling…" : "No, cancel the call"}
                </button>
              </div>
              <button type="button" className="ds-back" onClick={() => setMode("view")}>← Keep my call as it is</button>
            </div>
          )}

          {open && mode === "move" && (
            <div className="ds-panel">
              <h2 className="ds-step-title">Pick a new time</h2>
              <SlotPicker value={slot.iso} onChange={(iso, label) => setSlot({ iso, label })} />
              <div className="ds-actions">
                <button type="button" className="btn btn-primary" disabled={slot.iso === "" || busy !== ""} onClick={() => act("reschedule", { start: slot.iso })}>
                  {busy === "reschedule" ? "Moving…" : slot.label ? `Move to ${slot.label}` : "Pick a time"}
                </button>
              </div>
              <button type="button" className="ds-back" onClick={() => setMode("cant")}>← Back</button>
            </div>
          )}

          {error && <p className="onb-problems" role="alert">{error}</p>}
        </div>

        {open && data.smsConsent && (
          <div className="pane ds-card">
            <h2 className="ds-step-title">The texts for this call</h2>
            <ul className="ds-plan">
              <li className="is-sent"><span>✓</span> Confirmation, sent when you booked</li>
              {data.plan.map((r) => (
                <li key={r.kind} className={r.sent ? "is-sent" : ""}>
                  <span>{r.sent ? "✓" : "⏱"}</span> Reminder {r.label}: {r.sent ? "sent" : r.sendsOn}
                  {r.kind === "3d" ? " (asks you to confirm)" : ""}
                </li>
              ))}
              {data.plan.length === 0 && <li><span>ℹ</span> Your call is under a day away, so no reminder is scheduled. Try the previews below.</li>}
            </ul>

            <h3 className="ds-sub">Don&apos;t want to wait? See a reminder now.</h3>
            <p className="ds-note">We send the real reminder to your phone, marked as a preview. {previewsLeft} of 3 left.</p>
            <div className="ds-actions">
              {(["7d", "3d", "1d"] as ReminderKind[]).map((kind) => (
                <button key={kind} type="button" className="btn btn-glass text-sm" disabled={busy !== "" || previewsLeft === 0} onClick={() => act("preview", { kind })}>
                  {busy === `preview${kind}` ? "Sending…" : KIND_LABEL[kind]}
                </button>
              ))}
            </div>
            {note && <p className="ds-note" role="status">{note}</p>}
          </div>
        )}

        <div className="pane ds-card ds-pitch">
          <h2 className="ds-step-title">This is what your clients would get</h2>
          <p className="ds-note">
            Online booking, reminder texts and one-tap confirm, move or cancel come with every Bookfront website. Fewer no-shows, no phone tag.
          </p>
          <div className="ds-actions">
            <Link href="/request" className="btn btn-primary">Start my order</Link>
            <Link href="/pricing" className="btn btn-glass">See prices</Link>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
