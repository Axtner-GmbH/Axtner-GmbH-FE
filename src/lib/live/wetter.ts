import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { addDays, berlinDay, fetchJson } from "./http";
import type { LivePoint, LiveResult, TemperatureData } from "./types";

/**
 * Outdoor temperature for Bad Wörishofen from the open data of the Deutscher Wetterdienst (DWD),
 * read through the Bright Sky JSON API (no key, server-side only).
 *
 * Checked on 08.12.2026:
 * - API description: https://brightsky.dev/docs/ (OpenAPI 2.2.12, https://api.brightsky.dev/openapi.json)
 *   GET /weather          hourly records (observations, then MOSMIX forecast) between `date` and `last_date`
 *   GET /current_weather  latest station observation near lat/lon
 *   `tz=Europe/Berlin` makes the API return (and read) timestamps in local time.
 * - Terms: Bright Sky is free for all purposes; the DWD terms apply to the data (https://brightsky.dev/ "Terms").
 *   DWD: CC BY 4.0 with a source note placed directly at the data, text form "Quelle: Deutscher Wetterdienst"
 *   (https://www.dwd.de/DE/service/rechtliche_hinweise/rechtliche_hinweise.html and …/vorlagen_quellenangabe.html).
 */
const PLACE = { lat: 48.0066, lon: 10.5986 } as const;
const API = "https://api.brightsky.dev";

const isoTimestamp = z.string().refine((s) => !Number.isNaN(Date.parse(s)), "not a timestamp");

/** /weather: only the fields used here; temperature is nullable in the API. */
const weatherSchema = z.object({
  weather: z.array(z.object({ timestamp: isoTimestamp, temperature: z.number().nullable() })).min(2),
});

/** /current_weather: one record plus the stations it was assembled from. */
const currentSchema = z.object({
  weather: z.object({
    timestamp: isoTimestamp,
    temperature: z.number().nullable(),
    source_id: z.number(),
    fallback_source_ids: z.record(z.string(), z.number()).nullish(),
  }),
  sources: z.array(
    z.object({ id: z.number(), station_name: z.string().nullish(), distance: z.number().nullish() }),
  ),
});

function query(params: Record<string, string | number>) {
  return new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
}

/** Records of one local day plus the midnight that closes it (as hour 24), so both days span the same 0–24 axis. */
function dayPoints(records: { timestamp: string; temperature: number | null }[], day: string): LivePoint[] {
  const next = addDays(day, 1);
  const out: LivePoint[] = [];
  const seen = new Set<number>();
  for (const r of records) {
    if (r.temperature === null) continue;
    // with tz=Europe/Berlin the timestamp text is local time: 2026-12-08T14:00:00+01:00
    const date = r.timestamp.slice(0, 10);
    const hour = Number(r.timestamp.slice(11, 13));
    const h = date === day ? hour : date === next && hour === 0 ? 24 : -1;
    if (h < 0 || seen.has(h)) continue; // seen: the doubled hour when clocks go back
    seen.add(h);
    out.push({ t: r.timestamp, h, v: r.temperature });
  }
  return out.sort((a, b) => a.h - b.h);
}

async function load(nowMs: number): Promise<TemperatureData> {
  const day = berlinDay(nowMs);
  const [hourly, current] = await Promise.allSettled([
    fetchJson(`${API}/weather?${query({ ...PLACE, date: day, last_date: addDays(day, 2), tz: "Europe/Berlin" })}`, weatherSchema),
    fetchJson(`${API}/current_weather?${query({ ...PLACE, tz: "Europe/Berlin" })}`, currentSchema),
  ]);
  if (hourly.status === "rejected") throw hourly.reason;

  const today = dayPoints(hourly.value.weather, day);
  const tomorrow = dayPoints(hourly.value.weather, addDays(day, 1));
  if (today.length < 2 || tomorrow.length < 2) throw new Error("Bright Sky returned too few hourly values");

  // "Now": the station observation; if that request failed or has no temperature, the hourly value closest to now.
  let now: TemperatureData["now"];
  const obs = current.status === "fulfilled" ? current.value : null;
  if (obs && obs.weather.temperature !== null) {
    const stationId = obs.weather.fallback_source_ids?.temperature ?? obs.weather.source_id;
    const station = obs.sources.find((s) => s.id === stationId);
    now = {
      t: obs.weather.timestamp,
      v: obs.weather.temperature,
      kind: "messung",
      station: station?.station_name
        ? { name: station.station_name, km: typeof station.distance === "number" ? Math.round(station.distance / 1000) : null }
        : null,
    };
  } else {
    const nearest = today.reduce((a, b) => (Math.abs(Date.parse(b.t) - nowMs) < Math.abs(Date.parse(a.t) - nowMs) ? b : a));
    now = { t: nearest.t, v: nearest.v, kind: "stundenwert", station: null };
  }
  return { day, now, today, tomorrow };
}

/**
 * Last good answer, kept in module memory. That is enough for the purpose (bridge a short outage of the source);
 * it is per server process and is lost on restart or on a cold serverless instance.
 */
let lastGood: { data: TemperatureData; fetchedAt: string } | null = null;

/**
 * Temperature now and hourly values for today and tomorrow.
 * Cached on the server for 15 minutes ("use cache" + cacheLife, Next.js 16 Cache Components).
 * A failure is cached for one minute only, so the next visitors try the source again soon.
 */
export async function getTemperature(): Promise<LiveResult<TemperatureData>> {
  "use cache";
  cacheTag("live", "live:wetter");
  const nowMs = Date.now();
  try {
    const data = await load(nowMs);
    const fetchedAt = new Date(nowMs).toISOString();
    lastGood = { data, fetchedAt };
    cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
    return { status: "ok", data, fetchedAt };
  } catch {
    cacheLife("minutes");
    // an old value is only shown while it still describes today
    if (lastGood && lastGood.data.day === berlinDay(nowMs)) return { status: "stale", ...lastGood };
    return { status: "unavailable" };
  }
}
