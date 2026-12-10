import type { z } from "zod";

/** Upstream requests give up after this many milliseconds, so a slow source never holds the page. */
export const LIVE_TIMEOUT_MS = 4000;

/** GET a JSON document with a hard timeout and validate it. Throws on network error, timeout, non-2xx or a shape mismatch. */
export async function fetchJson<S extends z.ZodType>(url: string, schema: S): Promise<z.infer<S>> {
  const res = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(LIVE_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Live source answered ${res.status}`);
  return schema.parse(await res.json());
}

const BERLIN = "Europe/Berlin";
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: BERLIN, year: "numeric", month: "2-digit", day: "2-digit" });
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: BERLIN, hour: "2-digit", hourCycle: "h23" });

/** Calendar day in Europe/Berlin as YYYY-MM-DD. */
export function berlinDay(at: Date | number): string {
  return dayFmt.format(at);
}

/** Clock hour (0–23) in Europe/Berlin. */
export function berlinHour(at: Date | number): number {
  return Number(hourFmt.format(at));
}

/** The calendar day `days` after a YYYY-MM-DD day (pure calendar arithmetic, no time zone involved). */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Epoch milliseconds of 00:00 Europe/Berlin on a YYYY-MM-DD day (Berlin is UTC+1 or UTC+2). */
export function berlinMidnight(day: string): number {
  const utc = Date.parse(`${day}T00:00:00Z`);
  for (const offsetHours of [1, 2]) {
    const candidate = utc - offsetHours * 3_600_000;
    if (berlinDay(candidate) === day && berlinHour(candidate) === 0) return candidate;
  }
  return utc - 3_600_000;
}
