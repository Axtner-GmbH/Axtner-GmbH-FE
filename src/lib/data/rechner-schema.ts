import { z } from "zod";

/**
 * Calculator parameters (src/content/seed/rechner.json), shaped like a planned Frappe DocType "Rechner Parameter".
 * Rule: never invent prices, funding amounts or norm values. A parameter without an official source has value null;
 * the calculators then ask the user for the input instead of computing with a silent default.
 */
export const rechnerParameterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(1),
  /** null = no verified value yet: the UI asks the user for it and shows a [PRÜFEN] marker for editors. */
  value: z.number().nullable(),
  unit: z.string(),
  /** Month/year of the last check, e.g. "12/2026". */
  stand: z.string().regex(/^\d{2}\/\d{4}$/),
  verified: z.boolean(),
  source: z.object({ title: z.string().min(1), url: z.url() }).nullable(),
  /** Editor note: what has to be checked and where. */
  note: z.string().optional(),
  /** ISO date until which the value applies (e.g. a bonus with a deadline). */
  validUntil: z.iso.date().optional(),
});
export type RechnerParameter = z.infer<typeof rechnerParameterSchema>;

export const rechnerSeedSchema = z
  .object({
    stand: z.string().regex(/^\d{2}\/\d{4}$/),
    parameters: z.array(rechnerParameterSchema).min(1),
  })
  .superRefine((seed, ctx) => {
    const seen = new Set<string>();
    for (const p of seed.parameters) {
      if (seen.has(p.id)) ctx.addIssue({ code: "custom", message: `Doppelte Parameter-ID „${p.id}“` });
      seen.add(p.id);
    }
  });
export type RechnerSeed = z.infer<typeof rechnerSeedSchema>;

/** Map id → parameter, as passed (serialisable) from the server page to a calculator island. */
export type RechnerParams = Record<string, RechnerParameter>;
