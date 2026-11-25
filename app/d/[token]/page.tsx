import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ManageView, type ManageData } from "@/components/demo-shop/ManageView";
import { PortalShell } from "@/components/portal/PortalShell";
import { appointmentTypeOf, firstNameOf, reminderPlan, whenText, type BookingLocale, type ReminderKind } from "@/lib/demo-shop/reminders";
import { findBooking } from "@/lib/demo-shop/service";

/**
 * The page behind the link in a demo-shop text: confirm, move or cancel the call.
 * Opening the link changes nothing (link previews and scanners fetch it); only a button does.
 */
export const metadata: Metadata = {
  title: "Your call | Bookfront",
  robots: { index: false, follow: false },
};

const KIND_LABEL: Record<ReminderKind, string> = { "7d": "7 days before", "3d": "3 days before", "1d": "1 day before" };

function Missing() {
  return (
    <PortalShell demoShop>
      <section className="portal-section portal-spread">
        <div className="pane ds-card">
          <h1 className="ds-service">We can&apos;t find that booking</h1>
          <p className="ds-note">The link may be incomplete. Open it again from your text, or book a new time.</p>
          <Link href="/demo-shop" className="btn btn-primary ds-submit">Book a call</Link>
        </div>
      </section>
    </PortalShell>
  );
}

async function Manage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string | string[] }> }) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const booking = await findBooking(token).catch(() => null);
  if (!booking) return <Missing />;

  const startsAt = new Date(booking.starts_at);
  const appointmentType = appointmentTypeOf(booking.appointment_type);
  const locale: BookingLocale = appointmentType === "appt_30" && (booking.locale === "fr" || booking.locale === "es") ? booking.locale : "en";
  const data: ManageData = {
    token: booking.token,
    firstName: firstNameOf(booking.name),
    status: booking.status,
    when: whenText(startsAt, undefined, locale),
    over: startsAt <= new Date(),
    smsConsent: booking.sms_consent,
    previewsLeft: Math.max(0, 3 - booking.previews_sent),
    plan: reminderPlan(startsAt, new Date(booking.created_at)).map((r) => ({
      kind: r.kind,
      label: locale === "fr" ? ({ "7d": "7 jours avant", "3d": "3 jours avant", "1d": "1 jour avant" } as const)[r.kind]
        : locale === "es" ? ({ "7d": "7 días antes", "3d": "3 días antes", "1d": "1 día antes" } as const)[r.kind]
        : KIND_LABEL[r.kind],
      sendsOn: locale === "fr" ? `part ${whenText(r.at, undefined, locale)}`
        : locale === "es" ? `sale ${whenText(r.at, undefined, locale)}`
        : `goes out ${whenText(r.at)}`,
      sent: booking.reminders_sent.includes(r.kind),
    })),
    isNew: query.new === "1",
    appointmentType,
    locale,
  };
  return <ManageView data={data} />;
}

export default function ManagePage(props: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string | string[] }> }) {
  return (
    <Suspense fallback={null}>
      <Manage {...props} />
    </Suspense>
  );
}
