/**
 * German number parsing and formatting for the calculators (pure, no React).
 */

/**
 * Parses a German number input: "1.234,5" → 1234.5, "2,5" → 2.5, "3.5" → 3.5, "" → null.
 * A dot followed by exactly three digits (e.g. "1.234") is read as a thousands separator.
 */
export function parseDe(input: string): number | null {
  const s = input.trim().replace(/\s| /g, "").replace(/€|%/g, "");
  if (s === "") return null;
  let normalised: string;
  if (s.includes(",")) normalised = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) normalised = s.replace(/\./g, "");
  else normalised = s;
  if (!/^-?\d+(\.\d+)?$/.test(normalised)) return Number.NaN;
  return Number(normalised);
}

/** Field state → number, or null when empty; NaN marks an invalid entry. */
export function isValidPositive(n: number | null): n is number {
  return n !== null && Number.isFinite(n) && n > 0;
}

export function fmtNumber(n: number, maxDigits = 0, minDigits = 0) {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: maxDigits, minimumFractionDigits: minDigits }).format(n);
}

export function fmtEuro(n: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
}

/** Rounds up without floating-point noise (6.6 / 0.18 = 36.666… → 37; 36.000000001 → 36). */
export function ceilSafe(x: number) {
  return Math.ceil(Math.round(x * 1e6) / 1e6);
}

/** Result of a calculation: either a value or the list of inputs that are still missing. */
export type Calc<T> = ({ ok: true } & T) | { ok: false; fehlend: string[] };
