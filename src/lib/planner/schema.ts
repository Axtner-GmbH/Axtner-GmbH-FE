import { z } from "zod";

/**
 * Plan format (stored as JSON in Frappe "Planner Project", in localStorage and in share codes).
 * Units: millimetres, degrees. Y axis of the 2D plan = Z axis in 3D.
 * Every change to the shape bumps SCHEMA_VERSION and adds a migration below.
 */
export const SCHEMA_VERSION = 3;

const roomType = z.enum(["bad", "wc", "kueche", "wohnen", "schlafen", "flur", "kinder", "abstell", "balkon"]);
const point = z.tuple([z.number().finite(), z.number().finite()]);

export const roomSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().max(60),
  type: roomType,
  /** Polygon, clockwise or counter-clockwise; each edge is a wall */
  points: z.array(point).min(3).max(64),
  height: z.number().min(2000).max(4500),
  floorMaterial: z.string().max(60),
  wallMaterial: z.string().max(60),
  /** Walls with their own covering: wall index → material id (all others use wallMaterial) */
  wallMaterials: z.record(z.string(), z.string().max(60)).optional(),
  /** Interior room, deliberately without a window (no reminder) */
  noWindow: z.boolean().optional(),
});

export const openingSchema = z.object({
  id: z.string().min(1).max(40),
  roomId: z.string(),
  /** Index of the wall = edge points[i] → points[i+1] */
  wall: z.number().int().min(0),
  kind: z.enum(["door", "window"]),
  /** Distance from the wall start to the opening centre */
  offset: z.number().min(0),
  width: z.number().min(300).max(5000),
  height: z.number().min(300).max(3000),
  sill: z.number().min(0).max(2500),
});

export const itemSchema = z.object({
  id: z.string().min(1).max(40),
  productSlug: z.string().min(1).max(120),
  variant: z.string().max(40).optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  rotation: z.number().finite(),
});

export const planSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id: z.string().min(1).max(40),
  name: z.string().max(80),
  mode: z.enum(["bad", "wohnung"]),
  rooms: z.array(roomSchema).max(30),
  openings: z.array(openingSchema).max(200),
  items: z.array(itemSchema).max(500),
  /** Day/evening light in the 3D view */
  lighting: z.enum(["tag", "abend"]).default("tag"),
});

export type Plan = z.infer<typeof planSchema>;
export type Room = z.infer<typeof roomSchema>;
export type Opening = z.infer<typeof openingSchema>;
export type PlanItem = z.infer<typeof itemSchema>;

/* ───────── Migrations ───────── */
type Raw = Record<string, unknown> & { schemaVersion?: number };
const migrations: Record<number, (p: Raw) => Raw> = {
  // v1 had no lighting and stored rotation in radians as `rot`
  1: (p) => ({
    ...p,
    schemaVersion: 2,
    lighting: "tag",
    items: ((p.items as Raw[]) ?? []).map(({ rot, ...it }) => ({ ...it, rotation: typeof rot === "number" ? (rot * 180) / Math.PI : (it.rotation ?? 0) })),
  }),
  // v3 added optional wall coverings per wall and "noWindow"
  2: (p) => ({ ...p, schemaVersion: 3 }),
};

/** Parses unknown JSON (storage, share code, Frappe) into a current plan, or returns null. */
export function parsePlan(input: unknown): Plan | null {
  if (!input || typeof input !== "object") return null;
  let p = input as Raw;
  let guard = 0;
  while (typeof p.schemaVersion === "number" && p.schemaVersion < SCHEMA_VERSION && guard++ < 20) {
    const m = migrations[p.schemaVersion];
    if (!m) return null;
    p = m(p);
  }
  const parsed = planSchema.safeParse(p);
  return parsed.success ? parsed.data : null;
}
