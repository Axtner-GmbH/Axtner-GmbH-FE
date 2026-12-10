/**
 * Types for the live data shown in "Heizwetter heute". Client-safe (no server imports).
 * Shapes follow the real responses of Bright Sky (DWD) and SMARD, checked on 08.12.2026.
 */

/** One hourly value. `t` is the ISO start of the hour, `h` the clock hour in Europe/Berlin (0–23, 24 = midnight closing the day). */
export type LivePoint = { t: string; h: number; v: number };

/**
 * Result of a live fetcher.
 * - ok: fresh from the source
 * - stale: the source failed, this is the last good value of the same day
 * - unavailable: the source failed and there is no usable earlier value
 */
export type LiveResult<T> =
  | { status: "ok"; data: T; fetchedAt: string }
  | { status: "stale"; data: T; fetchedAt: string }
  | { status: "unavailable" };

export type TemperatureData = {
  /** Berlin calendar day the series starts on, YYYY-MM-DD */
  day: string;
  now: {
    t: string;
    /** °C, 2 m above ground */
    v: number;
    /** "messung" = station observation (/current_weather); "stundenwert" = nearest hourly record, used when the observation is missing */
    kind: "messung" | "stundenwert";
    station: { name: string; km: number | null } | null;
  };
  /** Hours 0–24 of `day`, °C (observations up to now, MOSMIX forecast after) */
  today: LivePoint[];
  /** Hours 0–24 of the following day, °C (forecast) */
  tomorrow: LivePoint[];
};

export type PriceData = {
  /** Berlin calendar day, YYYY-MM-DD */
  day: string;
  /** Day-ahead wholesale price per hour, market area DE/LU, in EUR/MWh as delivered by SMARD */
  hours: LivePoint[];
};
