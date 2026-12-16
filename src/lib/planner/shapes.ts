import { fitDecal } from "./decals";
import { inwardNormal, nearestWall, openingCenter, openingsOnWall, pointInPolygon, snap, walls, type Pt } from "./geometry";
import { rotationFacing } from "./furnish";
import type { Decal, Plan, Room } from "./schema";
import type { Product } from "@/lib/data/types";

/* ───────── Room shape presets ───────── */

export type ShapeId = "rechteck" | "l" | "schraege" | "t" | "u" | "erker";

export const SHAPES: { id: ShapeId; label: string; tip: string }[] = [
  {
    id: "rechteck",
    label: "Rechteck",
    tip: "Der häufigste Grundriss, 4 Ecken.",
  },
  {
    id: "l",
    label: "L-Form",
    tip: "Gut, wenn Dusche oder WC in einer Nische liegen. 6 Ecken.",
  },
  {
    id: "schraege",
    label: "Schräge Ecke",
    tip: "Für Räume mit abgeschrägter Wand oder Schacht. 5 Ecken.",
  },
  {
    id: "t",
    label: "T-Form",
    tip: "Breiter Raum mit Durchgang oder Erweiterung. 8 Ecken.",
  },
  {
    id: "u",
    label: "U-Form",
    tip: "Raum, der einen Schacht oder Vorsprung umschließt. 8 Ecken.",
  },
  {
    id: "erker",
    label: "Erker",
    tip: "Raum mit Fenstervorbau an einer Seite. 8 Ecken.",
  },
];

/** Points for a preset shape inside the box x, y, w, d (mm), snapped to the 50 mm grid. */
export function shapePoints(id: ShapeId, x: number, y: number, w: number, d: number): Pt[] {
  const P = (fx: number, fy: number): Pt => [snap(x + w * fx), snap(y + d * fy)];
  switch (id) {
    case "l":
      return [P(0, 0), P(1, 0), P(1, 0.55), P(0.55, 0.55), P(0.55, 1), P(0, 1)];
    case "schraege": {
      const c = Math.min(w, d) * 0.3;
      return [P(0, 0), P(1, 0), [snap(x + w), snap(y + d - c)], [snap(x + w - c), snap(y + d)], P(0, 1)];
    }
    case "t":
      return [P(0, 0), P(1, 0), P(1, 0.5), P(0.7, 0.5), P(0.7, 1), P(0.3, 1), P(0.3, 0.5), P(0, 0.5)];
    case "u":
      return [P(0, 0), P(0.35, 0), P(0.35, 0.45), P(0.65, 0.45), P(0.65, 0), P(1, 0), P(1, 1), P(0, 1)];
    case "erker":
      return [P(0, 0), P(1, 0), P(1, 0.8), P(0.72, 0.8), P(0.62, 1), P(0.38, 1), P(0.28, 0.8), P(0, 0.8)];
    default:
      return [P(0, 0), P(1, 0), P(1, 1), P(0, 1)];
  }
}

export function roomBox(room: Room) {
  const xs = room.points.map((p) => p[0]);
  const ys = room.points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, d: Math.max(...ys) - y };
}

/** Wall decoration after the outline changed: follows its wall (`to` = new number and position) or goes with it. */
export function keepDecals(plan: Plan, roomId: string, to?: (d: Decal) => Pick<Decal, "wall" | "offset"> | null): Plan {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room || !plan.decals.some((d) => d.roomId === roomId)) return plan;
  return {
    ...plan,
    decals: plan.decals.flatMap((d) => {
      if (d.roomId !== roomId) return [d];
      const next = to ? to(d) : d;
      return next && next.wall < room.points.length && walls(room)[next.wall].length >= 120 ? [fitDecal(plan, room, { ...d, ...next })] : [];
    }),
  };
}

/** Replace a room's outline; openings that no longer fit on their wall are dropped. */
export function setRoomPoints(plan: Plan, roomId: string, points: Pt[]): Plan {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room) return plan;
  const next = { ...room, points, wallMaterials: points.length === room.points.length ? room.wallMaterials : undefined };
  const ws = walls(next);
  const changed = {
    ...plan,
    rooms: plan.rooms.map((r) => (r.id === roomId ? next : r)),
    openings: plan.openings.filter((o) => o.roomId !== roomId || (ws[o.wall] && o.offset + o.width / 2 <= ws[o.wall].length - 50)),
  };
  return keepDecals(changed, roomId);
}

