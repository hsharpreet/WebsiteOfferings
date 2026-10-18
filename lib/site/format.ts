const cad = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** 3500 -> "$35"; null -> "Ask" (owner chose not to list a price) */
export function formatPrice(cents: number | null): string {
  if (cents == null) return "Ask";
  return cents % 100 === 0 ? cad.format(cents / 100) : `$${(cents / 100).toFixed(2)}`;
}
