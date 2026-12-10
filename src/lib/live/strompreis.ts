import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { addDays, berlinDay, berlinHour, berlinMidnight, fetchJson } from "./http";
import type { LiveResult, PriceData } from "./types";

/**
 * Today's day-ahead wholesale electricity prices (market area Germany/Luxembourg) from SMARD,
 * the electricity market data platform of the Bundesnetzagentur. Server-side only, no key.
 *
 * Checked on 08.12.2026:
 * - Endpoints (the JSON the SMARD charts themselves load; described by the community project https://smard.api.bund.dev/,
 *   SMARD publishes no API manual of its own):
 *     GET https://www.smard.de/app/chart_data/4169/DE-LU/index_hour.json
 *         → { timestamps: number[] }  start of each weekly file (Monday 00:00 Europe/Berlin, epoch ms)
 *     GET https://www.smard.de/app/chart_data/4169/DE-LU/4169_DE-LU_hour_<timestamp>.json
 *         → { meta_data: { version, created }, series: [epoch ms, price | null][] }  168 hours, null = not published yet
 *   4169 = "Marktpreis: Deutschland/Luxemburg". Unit EUR/MWh: the same values in the official CSV download carry the
 *   column head "Deutschland/Luxemburg [€/MWh]" (compared for 07.12.2026).
 * - Licence: CC BY 4.0, attribution text "Bundesnetzagentur | SMARD.de" (https://www.smard.de/home/datennutzung).
 *   The same page says the licensing of wholesale prices is under review (procedure "HEDWIG"): re-check before launch.
 */
const BASE = "https://www.smard.de/app/chart_data/4169/DE-LU";

const indexSchema = z.object({ timestamps: z.array(z.number()).min(1) });
const weekSchema = z.object({ series: z.array(z.tuple([z.number(), z.number().nullable()])) });

async function load(nowMs: number): Promise<PriceData> {
  const day = berlinDay(nowMs);
  const from = berlinMidnight(day);
  const to = berlinMidnight(addDays(day, 1));

  const { timestamps } = await fetchJson(`${BASE}/index_hour.json`, indexSchema);
  const week = timestamps.filter((t) => t <= from).at(-1);
  if (week === undefined) throw new Error("SMARD index has no file for today");

  const { series } = await fetchJson(`${BASE}/4169_DE-LU_hour_${week}.json`, weekSchema);
  const hours = series
    .filter((p): p is [number, number] => p[0] >= from && p[0] < to && p[1] !== null)
    .map(([t, v]) => ({ t: new Date(t).toISOString(), h: berlinHour(t), v }));
  // a normal day has 24 hours (23 or 25 when the clocks change); fewer than 12 means the day is not published
  if (hours.length < 12) throw new Error("SMARD has no complete prices for today");
  return { day, hours };
}

/**
 * Last good answer, kept in module memory. Enough to bridge a short outage of the source;
 * it is per server process and is lost on restart or on a cold serverless instance.
 */
let lastGood: { data: PriceData; fetchedAt: string } | null = null;

/**
 * Hourly day-ahead prices of today.
 * Cached on the server for 15 minutes ("use cache" + cacheLife, Next.js 16 Cache Components).
 * A failure is cached for one minute only, so the next visitors try the source again soon.
 */
export async function getDayAheadPrices(): Promise<LiveResult<PriceData>> {
  "use cache";
  cacheTag("live", "live:strompreis");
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
