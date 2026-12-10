import type { LivePoint } from "@/lib/live/types";

/** Pure helpers shared by the server component and the client islands (same output on both sides). */

const one = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** One decimal, German comma, real minus sign: −2,6 */
export function num1(v: number): string {
  // avoid "−0,0"
  const rounded = Math.round(v * 10) / 10;
  return one.format(rounded === 0 ? 0 : rounded).replace("-", "−");
}

/** SMARD delivers EUR/MWh. 1 EUR/MWh = 0,1 ct/kWh. */
export function ctPerKwh(eurPerMwh: number): number {
  return eurPerMwh / 10;
}

/** Fill "{name}" placeholders of a copy template. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

const timeFmt = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });

/** Clock time in Europe/Berlin: 10:45 */
export function berlinTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

/** YYYY-MM-DD → "Dienstag, 8. Dezember" */
export function longDay(day: string): string {
  return dayFmt.format(new Date(`${day}T12:00:00Z`));
}

/** The cheapest run of `length` hours in a row (lowest mean). Indices refer to `hours`; null if the day is shorter. */
export function cheapestRun(hours: LivePoint[], length = 3): { start: number; end: number; mean: number } | null {
  if (hours.length < length) return null;
  let best = { start: 0, end: length - 1, mean: Infinity };
  for (let i = 0; i + length <= hours.length; i++) {
    let sum = 0;
    for (let k = 0; k < length; k++) sum += hours[i + k].v;
    const mean = sum / length;
    if (mean < best.mean) best = { start: i, end: i + length - 1, mean };
  }
  return best;
}

/** Lowest and highest value of a series. */
export function extremes(points: LivePoint[]): { min: LivePoint; max: LivePoint } {
  let min = points[0];
  let max = points[0];
  for (const p of points) {
    if (p.v < min.v) min = p;
    if (p.v > max.v) max = p;
  }
  return { min, max };
}

/**
 * Values on the fixed 0–24 hour axis (25 entries). Missing hours take the nearest known value,
 * so two days always have the same number of points and one line can change into the other.
 */
export function onHourAxis(points: LivePoint[]): number[] {
  return Array.from({ length: 25 }, (_, h) => {
    let nearest = points[0];
    for (const p of points) if (Math.abs(p.h - h) < Math.abs(nearest.h - h)) nearest = p;
    return nearest.v;
  });
}
