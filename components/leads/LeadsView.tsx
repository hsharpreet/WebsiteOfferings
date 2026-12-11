"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import { leadsListCopy, type LeadsListCopy } from "@/lib/i18n/leads-list";
import { formatInfoSentAt, infoTextTooSoon } from "@/lib/leads/text-info-time";
import {
  DEFAULT_CALLER_NAME,
  DEFAULT_INFO_TEXT_INTEREST,
  INFO_TEXT_INTERESTS,
  INFO_TEXT_MAX_CHARS,
  INFO_TEXT_MAX_SEGMENTS,
  MAX_INFO_TEXT_NUMBERS,
  ensureInfoTextOptOut,
  infoTextDemoLink,
  infoTextPartUnits,
  infoTextPrices,
  infoTextPricingLink,
  leadInfoMessage,
  parseLeadPhones,
  splitInfoText,
  validateCustomInfoText,
  voipmsCannotText,
  type InfoTextInterest,
  type InfoTextLocale,
  type InfoTextRecipientResult,
} from "@/lib/leads/text-info";
import { LEAD_LIST_FILTERS, leadListBucket, matches, sortForFilter, type LeadListBucket, type LeadListFilter } from "@/lib/leads/list-filter";
import { SEARCH_DEBOUNCE_MS, SEARCH_RESULT_LIMIT, indexLeadsForSearch, searchIndexedLeads } from "@/lib/leads/search";
import { callBrief, OFFER_LABEL, type CallBriefSection } from "@/lib/leads/offer";
import { PLAYBOOK } from "@/lib/leads/playbook";
import { LEAD_STATUSES, STATUS_LABEL, type Lead, type LeadStatus } from "@/lib/leads/types";
import { PricingTable } from "@/components/portal/PricingTable";
import { LeadEmailBox, LeadEmailedTag, LeadEmailProvider } from "@/components/leads/LeadEmail";
import { AI_RECEPTIONIST as AI, AI_TILE, BUNDLE_SETUP, CANCEL, CHRISTMAS_CAP, CHRISTMAS_PREPAID_MONTHS, CUSTOM_PRICING_TEXT, EXTRAS, FIRST_MONTH, INTERNAL_PLANS, MONTHLY_PROMO, PLAN_NAMES, PREPAID_YEAR, PRICING, PROMO_CODES, SMS_ALLOWANCE, TEAM_MEMBERS, launchPrice, longDate, money, oneMonthAfter } from "@/lib/pricing";

/**
 * Bookfront's private call list. A caller signs in once, works through the businesses (best
 * first), and records what happened on each call. The Playbook tab is the script and the answers.
 */

type Tab = "list" | "playbook" | "pricing";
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

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton" }).format(new Date());

function statusLabel(status: LeadStatus, copy: LeadsListCopy): string {
  if (status === "no_answer") return copy.noAnswer;
  if (status === "interested") return copy.interested;
  return STATUS_LABEL[status];
}

