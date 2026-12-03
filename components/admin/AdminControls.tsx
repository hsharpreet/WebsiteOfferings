"use client";

import { useCallback, useEffect, useState } from "react";
import { adminControlsCopy } from "@/lib/i18n/admin-controls";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";
import type { LeadsDailyState } from "@/lib/leads/daily-pause";
import type { LeadsTextInfoSwitchState } from "@/lib/leads/text-info-switch";

function fmtControlTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const tag = locale === "fr" ? "fr-CA" : locale === "es" ? "es-CA" : "en-CA";
  return new Intl.DateTimeFormat(tag, {
    timeZone: "America/Edmonton",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Owner-only Controls section at the top of /admin (WEB-119, r100).
 * Both switches are gated strictly by the bf_admin cookie:
 * - Daily new businesses (scraping) via /api/admin/daily (app_settings.leads_daily_paused)
 * - "Text them the info" texts via /api/admin/text-info (app_settings.leads_text_info_on + LEADS_TEXT_INFO_ENABLED=1)
 */
export function AdminControls({
  refreshTick = 0,
  onAuthLost,
}: {
  refreshTick?: number;
  onAuthLost?: () => void;
}) {
  const { locale } = useLocale();
  const copy = adminControlsCopy[locale];

  const [daily, setDaily] = useState<LeadsDailyState | "loading" | "error">("loading");
  const [dailySaving, setDailySaving] = useState(false);
  const [dailyNote, setDailyNote] = useState("");

  const [textInfo, setTextInfo] = useState<LeadsTextInfoSwitchState | "loading" | "error">("loading");
  const [textInfoSaving, setTextInfoSaving] = useState(false);
  const [textInfoNote, setTextInfoNote] = useState("");

  const loadAll = useCallback(async () => {
    const [dailyRes, textRes] = await Promise.all([
      fetch("/api/admin/daily", { cache: "no-store" }).catch(() => null),
      fetch("/api/admin/text-info", { cache: "no-store" }).catch(() => null),
    ]);

    if (
      dailyRes?.status === 401 ||
      dailyRes?.status === 404 ||
      textRes?.status === 401 ||
      textRes?.status === 404
    ) {
      onAuthLost?.();
      return;
    }

    if (dailyRes && dailyRes.ok) {
      setDaily((await dailyRes.json()) as LeadsDailyState);
    } else {
      setDaily("error");
    }

    if (textRes && textRes.ok) {
      setTextInfo((await textRes.json()) as LeadsTextInfoSwitchState);
    } else {
      setTextInfo("error");
    }
  }, [onAuthLost]);

  useEffect(() => {
    let gone = false;
    void (async () => {
      if (gone) return;
      await loadAll();
    })();
    return () => {
      gone = true;
    };
  }, [loadAll, refreshTick]);

  const flipDaily = async () => {
    if (daily === "loading" || daily === "error" || !daily.available || dailySaving) return;
    setDailyNote("");
    setDailySaving(true);
    try {
      const res = await fetch("/api/admin/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paused: !daily.paused }),
      });
      if (res.status === 401 || res.status === 404) {
        onAuthLost?.();
        return;
      }
      if (res.status === 503) {
        setDaily({ ...daily, available: false, paused: false });
        return;
      }
      if (!res.ok) {
        setDailyNote(copy.saveError);
        return;
      }
      setDaily((await res.json()) as LeadsDailyState);
    } catch {
      setDailyNote(copy.saveError);
    } finally {
      setDailySaving(false);
    }
  };

  const flipTextInfo = async () => {
    if (
      textInfo === "loading" ||
      textInfo === "error" ||
      !textInfo.available ||
      !textInfo.envEnabled ||
      textInfoSaving
    ) {
      return;
    }
    setTextInfoNote("");
    setTextInfoSaving(true);
    try {
      const res = await fetch("/api/admin/text-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !textInfo.enabled }),
      });
      if (res.status === 401 || res.status === 404) {
        onAuthLost?.();
        return;
      }
      if (res.status === 409) {
        const json = (await res.json().catch(() => null)) as LeadsTextInfoSwitchState | null;
        if (json && typeof json.envEnabled === "boolean") {
          setTextInfo(json);
        } else {
          setTextInfo({ ...textInfo, envEnabled: false, active: false });
        }
        return;
      }
      if (res.status === 503) {
        setTextInfo({ ...textInfo, available: false, active: false });
        return;
      }
      if (!res.ok) {
        setTextInfoNote(copy.saveError);
        return;
      }
      setTextInfo((await res.json()) as LeadsTextInfoSwitchState);
    } catch {
      setTextInfoNote(copy.saveError);
    } finally {
      setTextInfoSaving(false);
    }
  };

  const dailyKnown = daily !== "loading" && daily !== "error" ? daily : null;
  const dailyUnavailable = daily === "error" || (dailyKnown !== null && !dailyKnown.available);
  const dailyPaused = dailyKnown?.paused === true;
  const dailyCount = dailyKnown?.count ?? 30;
  const dailyBadgeText =
    daily === "loading"
      ? copy.loading
      : dailyUnavailable
        ? copy.unavailable
        : dailyPaused
          ? copy.dailyPaused
          : copy.dailyOn;
  const dailyBadgeTone =
    daily === "loading"
      ? "pending"
      : dailyUnavailable
        ? "canceled"
        : dailyPaused
          ? "warning"
          : "active";

  const textKnown = textInfo !== "loading" && textInfo !== "error" ? textInfo : null;
  const textUnavailable = textInfo === "error" || (textKnown !== null && !textKnown.available);
  const textLockedOff = textKnown !== null && !textKnown.envEnabled;
  const textOn = textKnown !== null && textKnown.active;
  const textBadgeText =
    textInfo === "loading"
      ? copy.loading
      : textLockedOff
        ? copy.textInfoLockedOff
        : textUnavailable
          ? copy.unavailable
          : textOn
            ? copy.textInfoOn
            : copy.textInfoOff;
  const textBadgeTone =
    textInfo === "loading"
      ? "pending"
      : textLockedOff
        ? "warning"
        : textUnavailable
          ? "canceled"
          : textOn
            ? "active"
            : "canceled";

  return (
    <section className="pane admin-controls" aria-label={copy.heading}>
      <div className="admin-controls-head">
        <h2 className="leads-title">{copy.heading}</h2>
        <p className="leads-sub">{copy.subtitle}</p>
      </div>

      <div className="admin-controls-grid">
        <article className="admin-control-card" data-control="daily">
          <div className="admin-control-row">
            <div className="admin-control-title-wrap">
              <p className="admin-control-label">{copy.dailyLabel}</p>
              <span className={`admin-pill is-${dailyBadgeTone}`}>{dailyBadgeText}</span>
            </div>
            {dailyKnown?.available && (
              <button
                type="button"
                role="switch"
                aria-checked={!dailyPaused}
                className={`btn ${dailyPaused ? "btn-primary" : "btn-glass"} leads-pause-btn`}
                disabled={dailySaving}
                onClick={() => void flipDaily()}
              >
                {dailyPaused ? copy.dailyTurnOnAction : copy.dailyPauseAction}
              </button>
            )}
          </div>
          <p className="leads-sub">{copy.dailySchedule(dailyCount)}</p>
          {dailyKnown?.updatedAt && (
            <p className="leads-sub admin-control-log">
              {dailyPaused
                ? copy.dailyPausedLog(
                    fmtControlTime(dailyKnown.updatedAt, locale),
                    dailyKnown.updatedBy || copy.defaultActor,
                  )
                : copy.dailyResumedLog(
                    fmtControlTime(dailyKnown.updatedAt, locale),
                    dailyKnown.updatedBy || copy.defaultActor,
                  )}
            </p>
          )}
          {dailyNote && (
            <p className="onb-problems" role="alert">
              {dailyNote}
            </p>
          )}
        </article>

        <article className="admin-control-card" data-control="text-info">
          <div className="admin-control-row">
            <div className="admin-control-title-wrap">
              <p className="admin-control-label">{copy.textInfoLabel}</p>
              <span className={`admin-pill is-${textBadgeTone}`}>{textBadgeText}</span>
            </div>
            {textKnown !== null && (
              <button
                type="button"
                role="switch"
                aria-checked={textOn}
                className={`btn ${textOn ? "btn-glass" : "btn-primary"} leads-pause-btn`}
                disabled={!textKnown.envEnabled || !textKnown.available || textInfoSaving}
                aria-disabled={!textKnown.envEnabled || !textKnown.available || textInfoSaving}
                onClick={() => void flipTextInfo()}
              >
                {textOn ? copy.textInfoTurnOffAction : copy.textInfoTurnOnAction}
              </button>
            )}
          </div>
          <p className="leads-sub">{textLockedOff ? copy.textInfoLockedHelp : copy.textInfoHelp}</p>
          {textKnown?.updatedAt && (
            <p className="leads-sub admin-control-log">
              {textKnown.enabled
                ? copy.textInfoOnLog(
                    fmtControlTime(textKnown.updatedAt, locale),
                    textKnown.updatedBy || copy.defaultActor,
                  )
                : copy.textInfoOffLog(
                    fmtControlTime(textKnown.updatedAt, locale),
                    textKnown.updatedBy || copy.defaultActor,
                  )}
            </p>
          )}
          {textInfoNote && (
            <p className="onb-problems" role="alert">
              {textInfoNote}
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
