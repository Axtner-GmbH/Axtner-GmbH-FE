import type { Product } from "@/lib/data/types";
import type { Plan, PlanItem, Stairs } from "./schema";

/**
 * Storeys. The plan keeps all rooms in one list (as the Frappe side expects), each with its storey index. The editor
 * always works on ONE storey: `floorView` cuts it out, `mergeFloor` puts the changed storey back. So two rooms above
 * each other never dock, share walls or collide. Stairs take part in the editor as items and are stored separately.
 */
export const MAX_FLOORS = 4;
export const FLOOR_NAMES = ["Erdgeschoss", "Obergeschoss", "2. Obergeschoss", "3. Obergeschoss"];

const STAIR_PREFIX = "treppe-";
/** Opening in the floor above a staircase: shown and kept free on the upper storey, but never stored. */
const WELL_PREFIX = "treppenloch-";
export const isStairs = (slug: string) => slug.startsWith(STAIR_PREFIX);
export const isWell = (slug: string) => slug.startsWith(WELL_PREFIX);
/** Part of the building, not a product: no price, not removed by auto-furnish. */
export const isBuilding = (slug: string) => isStairs(slug) || isWell(slug);
/** Floor structure between two storeys (mm). */
export const SLAB = 250;

const stairsBase = { sku: "", brand: "", category: "moebel", categoryLabel: "Treppen", styles: [], price: 0, mount: "floor", shape: "box", variants: [{ id: "holz", label: "Holz", color: "#b88a5a" }], placeholder: true, hidden: true, roomTypes: ["flur", "wohnen"] } satisfies Partial<Product>;
/** Stairs as the editor sees them: the footprint of common staircases, climbing one storey from left to right. */
export const STAIRS: Product[] = [
  { ...stairsBase, slug: "treppe-gerade", name: "Gerade Treppe", description: "", width: 3600, depth: 900, height: 2500 },
  { ...stairsBase, slug: "treppe-halbgewendelt", name: "Treppe mit Wendung", description: "", width: 2200, depth: 2000, height: 2500 },
];
export const WELLS: Product[] = STAIRS.map((p) => ({ ...p, slug: p.slug.replace(STAIR_PREFIX, WELL_PREFIX), name: "Treppenöffnung" }));

const at = (x: { level?: number }, level: number) => (x.level ?? 0) === level;
const asItem = (s: Stairs): PlanItem => ({ id: s.id, productSlug: STAIR_PREFIX + s.kind, variant: "holz", x: s.x, y: s.y, rotation: s.rotation, level: s.level });

const cache = new WeakMap<Plan, Map<number, Plan>>();

/** One storey as a plan of its own (same object for the same plan, so React can compare it). */
export function floorView(plan: Plan, level: number): Plan {
  let byLevel = cache.get(plan);
  if (!byLevel) cache.set(plan, (byLevel = new Map()));
  const hit = byLevel.get(level);
  if (hit) return hit;
  const rooms = plan.rooms.filter((r) => at(r, level));
  const ids = new Set(rooms.map((r) => r.id));
  const view: Plan = {
    ...plan,
    rooms,
    openings: plan.openings.filter((o) => ids.has(o.roomId)),
    decals: plan.decals.filter((d) => ids.has(d.roomId)),
    items: [
      ...plan.items.filter((i) => at(i, level)),
      ...plan.stairs.filter((s) => at(s, level)).map(asItem),
      ...plan.stairs.filter((s) => level > 0 && at(s, level - 1)).map((s): PlanItem => ({ ...asItem(s), id: `loch-${s.id}`.slice(0, 40), productSlug: WELL_PREFIX + s.kind, level })),
    ],
    stairs: [],
  };
  byLevel.set(level, view);
  return view;
}

/** Puts a changed storey back into the whole plan. */
export function mergeFloor(plan: Plan, level: number, next: Plan): Plan {
  const before = new Set(plan.rooms.filter((r) => at(r, level)).map((r) => r.id));
  const tag = <T extends { level?: number }>(x: T): T => ((x.level ?? 0) === level ? x : { ...x, level });
  const rooms = next.rooms.map(tag);
  const ids = new Set(rooms.map((r) => r.id));
  const decals = [...plan.decals.filter((d) => !before.has(d.roomId)), ...next.decals.filter((d) => ids.has(d.roomId) && d.wall < rooms.find((r) => r.id === d.roomId)!.points.length)];
  const used = new Set(decals.map((d) => d.source));
  return {
    ...next,
    rooms: [...plan.rooms.filter((r) => !at(r, level)), ...rooms],
    openings: [...plan.openings.filter((o) => !before.has(o.roomId)), ...next.openings],
    items: [...plan.items.filter((i) => !at(i, level)), ...next.items.filter((i) => !isBuilding(i.productSlug)).map(tag)],
    stairs: [
      ...plan.stairs.filter((s) => !at(s, level)),
      ...next.items.filter((i) => isStairs(i.productSlug)).map((i): Stairs => ({ id: i.id, kind: i.productSlug.slice(STAIR_PREFIX.length) as Stairs["kind"], x: i.x, y: i.y, rotation: i.rotation, level })),
    ],
    decals,
    // a picture nobody uses any more does not stay in the plan
    images: Object.fromEntries(Object.entries(next.images).filter(([k]) => used.has(`bild:${k}`))),
  };
}

/** All storeys that have rooms, from bottom to top. */
export const usedFloors = (plan: Plan) => plan.floors.map((name, level) => ({ name, level, view: floorView(plan, level) })).filter((f) => f.view.rooms.length > 0);
