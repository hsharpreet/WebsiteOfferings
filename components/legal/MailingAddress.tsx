import { MAILING_ADDRESS } from "@/lib/pricing";

/**
 * Renders the registered corporate mailing address when configured (CASL).
 * Returns null (no empty element, no blank line) when MAILING_ADDRESS is empty.
 */
export function MailingAddress({
  address = MAILING_ADDRESS,
  prefix = "",
  className,
}: {
  address?: string;
  prefix?: string;
  className?: string;
}) {
  const trimmed = address.trim();
  if (!trimmed) return null;
  return <p className={className}>{prefix ? `${prefix}${trimmed}` : trimmed}</p>;
}