/** Move per-wall coverings to their new wall numbers after a corner was added or removed. */
function remapWalls(m: Room["wallMaterials"], to: (i: number) => number[]): Room["wallMaterials"] {
  if (!m) return m;
  return Object.fromEntries(Object.entries(m).flatMap(([k, v]) => to(Number(k)).map((i) => [String(i), v])));
}

/** Split wall `wallIndex` at `at` (default: its middle). Openings keep their place. */
export function splitWall(plan: Plan, roomId: string, wallIndex: number, at?: Pt): Plan {
  const room = plan.rooms.find((r) => r.id === roomId);
  const w = room && walls(room)[wallIndex];
  if (!room || !w || room.points.length >= 64) return plan;
  const p: Pt = at ?? [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2];
  const along = Math.max(0, Math.min(w.length, (p[0] - w.a[0]) * Math.cos(w.angle) + (p[1] - w.a[1]) * Math.sin(w.angle)));
  const q: Pt = [Math.round(w.a[0] + Math.cos(w.angle) * along), Math.round(w.a[1] + Math.sin(w.angle) * along)];
  const split = {
    ...plan,
    rooms: plan.rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            points: [...r.points.slice(0, wallIndex + 1), q, ...r.points.slice(wallIndex + 1)],
            // both halves keep the covering of the split wall
            wallMaterials: remapWalls(r.wallMaterials, (i) => (i < wallIndex ? [i] : i === wallIndex ? [i, i + 1] : [i + 1])),
          }
        : r,
    ),
    openings: plan.openings.map((o) => {
      if (o.roomId !== roomId) return o;
      if (o.wall > wallIndex) return { ...o, wall: o.wall + 1 };
      if (o.wall === wallIndex && o.offset > along) return { ...o, wall: o.wall + 1, offset: o.offset - along };
      return o;
    }),
  };
  return keepDecals(split, roomId, (d) => (d.wall > wallIndex ? { wall: d.wall + 1, offset: d.offset } : d.wall === wallIndex && d.offset > along ? { wall: d.wall + 1, offset: d.offset - along } : d));
}

/** Remove corner `index` (rooms keep at least 3). Openings on the two touching walls are dropped. */
export function removeCorner(plan: Plan, roomId: string, index: number): Plan {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room || room.points.length <= 3) return plan;
  const n = room.points.length;
  const before = (index - 1 + n) % n;
  const next = {
    ...plan,
    rooms: plan.rooms.map((r) => (r.id === roomId ? { ...r, points: r.points.filter((_, j) => j !== index), wallMaterials: remapWalls(r.wallMaterials, (i) => (i === index ? [] : i > index ? [i - 1] : [i])) } : r)),
    openings: plan.openings.filter((o) => !(o.roomId === roomId && (o.wall === index || o.wall === before))).map((o) => (o.roomId === roomId && o.wall > index ? { ...o, wall: o.wall - 1 } : o)),
  };
  return keepDecals(next, roomId, (d) => (d.wall === index || d.wall === before ? null : { wall: d.wall > index ? d.wall - 1 : d.wall, offset: d.offset }));
}

/** Index of the longest wall (where a new corner disturbs least). */
export function longestWall(room: Room) {
  return walls(room).reduce((best, w) => (w.length > best.length ? w : best)).index;
}

