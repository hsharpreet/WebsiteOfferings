"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { availabilityDays, mergeBusy } from "@/lib/booking/availability";
import type { BusyByDate } from "@/lib/booking/get-repo";
import { CHIP_BASE, CHIP_OFF, CHIP_ON, CHIP_PICKED, DAY_OFF } from "@/lib/booking/chip-classes";
import { buildSmsConsent, bookingSmsConsentText, type BookingPayload } from "@/lib/booking/sms-consent";
import { SmsLegalLine } from "@/components/booking/SmsLegalLine";
import { demoBusy } from "@/lib/demo/busy";
import { BOOK_COPY } from "@/lib/i18n/book";
import type { Locale } from "@/lib/i18n/types";
import { formatPrice } from "@/lib/site/format";
import type { TenantSite } from "@/lib/site/types";
import { formatDateShort, formatMinutes } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";

/**
 * The booking page a shop embeds on its own site (WEB-089, step 1).
 * Mobile first. Colour comes from `?accent=` (6-digit hex) or the shop's own look.
 * It tells the parent page its height so the iframe never scrolls inside itself.
 * Saving is OFF until step 3: submitting shows the shop's phone number instead.
 */
const HEX = /^[0-9a-f]{6}$/i;

// SMS opt-in box (Twilio rejected an opt-in that "appears pre-selected"). Unchecked must read as
// EMPTY in any browser or screenshot: white inside, dark border. Checked: accent fill + white tick.
export const SMS_OPTIN_BOX_CLASS =
  "mt-0.5 size-6 shrink-0 cursor-pointer appearance-none rounded-md border-2 border-slate-700 bg-white bg-center bg-no-repeat " +
  "checked:border-[var(--bf-accent)] checked:bg-[var(--bf-accent)] " +
  "checked:bg-[url('data:image/svg+xml;utf8,<svg_xmlns=%27http://www.w3.org/2000/svg%27_viewBox=%270_0_16_16%27><path_d=%27M3.5_8.5l3_3_6-7%27_stroke=%27white%27_stroke-width=%272.2%27_fill=%27none%27_stroke-linecap=%27round%27_stroke-linejoin=%27round%27/></svg>')] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900";

