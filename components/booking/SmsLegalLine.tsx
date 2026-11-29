import type { Locale } from "@/lib/i18n/types";
import { bookingSmsLegalLine, BOOKING_SMS_PRIVACY_URL, BOOKING_SMS_TERMS_URL } from "@/lib/booking/sms-consent";

/** "Consent is not required to book. See our Terms and Privacy Policy." Real links, new tab. */
export function SmsLegalLine({ locale, className = "m-0 text-xs leading-snug text-slate-600" }: { locale: Locale; className?: string }) {
  const l = bookingSmsLegalLine(locale);
  const link = "font-medium underline underline-offset-2";
  return (
    <p className={className}>
      {l.before}
      <a href={BOOKING_SMS_TERMS_URL} target="_blank" rel="noopener noreferrer" className={link}>
        {l.terms}
      </a>
      {l.between}
      <a href={BOOKING_SMS_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className={link}>
        {l.privacy}
      </a>
      {l.after}
    </p>
  );
}