/** Bring an element fully into view, with room at the edges. Instant, so a phone does not animate. */
function revealInView(el: HTMLElement, block: ScrollLogicalPosition) {
  const box = el.getBoundingClientRect();
  const pad = 24;
  const limit = window.innerHeight - pad;
  if (box.height > 0 && box.top >= pad && box.bottom <= limit) return;
  if (typeof el.scrollIntoView !== "function") return;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  if (block !== "start" && box.height > 0 && box.height < window.innerHeight - pad * 2 && typeof window.scrollBy === "function") {
    const delta = box.bottom > limit ? box.bottom - limit : box.top < pad ? box.top - pad : 0;
    if (delta !== 0) window.scrollBy(0, delta);
  } else {
    el.scrollIntoView({ block, inline: "nearest" });
  }
  root.style.scrollBehavior = previous;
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
          <p className="leads-price-now">{PROMO_CODES.monthly} (50% off monthly, cancel anytime): {money(PRICING.basicSetupMonthlyPromo)} setup + {money(PRICING.basicMonthlyMonthlyPromo)}/mo for {m} mo ({money(MONTHLY_PROMO.basic)} today), then {money(PRICING.basicMonthlyRegular)}/mo.</p>
          <p className="leads-price-now">{PROMO_CODES.prepaid} (60% off prepaid year): {money(PREPAID_YEAR.basic)} today ({money(PRICING.basicSetupLaunch)} setup + {m} × {money(PRICING.basicMonthlyLaunch)}), then {money(PRICING.basicMonthlyRegular)}/mo from month {m + 1}.</p>
          <p>Animated look: available on request; additional charges may apply.</p>
          <p>1 small edit a month included; larger or extra changes are {money(EXTRAS.extraRevision)} each.</p>
        </div>
      )}
      {web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.booking} (they take appointments)</strong>
          <p>Regular: setup {money(PRICING.setupRegular)}, then {money(PRICING.monthlyRegular)} a month. Today without a code: {money(FIRST_MONTH.booking)}.</p>
          <p className="leads-price-now">{PROMO_CODES.monthly} (50% off monthly, cancel anytime): {money(PRICING.setupMonthlyPromo)} setup + {money(PRICING.monthlyMonthlyPromo)}/mo for {m} mo ({money(MONTHLY_PROMO.booking)} today), then {money(PRICING.monthlyRegular)}/mo.</p>
          <p className="leads-price-now">{PROMO_CODES.prepaid} (60% off prepaid year): {money(PREPAID_YEAR.booking)} today ({money(PRICING.setupLaunch)} + {m} × {money(PRICING.monthlyLaunch)}), then {money(PRICING.monthlyRegular)}/mo from month {m + 1}.</p>
          <p>Extra team member: +{money(TEAM_MEMBERS.setupFee)} setup and {money(TEAM_MEMBERS.monthly)} a month each (+{money(TEAM_MEMBERS.setupMonthlyPromo)} &amp; {money(TEAM_MEMBERS.monthlyMonthlyPromo)}/mo with {PROMO_CODES.monthly}; +{money(TEAM_MEMBERS.setupLaunch)} + {m} × {money(TEAM_MEMBERS.monthlyLaunch)} with {PROMO_CODES.prepaid}), {TEAM_MEMBERS.textsEach} more texts each.</p>
          <p>Texts: {SMS_ALLOWANCE.included} a month per business. More: {money(SMS_ALLOWANCE.blockPrice)} per {SMS_ALLOWANCE.blockSize}, on the next bill.</p>
          <p>Online booking, reminder texts, two changes a month.</p>
        </div>
      )}
      {ai && !web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.ai}</strong>
          <p>Regular: setup {money(AI_TILE.setup)}, then {money(AI_TILE.monthly)} a month. Phone bookings and {AI_TILE.texts} texts are included. {AI.baseMinutes} minutes a month (+{AI.bonusMinutes} bonus with {PROMO_CODES.monthly} or {PROMO_CODES.prepaid}), own toll-free number.</p>
          <p className="leads-price-now">{PROMO_CODES.monthly} (50% off monthly, cancel anytime): {money(launchPrice(AI_TILE.setup, 50))} setup + {money(launchPrice(AI_TILE.monthly, 50))}/mo for {m} mo ({money(MONTHLY_PROMO.aiAlone)} today), then {money(AI_TILE.monthly)}/mo.</p>
          <p className="leads-price-now">{PROMO_CODES.prepaid} (60% off prepaid year): {money(PREPAID_YEAR.aiAlone)} today, then {money(AI_TILE.monthly)} a month from month {m + 1}.</p>
          <p>Premium AI and custom agents: {CUSTOM_PRICING_TEXT.toLowerCase()}. Past the minutes: {AI.extraPackMinutes} for {money(AI.extraPackPrice)} (packs are never discounted).</p>
        </div>
      )}
      {ai && web && (
        <div className="leads-price-block">
          <strong>{PLAN_NAMES.ai}, with a website</strong>
          <p>Quote the website first. Together, setup is {money(BUNDLE_SETUP.basicAi)} with the Custom Website, or {money(BUNDLE_SETUP.bookingAi)} with online booking. The AI part is {money(AI.bundleMonthly)} a month with a website.</p>
          <p>{AI.baseMinutes} minutes a month (+{AI.bonusMinutes} bonus with {PROMO_CODES.monthly} or {PROMO_CODES.prepaid}). Premium AI and custom agents: {CUSTOM_PRICING_TEXT.toLowerCase()}. Past the minutes: {AI.extraPackMinutes} for {money(AI.extraPackPrice)}.</p>
        </div>
      )}
      <div className="leads-price-block">
        <strong>Good to know</strong>
        <ul>
          {web && <li>Bilingual or multi-language website: available on request.</li>}
          <li>No contract. Cancel anytime.</li>
        </ul>
      </div>
      <div className="leads-price-block">
        <strong>When they pay</strong>
        <ul>
          <li>No code: setup and the first month today; the monthly fee starts one month later. If they sign up today, that is {firstMonthlyDate()}.</li>
          <li>{PROMO_CODES.monthly}: 50% off setup and monthly for the first {m} months (billed monthly, cancel anytime); regular monthly from month {m + 1}.</li>
          <li>{PROMO_CODES.prepaid} (or old {PROMO_CODES.legacyPrepaid}): 60% off setup and {m} months prepaid today; regular monthly from month {m + 1}.</li>
          <li>Changed their mind? Cancel within {CANCEL.days} days and they get 100% back (less use beyond {CANCEL.freeMinutes} call minutes or {CANCEL.freeTexts} texts). Setup is refunded too. After that they can cancel anytime: monthly stops future charges; prepaid year refunds the unused prepaid time; the setup fee is kept.</li>
        </ul>
      </div>
      <div className="leads-price-block">
        <strong>Price promise</strong>
        <ul>
          <li>Year 1 is 50% off monthly ({PROMO_CODES.monthly}) or 60% off prepaid year ({PROMO_CODES.prepaid}); year 2 is 30% off when you renew the year, then the regular price.</li>
          <li>The Christmas offer is for the first {CHRISTMAS_CAP.toLocaleString("en-CA")} businesses, until {EXTRAS.promoEnds}. Codes: {PROMO_CODES.monthly} / {PROMO_CODES.prepaid}.</li>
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

