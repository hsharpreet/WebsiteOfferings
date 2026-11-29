"use client";

import Link from "next/link";
import { useState } from "react";
import { CHIP_BASE, CHIP_OFF, CHIP_ON, DAY_OFF } from "@/lib/booking/chip-classes";
import type { ManageViewData } from "@/lib/booking/manage";
import { MANAGE_COPY } from "@/lib/i18n/manage";
import type { Locale } from "@/lib/i18n/types";
import { formatDateShort, formatMinutes, formatMinutesFr } from "@/lib/time/local";

const LOCALES: { id: Locale; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "fr", label: "FR" },
  { id: "es", label: "ES" },
];

function slotTimeLabel(minutes: number, locale: Locale): string {
  return locale === "fr" ? formatMinutesFr(minutes) : formatMinutes(minutes);
}

/**
 * Customer manage page UI for `/m/<token>` (WEB-089 step 5).
 * Mobile-first (380 px), EN/FR/ES, no Bookfront marketing chrome, no cookie banner / GA / pixel.
 */
export function ManageBooking({ initial, initialLang }: { initial: ManageViewData; initialLang?: Locale }) {
  const [locale, setLocale] = useState<Locale>(initialLang ?? initial.locale);
  const [status, setStatus] = useState(initial.status);
  const [when, setWhen] = useState(initial.when);
  const [staffName, setStaffName] = useState(initial.staffName);
  const [days, setDays] = useState(initial.days);
  const [mode, setMode] = useState<"view" | "move" | "cancel">("view");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [pickedStart, setPickedStart] = useState<number | null>(null);
  const [busy, setBusy] = useState<"" | "move" | "cancel">("");
  const [moved, setMoved] = useState(false);
  const [error, setError] = useState("");

  const t = MANAGE_COPY[locale];
  const cancelled = status === "cancelled";
  const open = !cancelled && !initial.isPast;
  const telHref = initial.shopPhone ? `tel:${initial.shopPhone.replace(/[^\d+]/g, "")}` : undefined;
  const bookHref = `/book/${encodeURIComponent(initial.slug)}?lang=${locale}`;

  const activeDay = days.find((d) => d.date === pickedDate) ?? days.find((d) => d.slots.length > 0);
  const groups = activeDay
    ? [
        { label: t.morning, from: 0, to: 720 },
        { label: t.afternoon, from: 720, to: 1020 },
        { label: t.evening, from: 1020, to: 1440 },
      ]
        .map((g) => ({ ...g, slots: activeDay.slots.filter((s) => s.start >= g.from && s.start < g.to) }))
        .filter((g) => g.slots.length > 0)
    : [];

  async function refreshDays() {
    try {
      const res = await fetch(`/api/m/${encodeURIComponent(initial.token)}`, { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as Partial<ManageViewData>;
      if (Array.isArray(json.days)) setDays(json.days);
      if (json.status) setStatus(json.status);
      if (json.when) setWhen(json.when);
      if (typeof json.staffName === "string") setStaffName(json.staffName);
    } catch {
      // Keep current slots if refresh fails
    }
  }

  async function handleMove() {
    if (!activeDay || pickedStart === null || busy) return;
    setBusy("move");
    setError("");
    try {
      const res = await fetch(`/api/m/${encodeURIComponent(initial.token)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "move", date: activeDay.date, startMinutes: pickedStart }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: ManageViewData["status"];
        when?: Record<Locale, string>;
        staffName?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        if (res.status === 409 || json.error === "slot_taken") {
          setError(t.slotTaken);
          setPickedStart(null);
          await refreshDays();
        } else if (json.error === "closed") {
          setError(t.closedError);
        } else {
          setError(t.genericError);
        }
        return;
      }
      if (json.when) setWhen(json.when);
      if (typeof json.staffName === "string") setStaffName(json.staffName);
      if (json.status) setStatus(json.status);
      setMoved(true);
      setMode("view");
      setPickedStart(null);
      await refreshDays();
    } catch {
      setError(t.genericError);
    } finally {
      setBusy("");
    }
  }

  async function handleCancel() {
    if (busy) return;
    setBusy("cancel");
    setError("");
    try {
      const res = await fetch(`/api/m/${encodeURIComponent(initial.token)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error === "closed" ? t.closedError : t.genericError);
        return;
      }
      setStatus("cancelled");
      setMoved(false);
      setMode("view");
    } catch {
      setError(t.genericError);
    } finally {
      setBusy("");
    }
  }

  return (
    <main
      style={{ ["--bf-accent" as string]: initial.accent }}
      className="mx-auto min-h-screen w-full max-w-[520px] bg-white p-4 text-slate-900"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <p className="m-0 text-sm font-semibold text-slate-600">{initial.shopName}</p>
        <div className="flex gap-1" role="group" aria-label={t.languageLabel}>
          {LOCALES.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={locale === l.id}
              onClick={() => setLocale(l.id)}
              className={`min-h-11 min-w-11 rounded-lg border px-2 text-xs font-semibold ${
                locale === l.id ? "border-[var(--bf-accent)] bg-[var(--bf-accent)] text-white" : "border-slate-300 bg-white text-slate-700"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </header>

      <section className="mb-5 rounded-2xl border border-slate-200 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 text-xl font-semibold">
            {cancelled ? t.cancelledHeading : initial.isPast ? t.pastHeading : t.heading}
          </h1>
          {!cancelled && !initial.isPast && status === "confirmed" && (
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-900">
              {t.confirmedBadge}
            </span>
          )}
        </div>

        <p className={`m-0 text-base font-semibold ${cancelled ? "text-slate-500 line-through" : "text-slate-900"}`}>
          {initial.serviceName} ({initial.durationMin} {t.min})
          {staffName ? ` ${t.withStaff} ${staffName}` : ""}
        </p>
        <p className={`m-0 mt-1 text-base ${cancelled ? "text-slate-500 line-through" : "text-slate-800"}`}>
          {when[locale]}
        </p>

        {moved && open && (
          <p role="status" className="m-0 mt-3 rounded-xl border border-green-300 bg-green-50 p-3 text-sm font-medium text-green-950">
            {t.movedBanner}
          </p>
        )}

        {cancelled && (
          <div className="mt-4 grid gap-3">
            <p className="m-0 text-sm text-slate-600">{t.cancelledBody}</p>
            <Link
              href={bookHref}
              className="flex min-h-12 items-center justify-center rounded-xl bg-[var(--bf-accent)] px-4 text-center font-semibold text-white no-underline"
            >
              {t.bookNew}
            </Link>
          </div>
        )}

        {initial.isPast && !cancelled && (
          <div className="mt-4 grid gap-3">
            <p className="m-0 text-sm text-slate-600">{t.pastBody}</p>
            <Link
              href={bookHref}
              className="flex min-h-12 items-center justify-center rounded-xl bg-[var(--bf-accent)] px-4 text-center font-semibold text-white no-underline"
            >
              {t.bookNew}
            </Link>
          </div>
        )}

        {open && mode === "view" && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setError("");
                setMode("move");
              }}
              className="min-h-12 rounded-xl bg-[var(--bf-accent)] px-4 font-semibold text-white"
            >
              {t.moveButton}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setMode("cancel");
              }}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-semibold text-slate-900"
            >
              {t.cancelButton}
            </button>
          </div>
        )}

        {open && mode === "cancel" && (
          <div className="mt-4 grid gap-3 border-t border-slate-200 pt-4">
            <h2 className="m-0 text-base font-semibold">{t.cancelAsk}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy !== ""}
                onClick={handleCancel}
                className="min-h-12 rounded-xl bg-red-700 px-4 font-semibold text-white disabled:opacity-60"
              >
                {busy === "cancel" ? t.cancelling : t.cancelConfirm}
              </button>
              <button
                type="button"
                disabled={busy !== ""}
                onClick={() => {
                  setError("");
                  setMode("view");
                }}
                className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-semibold text-slate-900"
              >
                {t.keepBooking}
              </button>
            </div>
          </div>
        )}

        {open && mode === "move" && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <h2 className="m-0 mb-3 text-base font-semibold">{t.pickNewTime}</h2>
            {!activeDay ? (
              <p className="m-0 mb-3 text-sm text-slate-600">{t.noTimes}</p>
            ) : (
              <>
                <div className="-mx-2 mb-3 flex gap-2 overflow-x-auto px-2 pb-2" role="group" aria-label={t.day}>
                  {days.map((d) => {
                    const [wd, rest] = formatDateShort(d.date).split(", ");
                    const selected = d.date === activeDay.date;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        disabled={d.slots.length === 0}
                        aria-pressed={selected}
                        onClick={() => {
                          setPickedDate(d.date);
                          setPickedStart(null);
                          setError("");
                        }}
                        className={`flex h-[4.25rem] w-[4rem] shrink-0 flex-col items-center justify-center rounded-xl border text-sm disabled:opacity-35 ${
                          selected ? CHIP_ON : DAY_OFF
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
                          aria-pressed={s.start === pickedStart}
                          onClick={() => {
                            setPickedStart(s.start);
                            setError("");
                          }}
                          className={`${CHIP_BASE} ${s.start === pickedStart ? CHIP_ON : CHIP_OFF}`}
                        >
                          {slotTimeLabel(s.start, locale)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  disabled={pickedStart === null || busy !== ""}
                  onClick={handleMove}
                  className="mt-2 min-h-12 w-full rounded-xl bg-[var(--bf-accent)] px-4 font-semibold text-white disabled:opacity-50"
                >
                  {busy === "move"
                    ? t.moving
                    : pickedStart !== null
                      ? `${t.confirmMove} ${activeDay.isToday ? t.today : formatDateShort(activeDay.date)} ${slotTimeLabel(pickedStart, locale)}`
                      : t.pickNewTime}
                </button>
              </>
            )}

            <button
              type="button"
              disabled={busy !== ""}
              onClick={() => {
                setError("");
                setMode("view");
              }}
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700"
            >
              {t.back}
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="m-0 mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            {error}
          </p>
        )}
      </section>

      <footer className="border-t border-slate-200 pt-3 text-sm text-slate-600">
        {telHref && (
          <p className="m-0">
            {t.callUs}{" "}
            <a href={telHref} className="font-semibold underline">
              {initial.shopPhone}
            </a>
          </p>
        )}
        <p className="m-0 mt-1 text-xs">{t.poweredBy}</p>
      </footer>
    </main>
  );
}
