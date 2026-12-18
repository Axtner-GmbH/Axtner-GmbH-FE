import { z } from "zod";
import { REMOVED_PRODUCTS } from "./offer";

/**
 * Plan format (stored as JSON in Frappe "Planner Project", in localStorage and in share codes).
 * Units: millimetres, degrees. Y axis of the 2D plan = Z axis in 3D.
 * Every change to the shape bumps SCHEMA_VERSION and adds a migration below.
 */
export const SCHEMA_VERSION = 6;

const roomType = z.enum(["bad", "wc", "kueche", "wohnen", "schlafen", "flur", "kinder", "abstell", "balkon"]);
const point = z.tuple([z.number().finite(), z.number().finite()]);

export const roomSchema = z.object({
  id: z.string().min(1).max(40),
  /** Storey = index in plan.floors (missing = ground floor) */
  level: z.number().int().min(0).max(3).optional(),
  name: z.string().max(60),
  type: roomType,
  /** Polygon, clockwise or counter-clockwise; each edge is a wall */
  points: z.array(point).min(3).max(64),
  height: z.number().min(2000).max(4500),
  /** Coverings: material id, optionally with laying pattern and joint colour (see covering.ts) */
  floorMaterial: z.string().max(180),
  wallMaterial: z.string().max(180),
  /** Walls with their own covering: wall index → material id (all others use wallMaterial) */
  wallMaterials: z.record(z.string(), z.string().max(180)).optional(),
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
  /** Doors: hinges at the opening's end nearer to the wall's start (default) or its end */
  hinge: z.enum(["start", "end"]).optional(),
  /** Doors: opens into its room (default) or out of it */
  swing: z.enum(["in", "out"]).optional(),
});

export const itemSchema = z.object({
  id: z.string().min(1).max(40),
  productSlug: z.string().min(1).max(120),
  variant: z.string().max(40).optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  rotation: z.number().finite(),
  level: z.number().int().min(0).max(3).optional(),
});

/** Stairs leading up from their storey. Kept apart from `items`: they are part of the building, not a product. */
export const stairsSchema = z.object({
  id: z.string().min(1).max(40),
  kind: z.enum(["gerade", "halbgewendelt"]),
  x: z.number().finite(),
  y: z.number().finite(),
  rotation: z.number().finite(),
  level: z.number().int().min(0).max(3).optional(),
});

/** Picture or sticker on a wall: centre point along the wall and above the floor, size and tilt. */
export const decalSchema = z.object({
  id: z.string().min(1).max(40),
  roomId: z.string().max(40),
  wall: z.number().int().min(0),
  /** "motiv:<id>" (built-in) or "bild:<key in plan.images>" (the visitor's own picture) */
  source: z.string().regex(/^(motiv|bild):[\w-]{1,40}$/),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  offset: z.number().min(0).max(30000),
  y: z.number().min(0).max(4500),
  width: z.number().min(80).max(5000),
  height: z.number().min(80).max(4500),
  rotation: z.number().finite(),
});

/** Own pictures: shrunk in the browser (see images.ts), so a plan stays well below the save limit. */
export const MAX_IMAGES = 4;
export const MAX_IMAGE_CHARS = 60_000;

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
  /** Names of the storeys from bottom to top; rooms, items and stairs refer to them by index */
  floors: z.array(z.string().min(1).max(40)).min(1).max(4).default(["Erdgeschoss"]),
  stairs: z.array(stairsSchema).max(12).default([]),
  decals: z.array(decalSchema).max(60).default([]),
  images: z
    .record(z.string().regex(/^[\w-]{1,40}$/), z.string().max(MAX_IMAGE_CHARS).regex(/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/))
    .refine((r) => Object.keys(r).length <= MAX_IMAGES)
    .default({}),
  /** Finish of the taps that belong to washbasins and showers */
  fittings: z.enum(["chrom", "schwarz", "messing"]).default("chrom"),
  /** Colour of the room's lamps */
  lampTone: z.enum(["warm", "neutral"]).default("warm"),
});

export type Plan = z.infer<typeof planSchema>;
export type Room = z.infer<typeof roomSchema>;
export type Opening = z.infer<typeof openingSchema>;
export type PlanItem = z.infer<typeof itemSchema>;
export type Stairs = z.infer<typeof stairsSchema>;
export type Decal = z.infer<typeof decalSchema>;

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
  // v4 added storeys, stairs, wall decoration, tap finish and lamp colour; their defaults describe every older plan
  3: (p) => ({ ...p, schemaVersion: 4 }),
  // v5 added the opening direction of doors; without it a door opens as before
  4: (p) => ({ ...p, schemaVersion: 5 }),
  // v6: the planner is for bathrooms and heating; furniture and kitchen units of older plans are taken out
  5: (p) => ({ ...p, schemaVersion: 6, items: ((p.items as Raw[]) ?? []).filter((it) => !REMOVED_PRODUCTS.has(String(it.productSlug))) }),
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