export { DEFAULT_CALLER_NAME } from "@/lib/leads/text-info";
const CALLER_KEY = "bookfront_leads_caller";

function textErrorLine(
  code: string,
  copy: LeadsListCopy,
  detail?: { chars?: number; segments?: number; encoding?: "gsm7" | "ucs2"; failedPart?: number; partsTotal?: number },
): string {
  if (code === "texts_off") return copy.textOff;
  if (code === "not_sms") return copy.textLandline;
  if (code === "sms_timeout") return copy.textTimeout;
  if (code === "opted_out") return copy.textOptedOut;
  if (code === "no_call") return copy.textNoCall;
  if (code === "too_soon") return copy.textTooSoon;
  if (code === "too_many_numbers") return copy.textTooManyNumbers(MAX_INFO_TEXT_NUMBERS);
  if (code === "bad_message") return copy.textEmpty;
  if (code === "message_too_long") return copy.textTooLong(detail?.chars ?? INFO_TEXT_MAX_CHARS + 1, INFO_TEXT_MAX_CHARS);
  if (code === "message_too_many_segments") {
    return copy.textTooManySegments(
      detail?.segments ?? INFO_TEXT_MAX_SEGMENTS + 1,
      INFO_TEXT_MAX_SEGMENTS,
      detail?.encoding ?? "gsm7",
    );
  }
  if (detail?.failedPart && detail?.partsTotal && detail.partsTotal > 1) {
    return copy.textPartStopped(detail.failedPart, detail.partsTotal);
  }
  return copy.textFailed;
}

function recipientStatusLabel(r: InfoTextRecipientResult, copy: LeadsListCopy): string {
  if (r.failedPart && r.partsTotal && r.partsTotal > 1) {
    if (r.status === "sms_timeout") return copy.textPartTimeout(r.failedPart, r.partsTotal);
    if (r.status === "sms_failed" && ((r.partsSent ?? 0) > 0 || !voipmsCannotText(r.error))) {
      return copy.textPartFailed(r.failedPart, r.partsTotal);
    }
  }
  return copy.textResultStatus[r.status];
}

