import "server-only";
import seed from "@/content/seed/rechner.json";
import { rechnerSeedSchema, type RechnerParameter, type RechnerParams } from "./rechner-schema";

/**
 * Calculator parameters from the seed file, validated once at module load (a broken file fails the build).
 * Frappe phase: replace with a cached fetch of the "Rechner Parameter" DocType with the same shape.
 */
const parsed = rechnerSeedSchema.parse(seed);
const byId = new Map(parsed.parameters.map((p) => [p.id, p]));

export const RECHNER_STAND = parsed.stand;

export function getRechnerParameter(id: string): RechnerParameter {
  const p = byId.get(id);
  if (!p) throw new Error(`Unbekannter Rechner-Parameter „${id}“`);
  return p;
}

/** The subset of parameters a calculator needs (unknown ids throw, so a typo fails the build). */
export function getRechnerParams(ids: readonly string[]): RechnerParams {
  return Object.fromEntries(ids.map((id) => [id, getRechnerParameter(id)]));
}