/** Corner whose removal changes the outline least (closest to a straight line). */
export function flattestCorner(room: Room) {
  const pts = room.points as Pt[];
  let best = 0;
  let bestScore = Infinity;
  pts.forEach((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length];
    const b = pts[(i + 1) % pts.length];
    // area of the triangle a-p-b = how much the outline changes without p
    const score = Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (b[0] - a[0]) * (p[1] - a[1]));
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

/* ───────── Item placement (shared by 2D and 3D) ───────── */

/** Wall/corner mounted products snap with their back to the nearest wall, facing into the room. */
export function placeItem(plan: Plan, product: Pick<Product, "mount" | "width" | "depth">, x: number, y: number, rotation: number) {
  if (product.mount === "wall" || product.mount === "corner") {
    const room = plan.rooms.find((r) => pointInPolygon([x, y], r.points as Pt[]));
    const near = room && nearestWall(room, [x, y]);
    if (room && near && near.dist < product.depth / 2 + 250) {
      const n = inwardNormal(room, near.wall);
      const along = Math.max(product.width / 2, Math.min(near.wall.length - product.width / 2, near.along));
      return {
        x: Math.round(near.wall.a[0] + Math.cos(near.wall.angle) * along + n[0] * (product.depth / 2 + 5)),
        y: Math.round(near.wall.a[1] + Math.sin(near.wall.angle) * along + n[1] * (product.depth / 2 + 5)),
        rotation: Math.round(rotationFacing(n)),
      };
    }
  }
  return { x, y, rotation };
}

/* ───────── Camera helpers for non-rectangular rooms ───────── */

const wallDist = (room: Room, p: Pt) => Math.min(...walls(room).map((w) => nearestWall({ ...room, points: [w.a, w.b, w.b] }, p)?.dist ?? Infinity));

/** A point well inside the room (the centroid of an L or U shape can lie outside or in a corner). */
export function interiorPoint(room: Room): Pt {
  const pts = room.points as Pt[];
  const { x, y, w, d } = roomBox(room);
  let best: Pt = [x + w / 2, y + d / 2];
  let bestD = -1;
  const n = 14;
  for (let i = 1; i < n; i++)
    for (let j = 1; j < n; j++) {
      const p: Pt = [x + (w * i) / n, y + (d * j) / n];
      if (!pointInPolygon(p, pts)) continue;
      const dist = wallDist(room, p);
      if (dist > bestD) {
        bestD = dist;
        best = p;
      }
    }
  return best;
}

/** Eye-level viewpoint: the corner farthest from `target` that can still see it, pulled 35 cm into the room. */
export function viewpoint(room: Room, target: Pt): Pt {
  const pts = room.points as Pt[];
  const sees = (a: Pt) => [0.2, 0.4, 0.6, 0.8].every((t) => pointInPolygon([a[0] + (target[0] - a[0]) * t, a[1] + (target[1] - a[1]) * t], pts));
  let best: Pt | null = null;
  let bestD = -1;
  for (const c of pts) {
    const len = Math.hypot(target[0] - c[0], target[1] - c[1]) || 1;
    const p: Pt = [c[0] + ((target[0] - c[0]) / len) * 350, c[1] + ((target[1] - c[1]) / len) * 350];
    if (!pointInPolygon(p, pts) || !sees(p)) continue;
    if (len > bestD) {
      bestD = len;
      best = p;
    }
  }
  return best ?? target;
}

export type Shot = { from: Pt; to: Pt; score: number };

/**
 * Photographer's positions: from each corner, a step behind the (cut-away) walls, so the whole room fits the picture.
 * Best first: many products seen from the front, nothing big right in front of the lens, a window in view.
 */
export function bestShots(plan: Plan, room: Room, productMap: Map<string, Product>): Shot[] {
  const pts = room.points as Pt[];
  const mid = interiorPoint(room);
  const items = plan.items.flatMap((it) => {
    const p = productMap.get(it.productSlug);
    return p && p.mount !== "ceiling" && p.shape !== "rug" && pointInPolygon([it.x, it.y], pts) ? [{ it, p }] : [];
  });
  const windows = plan.openings.filter((o) => o.roomId === room.id && o.kind === "window").map((o) => openingCenter(room, o)).filter((c): c is Pt => !!c);
  const shots = pts.map((c): Shot => {
    const len = Math.hypot(mid[0] - c[0], mid[1] - c[1]) || 1;
    const dir: Pt = [(mid[0] - c[0]) / len, (mid[1] - c[1]) / len];
    // small rooms: a step behind the corner; large rooms: just inside it
    const back = Math.max(-250, Math.min(300, 300 - (len - 2300) * 0.8));
    const from: Pt = [c[0] - dir[0] * back, c[1] - dir[1] * back];
    let score = len / 2500;
    for (const { it, p } of items) {
      const v: Pt = [it.x - from[0], it.y - from[1]];
      const d = Math.hypot(v[0], v[1]);
      const side = (v[0] * dir[0] + v[1] * dir[1]) / d;
      if (side < 0.72) continue; // outside the picture
      const a = (it.rotation * Math.PI) / 180;
      const facing = -(-Math.sin(a) * v[0] + Math.cos(a) * v[1]) / d; // 1 = front towards the camera
      const tall = (p.elevation ?? 0) + p.height > 1300;
      if (d < 1500 && tall) score -= p.shape === "shower" ? 1.6 : 2.5;
      else score += 0.7 + facing * 0.7;
    }
    for (const w of windows) {
      const v: Pt = [w[0] - from[0], w[1] - from[1]];
      if ((v[0] * dir[0] + v[1] * dir[1]) / Math.hypot(v[0], v[1]) > 0.78) score += 0.9;
    }
    return { from, to: [mid[0] + dir[0] * 150, mid[1] + dir[1] * 150], score };
  });
  return shots.sort((a, b) => b.score - a.score);
}

/* ───────── Free spot for a newly added product ───────── */

type Rect = [number, number, number, number];
type Layer = "floor" | "high" | "ceiling" | "none";

function layerOf(p: Pick<Product, "mount" | "elevation" | "shape">): Layer {
  if (p.shape === "rug") return "none";
  if (p.mount === "ceiling") return "ceiling";
  return (p.elevation ?? 0) >= 800 ? "high" : "floor";
}

/** Axis-aligned footprint of a rotated item (mm), grown by `pad`. */
function footprint(x: number, y: number, rotation: number, w: number, d: number, pad = 0): Rect {
  const a = (rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const hw = (w * c + d * s) / 2 + pad;
  const hd = (w * s + d * c) / 2 + pad;
  return [x - hw, y - hd, x + hw, y + hd];
}
const overlaps = (a: Rect, b: Rect) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** Products that belong with their back to a wall even when they stand on the floor. */
const WALL_SHAPES = new Set(["bathtub", "cabinet", "kitchen-base", "bed", "sofa", "box", "shower", "radiator", "vanity", "toilet", "bidet", "mirror", "picture", "shelf", "kitchen-wall", "lamp-wall", "shower-tray", "shower-column", "tap-wall", "accessory", "flush-plate", "tap"]);

/**
 * Where to put a product added from the catalogue: against a free stretch of wall (facing into the room) for fixtures
 * and furniture that belong at a wall, otherwise the free floor spot closest to the room centre. Never on top of another item.
 */
export function findFreeSpot(plan: Plan, room: Room, product: Product, productMap: Map<string, Product>) {
  const layer = layerOf(product);
  const pts = room.points as Pt[];
  const taken: Rect[] =
    layer === "none"
      ? []
      : plan.items.flatMap((it) => {
          const q = productMap.get(it.productSlug);
          if (!q || layerOf(q) !== layer || !pointInPolygon([it.x, it.y], pts)) return [];
          return [footprint(it.x, it.y, it.rotation, q.width, q.depth)];
        });
  const fits = (x: number, y: number, rot: number) => {
    const r = footprint(x, y, rot, product.width, product.depth, -2);
    const corners: Pt[] = [
      [r[0], r[1]],
      [r[2], r[1]],
      [r[2], r[3]],
      [r[0], r[3]],
    ];
    if (layer !== "ceiling" && !corners.every((c) => pointInPolygon(c, pts))) return false;
    const grown = footprint(x, y, rot, product.width, product.depth, 40);
    return !taken.some((t) => overlaps(grown, t));
  };

  if (product.mount === "wall" || product.mount === "corner" || WALL_SHAPES.has(product.shape)) {
    const ws = [...walls(room)].sort((a, b) => b.length - a.length);
    for (const w of ws) {
      if (w.length < product.width + 20) continue;
      const n = inwardNormal(room, w);
      const rot = Math.round(rotationFacing(n));
      // corners first for corner products, otherwise from the middle of the wall outwards
      const half = product.width / 2 + 5;
      const steps: number[] = [];
      // keep doors free on both sides of the wall, and windows unless the product is lower than the sill
      const base = product.elevation ?? 0;
      const closed = openingsOnWall(plan, room, w).filter((o) => base < o.sill + o.height && base + product.height > o.sill);
      if (product.mount === "corner") steps.push(half, w.length - half);
      for (let k = 0; k <= w.length / 100; k++) {
        const off = Math.ceil(k / 2) * 100 * (k % 2 ? 1 : -1);
        steps.push(w.length / 2 + off);
      }
      for (const along of steps) {
        if (along < half || along > w.length - half) continue;
        if (closed.some((o) => along + half > o.offset - o.width / 2 && along - half < o.offset + o.width / 2)) continue;
        const x = Math.round(w.a[0] + Math.cos(w.angle) * along + n[0] * (product.depth / 2 + 5));
        const y = Math.round(w.a[1] + Math.sin(w.angle) * along + n[1] * (product.depth / 2 + 5));
        if (fits(x, y, rot)) return { x, y, rotation: rot };
      }
    }
  }

  // free floor (or ceiling) spot: spiral out from a point well inside the room
  const c = interiorPoint(room);
  for (let ring = 0; ring < 40; ring++) {
    const r = ring * 150;
    const count = ring === 0 ? 1 : Math.max(8, Math.round((2 * Math.PI * r) / 150));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const x = snap(c[0] + Math.cos(a) * r, 10);
      const y = snap(c[1] + Math.sin(a) * r, 10);
      if (fits(x, y, 0)) return { x, y, rotation: 0 };
    }
  }
  return { x: snap(c[0], 10), y: snap(c[1], 10), rotation: 0 };
}
