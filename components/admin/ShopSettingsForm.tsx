"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { StorageBanner } from "@/components/admin/StorageBanner";
import {
  errorAt,
  fromTime,
  saveOutcome,
  toForm,
  toPayload,
  toTime,
  type FormService,
  type FormStaff,
  type SaveOutcome,
  type SettingsForm,
} from "@/lib/admin/booking-form";
import { ALLOWED_STEPS } from "@/lib/booking/availability";
import type { FieldErrors } from "@/lib/booking/settings";
import { adminBookingCopy, type AdminBookingCopy } from "@/lib/i18n/admin-booking";
import { useLocale } from "@/lib/i18n/context";
import type { OpeningWindow, Weekday } from "@/lib/site/types";

/** Monday first; the values are the stored weekday numbers (0 = Sunday). */
const WEEK: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

const newId = (kind: string) => `${kind}-${Math.random().toString(36).slice(2, 8)}`;

function Err({ text }: { text: string }) {
  return text ? (
    <span className="shopset-err" role="alert">
      {text}
    </span>
  ) : null;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="shopset-field">
      <label>
        <span>{label}</span>
        {children}
      </label>
      <Err text={error ?? ""} />
    </div>
  );
}

function Section({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return (
    <section className="pane admin-panel shopset-section">
      <h2 className="leads-title">{title}</h2>
      <Err text={error ?? ""} />
      {children}
    </section>
  );
}

/** A week of hours. Rows keep their index in the flat list, so server errors land on the right one. */
function WeekHours({
  hours,
  path,
  errors,
  t,
  onChange,
}: {
  hours: OpeningWindow[];
  path: string;
  errors: FieldErrors;
  t: AdminBookingCopy;
  onChange: (next: OpeningWindow[], removed: boolean) => void;
}) {
  const set = (i: number, patch: Partial<OpeningWindow>) =>
    onChange(
      hours.map((w, j) => (j === i ? { ...w, ...patch } : w)),
      false,
    );
  return (
    <div className="shopset-week">
      {WEEK.map((day) => {
        const rows = hours.map((w, i) => ({ w, i })).filter(({ w }) => w.weekday === day);
        return (
          <fieldset key={day} className="shopset-day">
            <legend>{t.days[day]}</legend>
            {rows.length === 0 && <span className="leads-sub">{t.closedDay}</span>}
            {rows.map(({ w, i }) => (
              <div key={i}>
                <div className="shopset-window">
                  <input
                    type="time"
                    aria-label={`${t.days[day]} ${t.opens}`}
                    value={toTime(w.open)}
                    onChange={(e) => set(i, { open: fromTime(e.target.value) })}
                  />
                  <input
                    type="time"
                    aria-label={`${t.days[day]} ${t.closes}`}
                    value={toTime(w.close)}
                    onChange={(e) => set(i, { close: fromTime(e.target.value, true) })}
                  />
                  <button
                    type="button"
                    className="btn btn-glass"
                    aria-label={`${t.remove} ${t.days[day]}`}
                    onClick={() =>
                      onChange(
                        hours.filter((_, j) => j !== i),
                        true,
                      )
                    }
                  >
                    ✕
                  </button>
                </div>
                <Err text={errorAt(errors, `${path}.${i}`)} />
              </div>
            ))}
            <button
              type="button"
              className="btn btn-glass"
              onClick={() => onChange([...hours, { weekday: day, open: 540, close: 1020 }], false)}
            >
              + {t.addHours}
            </button>
          </fieldset>
        );
      })}
    </div>
  );
}

export function ShopSettingsForm({ shop, shopName }: { shop: string; shopName: string }) {
  const t = adminBookingCopy[useLocale().locale];
  const api = `/api/admin/booking/${encodeURIComponent(shop)}/settings`;
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [fromSite, setFromSite] = useState(false);
  const [loadError, setLoadError] = useState<"" | "failed" | "signedOut">("");
  const [outcome, setOutcome] = useState<SaveOutcome | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(api, { cache: "no-store" });
      if (!res.ok) return setLoadError(res.status === 401 ? "signedOut" : "failed");
      const body = await res.json();
      setForm(toForm(body.settings));
      setFromSite(body.source === "default");
      setLoadError("");
    } catch {
      setLoadError("failed");
    }
  }, [api]);

  useEffect(() => {
    // State is only set after the fetch answers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  /** Removing a row shifts the indexes, so old field errors are dropped. */
  const update = (patch: Partial<SettingsForm>, removed = false) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    setOutcome((o) => (o?.kind === "storage" ? o : null));
    if (removed) setErrors({});
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    setOutcome(null);
    let next: SaveOutcome = { kind: "failed" };
    try {
      const res = await fetch(api, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(form)),
      });
      const body = await res.json().catch(() => null);
      next = saveOutcome(res.status, body);
      if (next.kind === "saved") {
        setForm(toForm(body.settings));
        setFromSite(false);
      }
    } catch {
      // keep "failed"
    }
    setErrors(next.kind === "fields" ? next.errors : {});
    setOutcome(next);
    setSaving(false);
  };

  const head = (
    <header className="leads-top">
      <Link className="btn btn-glass shopset-link" href="/admin">
        {t.back}
      </Link>
      <h1 className="leads-title">
        {t.title}: {shopName}
      </h1>
      <a className="btn btn-glass shopset-link" href={`/book/${shop}`} target="_blank" rel="noopener noreferrer">
        {t.preview} ↗
      </a>
    </header>
  );

  if (!form) {
    return (
      <div className="shopset">
        {head}
        {loadError === "" && <p className="ds-note">{t.loading}</p>}
        {loadError !== "" && (
          <>
            <p className="onb-problems" role="alert">
              {loadError === "signedOut" ? t.signedOut : t.loadFailed}
            </p>
            <button type="button" className="btn btn-glass" onClick={() => void load()}>
              {t.retry}
            </button>
          </>
        )}
      </div>
    );
  }

  const staffAt = (i: number, patch: Partial<FormStaff>, removed = false) =>
    update({ staff: form.staff.map((m, j) => (j === i ? { ...m, ...patch } : m)) }, removed);
  const serviceAt = (i: number, patch: Partial<FormService>) =>
    update({ services: form.services.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  const storage = outcome?.kind === "storage";
  const status =
    outcome?.kind === "saved"
      ? t.saved
      : outcome?.kind === "fields"
        ? // "" is the only error with no box of its own.
          `${t.fix} ${errors[""] ?? ""}`
        : outcome?.kind === "failed"
          ? t.failed
          : outcome?.kind === "signedOut"
            ? t.signedOut
            : "";

  return (
    <form
      className="shopset"
      noValidate
      // Nothing can be edited mid-save: the answer replaces the form.
      inert={saving}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      {head}
      {fromSite && <p className="ds-note">{t.fromSite}</p>}
      <StorageBanner show={storage} message={t.storage} />

      <Section title={t.staff} error={errorAt(errors, "staff", true)}>
        {form.staff.map((m, i) => (
          <div key={m.id} className="shopset-row">
            <Field label={t.name} error={[errorAt(errors, `staff.${i}.name`), errorAt(errors, `staff.${i}.id`)].join(" ").trim()}>
              <input value={m.name} maxLength={80} onChange={(e) => staffAt(i, { name: e.target.value })} />
            </Field>
            <label className="shopset-check">
              <input type="checkbox" checked={m.active} onChange={(e) => staffAt(i, { active: e.target.checked })} />
              {t.active}
            </label>
            <Err text={errorAt(errors, `staff.${i}.active`)} />
            <label className="shopset-check">
              <input
                type="checkbox"
                checked={m.hours !== null}
                onChange={(e) => {
                  if (!e.target.checked && !window.confirm(t.confirmRemove)) return;
                  staffAt(i, { hours: e.target.checked ? form.hours : null }, !e.target.checked);
                }}
              />
              {t.ownHours}
            </label>
            <Err text={errorAt(errors, `staff.${i}.hours`, true)} />
            {m.hours && (
              <WeekHours
                hours={m.hours}
                path={`staff.${i}.hours`}
                errors={errors}
                t={t}
                onChange={(hours, removed) => staffAt(i, { hours }, removed)}
              />
            )}
            <button
              type="button"
              className="btn btn-glass"
              onClick={() => {
                if (!window.confirm(t.confirmRemove)) return;
                update(
                  {
                    staff: form.staff.filter((_, j) => j !== i),
                    services: form.services.map((s) => ({ ...s, staffIds: s.staffIds.filter((id) => id !== m.id) })),
                  },
                  true,
                );
              }}
            >
              {t.remove}
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-glass"
          onClick={() => update({ staff: [...form.staff, { id: newId("staff"), name: "", active: true, hours: null }] })}
        >
          + {t.addStaff}
        </button>
      </Section>

      <Section title={t.hours} error={errorAt(errors, "hours", true)}>
        <WeekHours
          hours={form.hours}
          path="hours"
          errors={errors}
          t={t}
          onChange={(hours, removed) => update({ hours }, removed)}
        />
      </Section>

      <Section title={t.closed} error={errorAt(errors, "closedDates", true)}>
        {form.closedDates.map((date, i) => (
          <div key={i}>
            <div className="shopset-window">
              <input
                type="date"
                aria-label={t.date}
                value={date}
                onChange={(e) => update({ closedDates: form.closedDates.map((d, j) => (j === i ? e.target.value : d)) })}
              />
              <button
                type="button"
                className="btn btn-glass"
                aria-label={`${t.remove} ${date}`}
                onClick={() => update({ closedDates: form.closedDates.filter((_, j) => j !== i) }, true)}
              >
                ✕
              </button>
            </div>
            <Err text={errorAt(errors, `closedDates.${i}`)} />
          </div>
        ))}
        <button type="button" className="btn btn-glass" onClick={() => update({ closedDates: [...form.closedDates, ""] })}>
          + {t.addDate}
        </button>
      </Section>

      <Section title={t.services} error={errorAt(errors, "services", true)}>
        {form.services.map((s, i) => {
          const at = `services.${i}`;
          return (
            <div key={s.id} className="shopset-row">
              <div className="shopset-grid">
                <Field label={t.nameEn} error={[errorAt(errors, `${at}.name.en`), errorAt(errors, `${at}.id`)].join(" ").trim()}>
                  <input value={s.nameEn} maxLength={80} onChange={(e) => serviceAt(i, { nameEn: e.target.value })} />
                </Field>
                <Field label={t.nameFr} error={errorAt(errors, `${at}.name.fr`)}>
                  <input value={s.nameFr} maxLength={80} onChange={(e) => serviceAt(i, { nameFr: e.target.value })} />
                </Field>
                <Field label={t.duration} error={errorAt(errors, `${at}.durationMin`)}>
                  <input inputMode="numeric" value={s.duration} onChange={(e) => serviceAt(i, { duration: e.target.value })} />
                </Field>
                <Field label={t.buffer} error={errorAt(errors, `${at}.bufferMin`)}>
                  <input inputMode="numeric" value={s.buffer} onChange={(e) => serviceAt(i, { buffer: e.target.value })} />
                </Field>
                <Field label={t.price} error={errorAt(errors, `${at}.priceCents`)}>
                  <input inputMode="decimal" value={s.price} onChange={(e) => serviceAt(i, { price: e.target.value })} />
                </Field>
              </div>
              <fieldset className="shopset-day">
                <legend>{t.who}</legend>
                {form.staff.map((m) => (
                  <label key={m.id} className="shopset-check">
                    <input
                      type="checkbox"
                      checked={s.staffIds.includes(m.id)}
                      onChange={(e) =>
                        serviceAt(i, {
                          staffIds: e.target.checked ? [...s.staffIds, m.id] : s.staffIds.filter((id) => id !== m.id),
                        })
                      }
                    />
                    {m.name || "—"}
                  </label>
                ))}
                <Err text={errorAt(errors, `${at}.staffIds`)} />
              </fieldset>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => {
                  if (window.confirm(t.confirmRemove)) update({ services: form.services.filter((_, j) => j !== i) }, true);
                }}
              >
                {t.remove}
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="btn btn-glass"
          onClick={() =>
            update({
              services: [
                ...form.services,
                { id: newId("service"), nameEn: "", nameFr: "", duration: "30", buffer: "0", price: "", staffIds: [] },
              ],
            })
          }
        >
          + {t.addService}
        </button>
      </Section>

      <Section title={t.grid}>
        <Field label={t.grid} error={errorAt(errors, "slotStepMin")}>
          <select value={form.slotStepMin} onChange={(e) => update({ slotStepMin: Number(e.target.value) })}>
            {ALLOWED_STEPS.map((step) => (
              <option key={step} value={step}>
                {t.every(step)}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title={t.accent}>
        <Field label={t.pick}>
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(form.accent) ? form.accent : "#000000"}
            onChange={(e) => update({ accent: e.target.value })}
          />
        </Field>
        <Field label={t.accentHex} error={errorAt(errors, "accent")}>
          <input value={form.accent} placeholder="#b3202a" onChange={(e) => update({ accent: e.target.value })} />
        </Field>
      </Section>

      <Section title={t.phone}>
        <Field label={t.phone} error={errorAt(errors, "phone")}>
          <input type="tel" value={form.phone} onChange={(e) => update({ phone: e.target.value })} />
        </Field>
      </Section>

      {/* Repeated here: the Save button is at the bottom of a long page. */}
      <StorageBanner show={storage} message={t.storage} />
      <p className="leads-sub" role="status">
        {status}
      </p>
      <button type="submit" className="btn btn-glass shopset-save" disabled={saving}>
        {saving ? t.saving : t.save}
      </button>
    </form>
  );
}
