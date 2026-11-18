"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { BookingPreset } from "@/components/booking/BookingContext";
import { slotsForService, type StaffSlot } from "@/lib/booking/slots";
import { demoBusy } from "@/lib/demo/busy";
import type { TenantSite } from "@/lib/site/types";
import { addDays, formatDateShort, formatMinutes } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";
import { formatPrice } from "@/lib/site/format";

type Step = "service" | "staff" | "time" | "details" | "done";

const STEP_TITLES: Record<Step, string> = {
  service: "Choose a service",
  staff: "Choose a barber",
  time: "Pick a time",
  details: "Your details",
  done: "You're booked",
};

/** Same-day bookings need at least this much notice. */
const LEAD_MINUTES = 30;
const DAYS_AHEAD = 14;

export function BookingSheet({
  site,
  open,
  preset,
  onClose,
}: {
  site: TenantSite;
  open: boolean;
  preset: BookingPreset;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const advisor = site.kind === "real_estate";
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const [serviceId, setServiceId] = useState<string | undefined>(preset.serviceId);
  const [staffId, setStaffId] = useState<string | "any" | undefined>(preset.staffId);
  const [history, setHistory] = useState<Step[]>(() => [
    preset.serviceId ? (preset.staffId ? "time" : "staff") : "service",
  ]);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<{ start: number; staffId: string } | null>(null);
  const now = useLocalNow(site.timezone);
  const [form, setForm] = useState({ name: "", phone: "", email: "", sms: false });
  const [touched, setTouched] = useState(false);

  const step = history[history.length - 1];
  const go = (next: Step) => setHistory((h) => [...h, next]);
  const back = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));

  const service = site.services.find((s) => s.id === serviceId);
  const barber = site.staff.find((m) => m.id === (slot?.staffId ?? staffId));

  // Escape closes; lock page scroll while open; move focus into the sheet.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const days = useMemo(() => {
    if (!now || !serviceId || !staffId) return [];
    return Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const d = addDays(now.date, i);
      const slots = slotsForService({
        site,
        serviceId,
        staffId,
        date: d,
        busyByStaff: demoBusy(site, d),
        notBefore: i === 0 ? now.minutes + LEAD_MINUTES : 0,
      });
      return { date: d, slots, isToday: i === 0 };
    });
  }, [now, serviceId, staffId, site]);

  const activeDay = days.find((d) => d.date === date) ?? days.find((d) => d.slots.length > 0);

  const phoneDigits = form.phone.replace(/\D/g, "");
  const nameOk = form.name.trim().length >= 2;
  const phoneOk = phoneDigits.length === 10 || (phoneDigits.length === 11 && phoneDigits.startsWith("1"));
  const emailOk = form.email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  const when =
    slot && activeDay ? `${activeDay.isToday ? "Today" : formatDateShort(activeDay.date)} at ${formatMinutes(slot.start)}` : "";

  const qualified = service ? site.staff.filter((m) => m.serviceIds.includes(service.id)) : [];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <motion.div
            className="absolute inset-0 bg-[rgba(4,8,16,0.6)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="pane pane-strong relative flex max-h-[88svh] w-full flex-col rounded-b-none outline-none sm:max-w-[520px] sm:rounded-b-[28px]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            {/* Grab handle on phones */}
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/25 sm:hidden" aria-hidden />

            <header className="flex items-center gap-2 px-4 pb-2 pt-3 sm:px-6 sm:pt-5">
              {history.length > 1 && step !== "done" ? (
                <button type="button" onClick={back} className="btn btn-glass h-10 min-h-0 w-10 px-0" aria-label="Back">
                  <Chevron dir="left" />
                </button>
              ) : (
                <span className="w-10" aria-hidden />
              )}
              <h2 id={titleId} className="flex-1 text-center font-[family-name:var(--font-display)] text-lg font-semibold">
                {step === "staff" && advisor ? "Choose an advisor" : STEP_TITLES[step]}
              </h2>
              <button type="button" onClick={onClose} className="btn btn-glass h-10 min-h-0 w-10 px-0" aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {step !== "service" && step !== "done" && service && (
              <p className="px-4 pb-3 text-center text-sm text-chrome sm:px-6">
                {service.name}, {service.durationMin} min
                {barber ? ` with ${barber.name}` : staffId === "any" ? (advisor ? " with any advisor" : " with any barber") : ""}
                {when && step === "details" ? `, ${when}` : ""}
              </p>
            )}

            <div className="relative flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={reduce ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: 0.18 }}
                >
                  {step === "service" && (
                    <ul className="m-0 list-none p-0">
                      {site.services.map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            className="menu-row"
                            onClick={() => {
                              setServiceId(s.id);
                              setDate(null);
                              // Keep a preset barber only if they do this service.
                              const presetFits =
                                !!staffId &&
                                staffId !== "any" &&
                                !!site.staff.find((m) => m.id === staffId)?.serviceIds.includes(s.id);
                              const able = site.staff.filter((m) => m.serviceIds.includes(s.id));
                              if (presetFits) {
                                go("time");
                              } else if (able.length === 1) {
                                // Only one barber does this service: no point asking.
                                setStaffId(able[0].id);
                                go("time");
                              } else {
                                setStaffId(undefined);
                                go("staff");
                              }
                            }}
                          >
                            <span className="font-semibold">{s.name}</span>
                            <span className="font-semibold tabular-nums">{formatPrice(s.priceCents)}</span>
                            <span className="text-sm text-chrome">{s.durationMin} min</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {step === "staff" && (
                    <ul className="m-0 grid list-none gap-2 p-0">
                      {qualified.length > 1 && (
                        <li>
                          <ChoiceButton
                            title={advisor ? "Any advisor" : "Any barber"}
                            detail={advisor ? "First open time" : "First chair that's free"}
                            onClick={() => {
                              setStaffId("any");
                              setDate(null);
                              go("time");
                            }}
                          />
                        </li>
                      )}
                      {qualified.map((m) => (
                        <li key={m.id}>
                          <ChoiceButton
                            title={m.name}
                            detail={m.role}
                            monogram={m.name[0]}
                            onClick={() => {
                              setStaffId(m.id);
                              setDate(null);
                              go("time");
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  )}

                  {step === "time" && (
                    <TimeStep
                      days={days}
                      activeDate={activeDay?.date ?? null}
                      onPickDate={setDate}
                      onPickSlot={(s: StaffSlot) => {
                        setSlot({ start: s.start, staffId: s.staffIds[0] });
                        go("details");
                      }}
                      loading={!now}
                    />
                  )}

                  {step === "details" && (
                    <form
                      className="grid gap-3"
                      noValidate
                      onSubmit={(e) => {
                        e.preventDefault();
                        setTouched(true);
                        if (nameOk && phoneOk && emailOk) go("done");
                      }}
                    >
                      <Field
                        label="Name"
                        autoComplete="name"
                        value={form.name}
                        onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                        error={touched && !nameOk ? (advisor ? "Enter your name so the desk knows who is coming." : "Enter your name so your barber knows who's next.") : undefined}
                      />
                      <Field
                        label="Mobile number"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="403 555 0123"
                        value={form.phone}
                        onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                        error={touched && !phoneOk ? "Enter a 10-digit mobile number." : undefined}
                      />
                      <Field
                        label="Email (optional)"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                        error={touched && !emailOk ? "Check the email address." : undefined}
                      />
                      {/* SMS opt-in: optional and unchecked — booking never requires it (carrier rule).
                          Hidden on demo shops: no shop number is registered yet, and reviewers must not
                          read the demos as Bookfront texting for other businesses (docs/19). */}
                      {!site.isDemo && (
                      <label className="flex items-start gap-3 text-xs text-chrome">
                        <input
                          type="checkbox"
                          className="sms-optin-box"
                          checked={form.sms}
                          onChange={(e) => setForm((f) => ({ ...f, sms: e.target.checked }))}
                        />
                        <span>
                          {/* The shop is the sender of its clients' texts, from its own number (WEB-012). */}
                          Text me appointment confirmations and reminders from {site.name}. Msg frequency
                          varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help.
                          Optional — you can book without it.{" "}
                          <a href="/privacy" className="underline" target="_blank" rel="noopener noreferrer">Privacy</a>
                        </span>
                      </label>
                      )}
                      <button type="submit" className="btn btn-primary mt-1 w-full">
                        Book {when}
                      </button>
                    </form>
                  )}

                  {step === "done" && service && slot && activeDay && (
                    <div className="grid gap-4 pt-2 text-center">
                      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-fill text-on-accent shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
                        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
                          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div>
                        <p className="m-0 font-[family-name:var(--font-display)] text-xl font-semibold">{when}</p>
                        <p className="m-0 mt-1 text-chrome">
                          {service.name} with {barber?.name ?? (advisor ? "an advisor" : "your barber")}, {formatPrice(service.priceCents)}
                        </p>
                      </div>
                      <p className="m-0 text-sm text-chrome">
                        {site.isDemo
                          ? "Keep this screen or your email for the details."
                          : form.sms
                            ? `A confirmation text would go to ${form.phone}. Use the link in it to move or cancel.`
                            : "You chose not to get texts, so keep this screen or your email for the details."}
                      </p>
                      {site.isDemo && (
                        <p className="m-0 rounded-2xl border border-lamp/30 bg-lamp/10 px-4 py-3 text-sm text-lamp">
                          This is a demo shop, so no booking was made and no text was sent.
                        </p>
                      )}
                      <button type="button" className="btn btn-glass w-full" onClick={onClose}>
                        Done
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function TimeStep({
  days,
  activeDate,
  onPickDate,
  onPickSlot,
  loading,
}: {
  days: { date: string; slots: StaffSlot[]; isToday: boolean }[];
  activeDate: string | null;
  onPickDate: (d: string) => void;
  onPickSlot: (s: StaffSlot) => void;
  loading: boolean;
}) {
  if (loading) return <p className="py-8 text-center text-chrome">Loading times…</p>;
  const active = days.find((d) => d.date === activeDate);
  if (!active) {
    return (
      <p className="py-8 text-center text-chrome">
        No times left in the next two weeks. Call the shop and we&apos;ll fit you in.
      </p>
    );
  }
  const groups = [
    { label: "Morning", from: 0, to: 720 },
    { label: "Afternoon", from: 720, to: 1020 },
    { label: "Evening", from: 1020, to: 1440 },
  ]
    .map((g) => ({ ...g, slots: active.slots.filter((s) => s.start >= g.from && s.start < g.to) }))
    .filter((g) => g.slots.length > 0);

  return (
    <div>
      <div className="snap-row !mx-[-1rem] !grid-flow-col !grid-cols-none !auto-cols-[4.25rem] !overflow-x-auto !px-4 !pb-3 sm:!mx-[-1.5rem] sm:!px-6" role="listbox" aria-label="Day">
        {days.map((d) => {
          const [wd, rest] = formatDateShort(d.date).split(", ");
          const disabled = d.slots.length === 0;
          const selected = d.date === active.date;
          return (
            <button
              key={d.date}
              type="button"
              role="option"
              aria-selected={selected}
              disabled={disabled}
              onClick={() => onPickDate(d.date)}
              className={`flex h-[4.5rem] flex-col items-center justify-center rounded-2xl border text-sm transition-colors ${
                selected
                  ? "border-accent-fill bg-accent-fill text-on-accent"
                  : "border-white/12 bg-white/5 text-ice hover:bg-white/10"
              } disabled:cursor-not-allowed disabled:opacity-35`}
            >
              <span className="text-xs opacity-80">{d.isToday ? "Today" : wd}</span>
              <span className="font-semibold">{rest?.split(" ")[1]}</span>
              <span className="text-[0.7rem] opacity-70">{rest?.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
      <div className="grid gap-4 pt-1">
        {groups.map((g) => (
          <section key={g.label}>
            <h3 className="m-0 mb-2 text-sm font-medium text-chrome">{g.label}</h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {g.slots.map((s) => (
                <button
                  key={s.start}
                  type="button"
                  onClick={() => onPickSlot(s)}
                  className="min-h-11 rounded-xl border border-white/12 bg-white/5 text-sm font-medium tabular-nums transition-colors hover:border-pole-red/60 hover:bg-pole-red/15"
                >
                  {formatMinutes(s.start)}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function ChoiceButton({
  title,
  detail,
  monogram,
  onClick,
}: {
  title: string;
  detail: string;
  monogram?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-white/12 bg-white/5 p-3 text-left transition-colors hover:bg-white/10"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/8 font-[family-name:var(--font-display)] text-base font-semibold">
        {monogram ?? (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="16.5" cy="10" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6M14.5 15.2c2.6-.4 5 .9 5.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-chrome">{detail}</span>
      </span>
      <Chevron dir="right" />
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  ...input
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`min-h-12 rounded-xl border bg-white/6 px-3.5 text-base text-ice outline-none transition-colors placeholder:text-chrome/60 focus:border-pole-blue focus:bg-white/10 ${
          error ? "border-pole-red" : "border-white/15"
        }`}
        {...input}
      />
      {error && (
        <p id={`${id}-err`} className="m-0 text-sm text-[#ff8a96]">
          {error}
        </p>
      )}
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden style={{ transform: dir === "left" ? "rotate(180deg)" : undefined }}>
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