function TextInfoBox({ lead, notes, onNotes, onSaved }: { lead: Lead; notes: string; onNotes: (notes: string) => void; onSaved: (lead: Lead) => void }) {
  const { locale } = useLocale();
  const copy = leadsListCopy[locale];
  const [open, setOpen] = useState(false);
  const [saidYes, setSaidYes] = useState(false);
  const [toInput, setToInput] = useState(lead.phone ?? "");
  const [interest, setInterest] = useState<InfoTextInterest>(DEFAULT_INFO_TEXT_INTEREST);
  const [textLocale, setTextLocale] = useState<InfoTextLocale>(locale);
  const [callerName, setCallerName] = useState(DEFAULT_CALLER_NAME);
  const [editingText, setEditingText] = useState(false);
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [error, setError] = useState("");
  const [sendResults, setSendResults] = useState<InfoTextRecipientResult[]>([]);
  const tooSoon = infoTextTooSoon(lead.info_text_sent_at);
  const parsedPhones = useMemo(() => parseLeadPhones(toInput, MAX_INFO_TEXT_NUMBERS), [toInput]);
  const hasValidPhones = parsedPhones.valid.length > 0 && parsedPhones.invalid.length === 0 && !parsedPhones.tooMany;

  const standardText = useMemo(
    () => leadInfoMessage(textLocale, infoTextPrices(infoTextDemoLink(), infoTextPricingLink()), interest, callerName),
    [textLocale, interest, callerName],
  );
  const activeText = customMessage ?? standardText;
  const isEdited = customMessage !== null && customMessage.trim() !== standardText;
  const customCheck = useMemo(
    () => (customMessage !== null ? validateCustomInfoText(customMessage, textLocale) : null),
    [customMessage, textLocale],
  );
  const effectiveText = useMemo(() => {
    if (customMessage === null) return standardText;
    if (customCheck?.ok) return customCheck.text;
    return ensureInfoTextOptOut(customMessage, textLocale).text;
  }, [customMessage, customCheck, standardText, textLocale]);
  const splitPreview = useMemo(() => splitInfoText(effectiveText), [effectiveText]);
  const displayChars = customCheck ? customCheck.chars : standardText.length;
  const displayTexts = splitPreview.parts.length;
  const displayEncoding = customCheck ? customCheck.segments.encoding : splitPreview.encoding;
  const messageValid = customCheck ? customCheck.ok : true;
  const messageError = customCheck && !customCheck.ok
    ? customCheck.error === "bad_message"
      ? copy.textEmpty
      : customCheck.error === "message_too_long"
        ? copy.textTooLong(customCheck.chars, INFO_TEXT_MAX_CHARS)
        : copy.textTooManySegments(customCheck.segments.segments, INFO_TEXT_MAX_SEGMENTS, customCheck.segments.encoding)
    : "";

  const canSend = saidYes && hasValidPhones && messageValid && !tooSoon && !sending && lead.status !== "do_not_call";

  const startEditing = () => {
    setEditingText(true);
    setError("");
  };

  const stopEditing = () => {
    setEditingText(false);
    if (customMessage !== null && customMessage.trim() === standardText) {
      setCustomMessage(null);
    }
  };

  const resetToStandard = () => {
    setCustomMessage(null);
    setEditingText(false);
    setError("");
  };

  useEffect(() => {
    if (!editingText) return;
    editorRef.current?.focus();
  }, [editingText]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CALLER_KEY);
      // The name lives only in this browser, so the server render cannot know it.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage after mount
      if (saved !== null) setCallerName(saved);
    } catch {
      // Private mode: falls back to DEFAULT_CALLER_NAME.
    }
  }, []);

  const send = async () => {
    if (!canSend || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setError("");
    setSendResults([]);
    try {
      const payload: Record<string, unknown> = {
        id: lead.id,
        consent: true,
        to: parsedPhones.valid.map((p) => p.e164),
        locale: textLocale,
        interest,
        caller: callerName,
        notes,
      };
      if (isEdited && customMessage !== null) {
        payload.message = customMessage;
      }
      const res = await fetch("/api/leads/text-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        chars?: number;
        segments?: number;
        encoding?: "gsm7" | "ucs2";
        failedPart?: number;
        partsTotal?: number;
        lead?: Lead;
        results?: InfoTextRecipientResult[];
        sentMessage?: string;
        edited?: boolean;
      };
      if (Array.isArray(body.results)) setSendResults(body.results);
      if (!res.ok || !body.lead) {
        const errorCode = body.error || (res.status === 504 ? "sms_timeout" : "");
        setError(textErrorLine(errorCode, copy, body));
        return;
      }
      onNotes(body.lead.notes);
      onSaved(body.lead);
      setSaidYes(false);
      setEditingText(false);
      if (body.edited && typeof body.sentMessage === "string") {
        setCustomMessage(body.sentMessage);
      }
    } catch {
      setError(copy.textFailed);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const sentLabel = lead.info_text_sent_at ? copy.textSent(formatInfoSentAt(lead.info_text_sent_at, locale)) : null;

  return (
    <div className={`leads-text-info leads-sms-box${open ? " is-open" : ""}`} data-sms-box>
      <button
        type="button"
        className="leads-sms-toggle"
        data-action="toggle-sms"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="leads-sms-toggle-main">
          <span className="leads-sms-title">{copy.textBoxTitle}</span>
          {sentLabel && <span className="leads-sms-sent-pill">{sentLabel}</span>}
        </span>
        <span className="leads-sms-chev" aria-hidden>{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="leads-sms-body">
          <div className="leads-text-top">
            <label className="leads-text-yes">
              <input data-action="text-yes" type="checkbox" checked={saidYes} onChange={(e) => setSaidYes(e.target.checked)} />
              <span>{copy.textYes}</span>
            </label>
            <div className="leads-text-interest" role="group" aria-label={copy.textInterest}>
              <span className="intake-label">{copy.textInterest}:</span>
              <div className="leads-text-interest-chips">
                {INFO_TEXT_INTERESTS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`ds-chip${interest === opt ? " is-on" : ""}`}
                    data-interest={opt}
                    aria-pressed={interest === opt}
                    onClick={() => setInterest(opt)}
                  >
                    {copy.textInterests[opt]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="leads-text-to">
            <label className="intake-field">
              <span className="intake-label">{copy.textSendTo}</span>
              <input
                className="intake-input"
                type="text"
                inputMode="tel"
                data-field="send-to"
                placeholder={copy.textSendToPlaceholder}
                value={toInput}
                onChange={(e) => {
                  setToInput(e.target.value);
                  setError("");
                }}
                aria-invalid={parsedPhones.invalid.length > 0 || parsedPhones.tooMany}
              />
            </label>
            <p className="leads-text-to-help">{copy.textSendToHelp}</p>
            {parsedPhones.valid.length > 0 && (
              <ul className="leads-phone-chips" data-role="phone-chips" aria-label={copy.textSendTo}>
                {parsedPhones.valid.map((phone) => (
                  <li key={phone.e164} className="leads-phone-chip" data-phone={phone.e164}>
                    {phone.display}
                  </li>
                ))}
              </ul>
            )}
            {(parsedPhones.invalid.length > 0 || parsedPhones.tooMany) && (
              <ul className="leads-phone-errors" data-role="phone-errors" role="alert">
                {parsedPhones.invalid.map((bad, idx) => (
                  <li key={`${bad}-${idx}`}>{copy.textBadNumber(bad)}</li>
                ))}
                {parsedPhones.tooMany && <li>{copy.textTooManyNumbers(MAX_INFO_TEXT_NUMBERS)}</li>}
              </ul>
            )}
          </div>
          <div className={`leads-text-preview${editingText ? " is-editing" : " is-frozen"}${isEdited ? " is-edited" : ""}`}>
            <div className="leads-text-preview-head">
              <span className="leads-text-preview-title">
                <span className="intake-label">{copy.textMessageLabel}</span>
                {isEdited && (
                  <span className="leads-text-edited-pill" data-role="text-edited-badge">
                    {copy.textEditedBadge}
                  </span>
                )}
              </span>
              <span className="leads-text-preview-actions">
                {editingText ? (
                  <>
                    <button
                      type="button"
                      className="leads-text-action"
                      data-action="reset-text"
                      onClick={resetToStandard}
                    >
                      {copy.textReset}
                    </button>
                    <button
                      type="button"
                      className="leads-text-action is-primary"
                      data-action="done-edit-text"
                      onClick={stopEditing}
                    >
                      {copy.textDoneEditing}
                    </button>
                  </>
                ) : (
                  <>
                    {isEdited && (
                      <button
                        type="button"
                        className="leads-text-action"
                        data-action="reset-text"
                        onClick={resetToStandard}
                      >
                        {copy.textReset}
                      </button>
                    )}
                    <button
                      type="button"
                      className="leads-text-action"
                      data-action="edit-text"
                      onClick={startEditing}
                    >
                      {copy.textEdit}
                    </button>
                  </>
                )}
              </span>
            </div>
            {editingText ? (
              <textarea
                ref={editorRef}
                className="intake-input leads-text-editor"
                data-field="text-message"
                data-state="editing"
                aria-label={copy.textMessageLabel}
                aria-invalid={!messageValid}
                rows={6}
                value={activeText}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  setError("");
                }}
              />
            ) : (
              <p
                className="leads-text-preview-body"
                data-role="text-preview"
                data-state="frozen"
                role="button"
                tabIndex={0}
                title={copy.textClickToEdit}
                aria-label={`${copy.textMessageLabel} — ${copy.textClickToEdit}`}
                onClick={startEditing}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    startEditing();
                  }
                }}
              >
                {activeText}
              </p>
            )}
            <p
              className={`leads-text-preview-meta${!messageValid ? " is-over" : ""}`}
              data-role="text-segments"
              aria-live="polite"
            >
              {copy.textPreviewMeta(displayChars, displayTexts, displayEncoding)}
            </p>
            {splitPreview.parts.length > 1 && (
              <div className="leads-text-parts" data-role="text-parts">
                <span className="leads-text-parts-label">{copy.textPartsHeading(splitPreview.parts.length)}</span>
                <ol className="leads-text-parts-list">
                  {splitPreview.parts.map((part, idx) => (
                    <li key={idx} className="leads-text-part" data-part={idx + 1}>
                      <span className="leads-text-part-body">{part}</span>
                      <span className="leads-text-part-count">
                        {infoTextPartUnits(part, splitPreview.encoding)}/{splitPreview.partLimit}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {customCheck?.stopAppended && customCheck.ok && (
              <p className="leads-text-preview-note" data-role="text-stop-note">
                {copy.textStopAutoNote}
              </p>
            )}
            {messageError && (
              <p className="leads-text-preview-error" data-role="text-message-error" role="alert">
                {messageError}
              </p>
            )}
          </div>
          <div className="leads-text-tools">
            <label className="intake-field">
              <span className="intake-label">{copy.textLang}</span>
              <select className="intake-input" value={textLocale} onChange={(e) => setTextLocale(e.target.value as InfoTextLocale)}>
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
              </select>
            </label>
            <label className="intake-field">
              <span className="intake-label">{copy.textYourName}</span>
              <input
                className="intake-input"
                data-field="caller-name"
                value={callerName}
                maxLength={60}
                autoComplete="name"
                onChange={(e) => {
                  const next = e.target.value.slice(0, 60);
                  setCallerName(next);
                  try { localStorage.setItem(CALLER_KEY, next); } catch { /* ignore */ }
                }}
              />
            </label>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            data-action="text-info"
            disabled={!canSend}
            aria-busy={sending}
            onClick={send}
          >
            {sending ? copy.textSending : copy.textSend}
          </button>
          {sentLabel && (
            <p className="leads-saved" role="status">{sentLabel}</p>
          )}
          {sendResults.length > 0 && (
            <ul className="leads-send-results" data-role="send-results" role="status">
              {sendResults.map((r, idx) => (
                <li key={`${r.to}-${idx}`} className={`leads-send-result is-${r.status}`} data-result-status={r.status}>
                  <span>{r.display}</span> — <span>{recipientStatusLabel(r, copy)}</span>
                </li>
              ))}
            </ul>
          )}
          {error && <p className="leads-failed" role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
}

function LeadCard({
  lead,
  index,
  listBucket,
  onSaved,
}: {
  lead: Lead;
  index: number;
  listBucket?: LeadListBucket;
  onSaved: (lead: Lead) => void;
}) {
  const copy = leadsListCopy[useLocale().locale];
  const [open, setOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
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

  // The page header is tall on a phone. Opening a card brings the result and Save into view.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      if (resultRef.current) revealInView(resultRef.current, "nearest");
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <li className={`pane leads-card is-${lead.site_verdict}${noCall ? " is-off" : ""}`} data-lead-id={lead.id}>
      <button type="button" className="leads-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="leads-num">{index}</span>
        <span className="leads-head-main">
          <strong>{lead.name}</strong>
          {listBucket && lead.phone && <span className="leads-head-phone">{lead.phone}</span>}
          <span className="leads-sub">
            {lead.category} · {lead.rating !== null ? `${lead.rating.toFixed(1)}★ (${lead.review_count ?? 0} reviews)` : "no reviews yet"}
          </span>
          <span className="leads-site">{lead.site_summary}</span>
          <LeadEmailedTag leadId={lead.id} />
          {report.offer && <span className={`leads-offer is-${report.offer}`}>{OFFER_LABEL[report.offer]}</span>}
        </span>
        <span className="leads-head-side">
          <span className="leads-score" title="How good a fit, 0 to 100">{lead.score}</span>
          {report.fit && (
            <span className="leads-fit" title={report.fit.reasons.join(", ")}>
              {copy.fit} {report.fit.value}
            </span>
          )}
          {listBucket && (
            <span className={`leads-list-tag is-${listBucket}`} data-role="lead-list-tag">
              {copy.filters[listBucket]}
            </span>
          )}
          <span className={`leads-status is-${lead.status}`}>{statusLabel(lead.status, copy)}</span>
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

          {report.fit && (
            <div className="leads-fit-block">
              <h3 className="leads-h">{copy.fitHeading}</h3>
              <p className="leads-quote"><strong>{copy.fit} {report.fit.value}/100.</strong> {report.fit.reasons.join(", ")}</p>
            </div>
          )}

          <div className="leads-result">
            <h3 className="leads-h">After the call</h3>
            <div className="leads-result-top" ref={resultRef}>
              <label className="intake-field">
                <span className="intake-label">What happened</span>
                <select className="intake-input" value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)}>
                  {LEAD_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s, copy)}</option>)}
                </select>
              </label>
              <button type="button" className="btn btn-primary" disabled={!dirty || state === "saving"} onClick={save}>
                {state === "saving" ? "Saving…" : "Save"}
              </button>
            </div>
            {state === "saved" && !dirty && <p className="leads-saved" role="status">Saved</p>}
            {state === "failed" && <p className="leads-failed" role="alert">Not saved. Try again.</p>}
            <label className="intake-field">
              <span className="intake-label">Follow up on</span>
              <input className="intake-input" type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
            </label>
            <label className="intake-field leads-notes">
              <span className="intake-label">Notes: who you spoke to, what they said, what they asked for</span>
              <textarea className="intake-input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <TextInfoBox lead={lead} notes={notes} onNotes={setNotes} onSaved={onSaved} />
            <LeadEmailBox lead={lead} />
          </div>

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

/** Internal-only plan (D-021): shown on this dashboard, never on /pricing or in checkout. */
function BookingOnlyRow() {
  const b = INTERNAL_PLANS.bookingOnly;
  const t = TEAM_MEMBERS;
  return (
    <section className="pane" aria-label={b.name} style={{ marginTop: 16 }}>
      <h2 className="pt-box-title">{b.name} <span className="ds-note">On request, not on the website</span></h2>
      <p className="pt-val">For a shop that already has a website and only wants online booking. Offer it only if they ask.</p>
      <table className="pt-table" style={{ width: "100%" }}>
        <thead><tr><th>Setup</th><th>Monthly</th><th>{PROMO_CODES.monthly} (monthly)</th><th>{PROMO_CODES.prepaid} (paid today)</th><th>Year 2, paid up front</th></tr></thead>
        <tbody><tr>
          <td>{money(b.setupRegular)}</td>
          <td>{money(b.monthlyRegular)}</td>
          <td>{money(b.setupMonthlyPromo)} + {money(b.monthlyMonthlyPromo)}/mo ({money(b.firstMonthPromo)} today)</td>
          <td>{money(b.prepaidYear)} ({money(b.setupLaunch)} + {CHRISTMAS_PREPAID_MONTHS} × {money(b.monthlyLaunch)})</td>
          <td>{money(b.renewalMonthly)}/mo</td>
        </tr></tbody>
      </table>
      <p className="pt-val">{b.staffIncluded} staff member and {b.texts} texts a month included. Extra staff: +{money(t.setupFee)} setup and +{money(t.monthly)}/mo each. Link or embed on their own site; we set it up.</p>
    </section>
  );
}

export function LeadsView() {
  const copy = leadsListCopy[useLocale().locale];
  const [auth, setAuth] = useState<"checking" | "in" | "out" | "off">("checking");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>("list");
  const [filter, setFilter] = useState<LeadListFilter>("to_call");
  const [moveNote, setMoveNote] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllSearch, setShowAllSearch] = useState(false);
  const [offer, setOffer] = useState<OfferFilter>("any");
  const [find, setFind] = useState({ city: "", type: "all", count: 20 });
  const [finding, setFinding] = useState("");
  // Set when a save removes the card. "" means scroll the list itself (it was the last card).
  const scrollNextId = useRef<string | null>(null);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setShowAllSearch(false);
    if (!value.trim()) setSearchQuery("");
  };

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    const timer = setTimeout(() => setSearchQuery(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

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

  const searchIndex = useMemo(() => indexLeadsForSearch(leads), [leads]);
  const isSearching = searchQuery.length > 0;

  const searchResults = useMemo(
    () => (isSearching ? searchIndexedLeads(searchIndex, searchQuery) : []),
    [isSearching, searchIndex, searchQuery],
  );

  const shown = useMemo(() => {
    const list = leads.filter((l) => matches(l, filter) && (offer === "any" || l.site_report?.offer === offer));
    const sorted = sortForFilter(list, filter);
    // The caller works through To call best-first: fit (WEB-137) then the older lead score.
    if (filter === "to_call" || filter === "all") {
      return [...sorted].sort((a, b) => (b.site_report?.fit?.value ?? -1) - (a.site_report?.fit?.value ?? -1) || b.score - a.score);
    }
    return sorted;
  }, [leads, filter, offer]);

  const visibleSearchResults = showAllSearch ? searchResults : searchResults.slice(0, SEARCH_RESULT_LIMIT);

  const counts = useMemo(() => Object.fromEntries(LEAD_LIST_FILTERS.map((f) => [f, leads.filter((l) => matches(l, f)).length])) as Record<LeadListFilter, number>, [leads]);
  const dueToday = leads.filter((l) => leadListBucket(l) === "follow_up" && l.follow_up && l.follow_up <= today()).length;

  const onLeadSaved = (saved: Lead) => {
    const prev = leads.find((l) => l.id === saved.id);
    setLeads((all) => all.map((l) => (l.id === saved.id ? saved : l)));
    if (isSearching) {
      if (prev && leadListBucket(prev) !== leadListBucket(saved)) {
        setMoveNote(`${saved.name}: ${copy.moved[leadListBucket(saved)]}`);
      }
      return;
    }
    if (!prev || filter === "all" || !matches(prev, filter) || matches(saved, filter)) return;
    const idx = shown.findIndex((l) => l.id === saved.id);
    scrollNextId.current = shown[idx + 1]?.id ?? "";
    setMoveNote(`${saved.name}: ${copy.moved[leadListBucket(saved)]}`);
  };

  useEffect(() => {
    if (scrollNextId.current === null) return;
    const id = scrollNextId.current;
    scrollNextId.current = null;
    const target = id
      ? document.querySelector<HTMLElement>(`[data-lead-id="${CSS.escape(id)}"]`)
      : document.querySelector<HTMLElement>(".leads-list");
    if (target) revealInView(target, "start");
  }, [leads]);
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
    <LeadEmailProvider>
    <main className="leads-wrap">
      <header className="leads-top">
        <div className="admin-head-row">
          <h1 className="leads-title">Bookfront call list</h1>
          <Link className="btn btn-glass" href="/admin">Admin portal →</Link>
        </div>
        <p className="leads-sub">
          {copy.summary(newToday, counts.to_call, dueToday)}
        </p>
        <div className="leads-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "list"} className={`ds-chip${tab === "list" ? " is-on" : ""}`} onClick={() => { setTab("list"); handleSearchChange(""); }}>Businesses</button>
          <button type="button" role="tab" aria-selected={tab === "playbook"} className={`ds-chip${tab === "playbook" ? " is-on" : ""}`} onClick={() => { setTab("playbook"); handleSearchChange(""); }}>Playbook: what to say</button>
          <button type="button" role="tab" aria-selected={tab === "pricing"} className={`ds-chip${tab === "pricing" ? " is-on" : ""}`} onClick={() => { setTab("pricing"); handleSearchChange(""); }}>Pricing table</button>
        </div>
        <div className="leads-search-bar" role="search">
          <input
            className="intake-input leads-search"
            type="search"
            data-field="leads-search"
            aria-label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {searchInput && (
            <button
              type="button"
              className="btn btn-glass leads-search-clear"
              data-action="clear-search"
              onClick={() => handleSearchChange("")}
            >
              {copy.searchClear}
            </button>
          )}
        </div>
      </header>

      {isSearching ? (
        <section className="leads-search-results" data-role="search-results">
          <p className="leads-search-meta" data-role="search-meta" role="status">
            {copy.searchResults(searchResults.length)}
          </p>
          {moveNote && <p className="leads-moved" role="status">{moveNote}</p>}
          {searchResults.length === 0 ? (
            <p className="ds-note">{copy.searchEmpty}</p>
          ) : (
            <>
              <ol className="leads-list">
                {visibleSearchResults.map(({ lead, bucket }, i) => (
                  <LeadCard key={lead.id} lead={lead} index={i + 1} listBucket={bucket} onSaved={onLeadSaved} />
                ))}
              </ol>
              {!showAllSearch && searchResults.length > SEARCH_RESULT_LIMIT && (
                <button
                  type="button"
                  className="btn btn-glass leads-search-more"
                  onClick={() => setShowAllSearch(true)}
                >
                  {copy.searchShowAll(searchResults.length)}
                </button>
              )}
            </>
          )}
        </section>
      ) : tab === "pricing" ? <><PricingTable locale="en" withCustom /><BookingOnlyRow /></> : tab === "playbook" ? <Playbook /> : (
        <>
          <div className="leads-filters">
            {LEAD_LIST_FILTERS.map((f) => (
              <button key={f} type="button" className={`ds-chip${filter === f ? " is-on" : ""}`} onClick={() => { setFilter(f); setMoveNote(""); }}>
                {copy.filters[f]} ({counts[f]})
              </button>
            ))}
            <select className="intake-input leads-offer-pick" aria-label="What to offer" value={offer} onChange={(e) => setOffer(e.target.value as OfferFilter)}>
              {OFFER_FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>

          {moveNote && <p className="leads-moved" role="status">{moveNote}</p>}
          {shown.length === 0 && <p className="ds-note">Nothing here yet.</p>}
          <ol className="leads-list">
            {shown.map((lead, i) => (
              <LeadCard key={`${lead.id}:${lead.status}:${lead.follow_up ?? ""}`} lead={lead} index={i + 1} onSaved={onLeadSaved} />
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
    </LeadEmailProvider>
  );
}
