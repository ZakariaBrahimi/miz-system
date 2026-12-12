/**
 * Money helpers for Mizaniya Pay.
 *
 * One place that decides how DZD amounts look, so screens never show "7,56,00 DZD" again.
 * Display format: "7,560.00 DZD" (comma thousands, dot decimals, 2 decimals).
 */

const formatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 7560 -> "7,560.00 DZD". Pass `{ currency: false }` to drop the suffix. */
export function formatDZD(
  amount: number,
  { currency = true }: { currency?: boolean } = {}
): string {
  const value = formatter.format(Number.isFinite(amount) ? amount : 0)
  return currency ? `${value} DZD` : value
}

/**
 * Cleans what the user typed into an amount field.
 * Keeps digits and one decimal point (max 2 decimals) and adds thousands separators.
 * "7560.5" -> "7,560.5", "abc12" -> "12", "1.234" -> "1.23".
 */
export function formatAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, "")
  const [intPart = "", ...rest] = cleaned.split(".")
  const decimals = rest.join("").slice(0, 2)
  const int = intPart.replace(/^0+(?=\d)/, "")
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return cleaned.includes(".") ? `${grouped || "0"}.${decimals}` : grouped
}

/** "7,560.50" -> 7560.5. Returns null for an empty field. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/,/g, "")
  if (cleaned === "" || cleaned === ".") return null
  const value = Number(cleaned)
  return Number.isFinite(value) ? value : null
}
