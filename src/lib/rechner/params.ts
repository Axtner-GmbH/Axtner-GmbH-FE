import type { RechnerParameter, RechnerParams } from "@/lib/data/rechner-schema";

/** Value of a calculator parameter, or null if it has no (verified or unverified) value yet. */
export function pv(params: RechnerParams, id: string): number | null {
  return params[id]?.value ?? null;
}

/** Parameter value as German text for prefilled inputs ("" when null, so nothing is computed silently). */
export function pvText(params: RechnerParams, id: string): string {
  const v = pv(params, id);
  return v === null ? "" : String(v).replace(".", ",");
}

export function paramOrNull(params: RechnerParams, id: string): RechnerParameter | null {
  return params[id] ?? null;
}
