// Shared formatting helpers.

const currency = new Intl.NumberFormat("ar-EG", {
  maximumFractionDigits: 2,
});

/** Format a number as EGP-style money (e.g. "1,500 ج.م"). */
export function money(value: number): string {
  return `${currency.format(value)} ج.م`;
}

const dateFmt = new Intl.DateTimeFormat("ar-EG", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(date: Date): string {
  return dateFmt.format(date);
}

/** Sequential document number like "INV-000123" / "PO-000045". */
export function docNumber(prefix: string, id: number): string {
  return `${prefix}-${String(id).padStart(6, "0")}`;
}