export function EmbedBooking({
  site,
  busy,
  onSubmit,
  preset,
  bare,
}: {
  site: TenantSite;
  /** Start with this service (and barber) already chosen. Used by the shop page's Book buttons. */
  preset?: { serviceId: string; staffId?: string };
  /** Inside the shop page: no title, service list or footer (the page around it has them). */
  bare?: boolean;
  /** Booked time per date and staff id, read on the server. */
  busy?: BusyByDate;
  onSubmit?: (payload: BookingPayload) => void;
}) {
  const params = useSearchParams();
  const langParam = params.get("lang");
  const locale: Locale = langParam === "fr" || langParam === "es" ? langParam : "en";
  const t = BOOK_COPY[locale];
  const accentParam = params.get("accent")?.replace("#", "") ?? "";
  const accent = HEX.test(accentParam) ? `#${accentParam}` : (site.bookingAccent ?? site.simple?.accent ?? "#1d4ed8");

  const rootRef = useRef<HTMLDivElement>(null);
  const now = useLocalNow(site.timezone);
  const [serviceId, setServiceId] = useState<string | null>(preset?.serviceId ?? null);
  const [staffId, setStaffId] = useState<string | "any" | null>(preset?.staffId ?? null);
  const [date, setDate] = useState<string | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  // Optional booking-text opt-in. Unticked by default; booking works without it.
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [touched, setTouched] = useState(false);
  // What the last submit did: "soon" = saving is switched off (flag off), the others come from /api/book.
  const [outcome, setOutcome] = useState<null | "soon" | "booked" | "taken" | "error">(null);
  const [saving, setSaving] = useState(false);
  // One key per attempt at the same slot, so a double tap books once.
  const keyRef = useRef<string | null>(null);
  const setSubmitted = (v: boolean) => {
    if (!v) {
      setOutcome(null);
      keyRef.current = null;
    }
  };

  async function submit(payload: BookingPayload) {
    onSubmit?.(payload);
    keyRef.current ??= crypto.randomUUID();
    setSaving(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, idempotencyKey: keyRef.current }),
      });
      setOutcome(res.ok ? "booked" : res.status === 409 ? "taken" : res.status === 503 ? "soon" : "error");
      if (res.status === 409) setStart(null);
    } catch {
      setOutcome("error");
    } finally {
      setSaving(false);
    }
  }

  const service = site.services.find((s) => s.id === serviceId);
  const qualified = service ? site.staff.filter((m) => m.serviceIds.includes(service.id)) : [];
  const effectiveStaff = staffId ?? (qualified.length === 1 ? qualified[0].id : null);

  // Auto-height: tell the embedding page how tall we are.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || window.parent === window) return;
    const send = () =>
      window.parent.postMessage({ type: "bookfront:height", slug: site.slug, height: Math.ceil(el.scrollHeight) }, "*");
    const ro = new ResizeObserver(send);
    ro.observe(el);
    send();
    return () => ro.disconnect();
  }, [site.slug]);

  const days =
    now && serviceId && effectiveStaff
      ? availabilityDays({
          site,
          serviceId,
          staffId: effectiveStaff,
          today: now.date,
          nowMinutes: now.minutes,
          // Real bookings, plus the made-up busy time on demo shops.
          busyFor: (d) => mergeBusy(site.isDemo ? demoBusy(site, d) : {}, busy?.[d] ?? {}),
        })
      : [];

  const active = days.find((d) => d.date === date) ?? days.find((d) => d.slots.length > 0);

  const digits = form.phone.replace(/\D/g, "");
  const nameOk = form.name.trim().length >= 2;
  const phoneOk = digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
  const emailOk = form.email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const shopPhone = site.content.contact.phone;
  const telHref = shopPhone ? `tel:${shopPhone.replace(/[^\d+]/g, "")}` : undefined;

  const groups = active
    ? [
        { label: t.morning, from: 0, to: 720 },
        { label: t.afternoon, from: 720, to: 1020 },
        { label: t.evening, from: 1020, to: 1440 },
      ]
        .map((g) => ({ ...g, slots: active.slots.filter((s) => s.start >= g.from && s.start < g.to) }))
        .filter((g) => g.slots.length > 0)
    : [];

  const chipBase = CHIP_BASE;
  const chipOn = CHIP_ON;
  const chipOff = CHIP_OFF;
  const chipPicked = CHIP_PICKED;

  return (
    <div
      ref={rootRef}
      style={{ ["--bf-accent" as string]: accent }}
      className={bare ? "w-full text-slate-900" : "mx-auto w-full max-w-[520px] bg-white p-4 text-slate-900"}
    >
      {!bare && <h1 className="m-0 mb-4 text-xl font-semibold">{site.name}</h1>}

      <section aria-labelledby="bf-service" className="mb-5" hidden={bare}>
        <h2 id="bf-service" className="m-0 mb-2 text-sm font-semibold text-slate-600">
          {t.service}
        </h2>
        <ul className="m-0 grid list-none gap-2 p-0">
          {site.services.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === serviceId}
                onClick={() => {
                  setServiceId(s.id);
                  setStaffId(null);
                  setDate(null);
                  setStart(null);
                  setSubmitted(false);
                }}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left ${
                  s.id === serviceId ? "border-[var(--bf-accent)] ring-2 ring-[var(--bf-accent)]" : "border-slate-300"
                }`}
              >
                <span>
                  <span className="block font-semibold">{locale === "fr" ? (s.nameFr ?? s.name) : s.name}</span>
                  <span className="block text-sm text-slate-600">
                    {s.durationMin} {t.min}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatPrice(s.priceCents)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {service && qualified.length > 1 && (
        <section aria-labelledby="bf-staff" className="mb-5">
          <h2 id="bf-staff" className="m-0 mb-2 text-sm font-semibold text-slate-600">
            {t.staff}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {[{ id: "any", name: t.anyone }, ...qualified].map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === staffId}
                onClick={() => {
                  setStaffId(m.id);
                  setDate(null);
                  setStart(null);
                }}
                className={`${chipBase} ${m.id === staffId ? chipPicked : chipOff}`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {service && effectiveStaff && (
        <section aria-labelledby="bf-time" className="mb-5">
          <h2 id="bf-time" className="m-0 mb-2 text-sm font-semibold text-slate-600">
            {t.time}
          </h2>
          {!now ? (
            <p className="text-slate-600">{t.loading}</p>
          ) : !active ? (
            <p className="text-slate-600">{t.noTimes}</p>
          ) : (
            <>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3" role="group" aria-label={t.day}>
                {days.map((d) => {
                  const [wd, rest] = formatDateShort(d.date).split(", ");
                  const selected = d.date === active.date;
                  return (
                    <button
                      key={d.date}
                      data-selected={selected}
                      type="button"
                      disabled={d.slots.length === 0}
                      aria-pressed={selected}
                      onClick={() => {
                        setDate(d.date);
                        setStart(null);
                      }}
                      className={`flex h-[4.25rem] w-[4rem] shrink-0 flex-col items-center justify-center rounded-xl border text-sm disabled:opacity-35 ${
                        selected ? chipOn : DAY_OFF
                      }`}
                    >
                      <span className="text-xs">{d.isToday ? t.today : wd}</span>
                      <span className="font-semibold">{rest?.split(" ")[1]}</span>
                      <span className="text-[0.7rem]">{rest?.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
              {groups.map((g) => (
                <div key={g.label} className="mb-3">
                  <h3 className="m-0 mb-1.5 text-sm text-slate-600">{g.label}</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {g.slots.map((s) => (
                      <button
                        key={s.start}
                        type="button"
                        aria-pressed={s.start === start}
                        onClick={() => {
                          setStart(s.start);
                          setSubmitted(false);
                        }}
                        data-selected={s.start === start}
                        className={`${chipBase} ${s.start === start ? chipOn : chipOff}`}
                      >
                        {formatMinutes(s.start)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      )}

      {service && start !== null && active && (
        <form
          noValidate
          className="mb-5 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (!(nameOk && phoneOk && emailOk)) return;
            // The payload carries the consent (wording version + time) so step 4 can store it.
            if (saving) return;
            void submit({
              slug: site.slug,
              serviceId: service.id,
              staffId: effectiveStaff ?? "any",
              date: active.date,
              startMinutes: start,
              name: form.name.trim(),
              phone: form.phone,
              email: form.email,
              smsConsent: buildSmsConsent(smsOptIn, locale),
            });
          }}
        >
          <h2 className="m-0 text-sm font-semibold text-slate-600">{t.details}</h2>
          <Input label={t.name} value={form.name} autoComplete="name" error={touched && !nameOk ? t.nameError : undefined} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
          <Input label={t.phone} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} error={touched && !phoneOk ? t.phoneError : undefined} onChange={(v) => setForm((f) => ({ ...f, phone: v }))} />
          <label className="flex items-start gap-3 text-sm font-normal leading-snug text-slate-700">
            <input
              type="checkbox"
              name="smsOptIn"
              checked={smsOptIn}
              onChange={(e) => setSmsOptIn(e.target.checked)}
              className={SMS_OPTIN_BOX_CLASS}
            />
            <span>{bookingSmsConsentText(locale, site.name)}</span>
          </label>
          <SmsLegalLine locale={locale} />
          <Input label={t.email} type="email" inputMode="email" autoComplete="email" value={form.email} error={touched && !emailOk ? t.emailError : undefined} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
          <button type="submit" disabled={saving} className="min-h-12 rounded-xl bg-[var(--bf-accent)] px-4 font-semibold text-white disabled:opacity-60">
            {saving ? t.saving : `${t.book} ${active.isToday ? t.today : formatDateShort(active.date)} ${formatMinutes(start)}`}
          </button>
          {outcome && (
            <div
              role="status"
              className={`rounded-xl border p-3 text-sm ${
                outcome === "booked" ? "border-green-300 bg-green-50 text-green-950" : "border-amber-300 bg-amber-50 text-amber-950"
              }`}
            >
              <p className="m-0 font-semibold">
                {{ soon: t.soonTitle, booked: t.bookedTitle, taken: t.takenTitle, error: t.errorTitle }[outcome]}
              </p>
              <p className="m-0 mt-1">
                {{ soon: t.soonBody, booked: t.bookedBody, taken: t.takenBody, error: t.errorBody }[outcome]}
              </p>
            </div>
          )}
        </form>
      )}

      {!bare && (
        <footer className="border-t border-slate-200 pt-3 text-sm text-slate-600">
          {telHref && (
            <p className="m-0">
              {t.callUs}{" "}
              <a href={telHref} className="font-semibold underline">
                {shopPhone}
              </a>
            </p>
          )}
          <p className="m-0 mt-1 text-xs">{t.poweredBy}</p>
        </footer>
      )}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  error,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`min-h-12 rounded-xl border bg-white px-3 text-base text-slate-900 ${error ? "border-red-600" : "border-slate-300"}`}
        {...rest}
      />
      {error && <span className="text-sm font-normal text-red-700">{error}</span>}
    </label>
  );
}
