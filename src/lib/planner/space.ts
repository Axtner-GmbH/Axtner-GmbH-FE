import type { Product } from "@/lib/data/types";
import { inwardNormal, openingsOnWall, pointInPolygon, walls, type Pt, type Wall } from "./geometry";
import { opensInto } from "./doors";
import type { Opening, Plan, PlanItem, Room } from "./schema";

/**
 * Where things stand and where people walk: footprints, the space in front of fixtures, door swings and a
 * reachability check. Shared by auto-furnishing, the template check and the walk mode.
 */

type Size = Pick<Product, "width" | "depth">;
type Spot = { x: number; y: number; rotation: number };

/** Corners of a rotated rectangle (mm), grown by `pad`; `front` adds space on the front side only. */
export function footprint(s: Spot, size: Size, pad = 0, front = 0): Pt[] {
  const a = (s.rotation * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  const hw = size.width / 2 + pad;
  const back = -size.depth / 2 - pad;
  const fr = size.depth / 2 + pad + front;
  return (
    [
      [-hw, back],
      [hw, back],
      [hw, fr],
      [-hw, fr],
    ] as Pt[]
  ).map(([x, y]) => [s.x + x * c - y * n, s.y + x * n + y * c]);
}

/** The rectangle in front of an item, `depth` mm deep. */
export function frontZone(s: Spot, size: Size, depth: number): Pt[] {
  const a = (s.rotation * Math.PI) / 180;
  const off = size.depth / 2 + depth / 2;
  return footprint({ x: s.x - Math.sin(a) * off, y: s.y + Math.cos(a) * off, rotation: s.rotation }, { width: size.width, depth });
}

/** Do two convex outlines overlap by more than `tol` mm (separating axis test)? */
export function overlap(a: Pt[], b: Pt[], tol = 1): boolean {
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      const l = Math.hypot(x2 - x1, y2 - y1) || 1;
      const nx = (y2 - y1) / l;
      const ny = (x1 - x2) / l;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; // prettier-ignore
      for (const [x, y] of a) {
        const d = x * nx + y * ny;
        a0 = Math.min(a0, d);
        a1 = Math.max(a1, d);
      }
      for (const [x, y] of b) {
        const d = x * nx + y * ny;
        b0 = Math.min(b0, d);
        b1 = Math.max(b1, d);
      }
      if (a1 - b0 <= tol || b1 - a0 <= tol) return false;
    }
  return true;
}

/** Is a convex outline completely inside the room (also around the inner corner of an L)? */
export function insideRoom(poly: Pt[], room: Room): boolean {
  const pts = room.points as Pt[];
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const inset = poly.map(([x, y]): Pt => {
    const l = Math.hypot(cx - x, cy - y) || 1;
    return [x + ((cx - x) / l) * 4, y + ((cy - y) / l) * 4];
  });
  if (!inset.every((p) => pointInPolygon(p, pts))) return false;
  if (pts.some((p) => pointInPolygon(p, inset))) return false;
  return inset.every((p, i) => {
    const q = inset[(i + 1) % inset.length];
    return [0.25, 0.5, 0.75].every((t) => pointInPolygon([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], pts));
  });
}

/** Height range an item occupies (mm above the floor); lamps hang above everything. */
export function band(p: Pick<Product, "mount" | "elevation" | "height">): [number, number] {
  if (p.mount === "ceiling") return [2150, 9999];
  return [p.elevation ?? 0, (p.elevation ?? 0) + p.height];
}

/** Rugs lie under furniture; everything else needs its own place. */
export const takesSpace = (p: Pick<Product, "shape" | "mount">) => p.shape !== "rug" && p.mount !== "ceiling";
/** Stands in the way of a person (not a mirror or a flat towel radiator on the wall). */
export const blocksWalking = (p: Product) => takesSpace(p) && (p.elevation ?? 0) < 900 && (p.elevation ?? 0) + p.height > 150 && p.depth > 130;

/** Floor area that must stay free at every door of the room: the swing of the leaf, or the step through it. */
export function doorZones(plan: Plan, room: Room): { opening: Opening; wall: Wall; zone: Pt[]; step: Pt }[] {
  return walls(room).flatMap((w) => {
    const n = inwardNormal(room, w);
    const d: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
    return openingsOnWall(plan, room, w)
      .filter((o) => o.kind === "door")
      .map((o) => {
        const depth = opensInto(o, room) ? o.width : 600;
        const at = (along: number, side: number): Pt => [w.a[0] + d[0] * along + n[0] * side, w.a[1] + d[1] * along + n[1] * side];
        const s = o.offset - o.width / 2;
        const e = o.offset + o.width / 2;
        return { opening: o, wall: w, zone: [at(s, 0), at(e, 0), at(e, depth), at(s, depth)], step: at(o.offset, 350) };
      });
  });
}

/** Stretches along wall `w` that are closed for something between heights `lo` and `hi` (doors, windows). */
export function closedStretches(plan: Plan, room: Room, w: Wall, lo: number, hi: number): [number, number][] {
  return openingsOnWall(plan, room, w)
    .filter((o) => lo < o.sill + o.height && hi > o.sill + 20)
    .map((o) => [o.offset - o.width / 2 - (o.kind === "door" ? 50 : 40), o.offset + o.width / 2 + (o.kind === "door" ? 50 : 40)]);
}

/* ───────── reachability ───────── */
const CELL = 100;

/** Distance from a point to a convex outline (0 inside). */
export function distanceTo(poly: Pt[], [px, py]: Pt) {
  if (pointInPolygon([px, py], poly)) return 0;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(px - x1 - t * dx, py - y1 - t * dy));
  }
  return best;
}

/**
 * Floor a person of `radius` mm can walk on, starting at `from`. Returns a test for a point and the share of the
 * room's walkable floor that can be reached.
 */
export function walkable(room: Room, obstacles: Pt[][], from: Pt, radius: number) {
  const pts = room.points as Pt[];
  const minX = Math.min(...pts.map((p) => p[0]));
  const minY = Math.min(...pts.map((p) => p[1]));
  const nx = Math.ceil((Math.max(...pts.map((p) => p[0])) - minX) / CELL) + 1;
  const ny = Math.ceil((Math.max(...pts.map((p) => p[1])) - minY) / CELL) + 1;
  const free = new Uint8Array(nx * ny);
  let total = 0;
  // the outline itself: distance to its edges
  const edges = pts.map((p, i): Pt[] => [p, pts[(i + 1) % pts.length]]);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const p: Pt = [minX + i * CELL, minY + j * CELL];
      if (!pointInPolygon(p, pts)) continue;
      if (edges.some((e) => distanceTo([e[0], e[1], e[1]], p) < radius - 30)) continue;
      if (obstacles.some((o) => distanceTo(o, p) < radius - 30)) continue;
      free[j * nx + i] = 1;
      total++;
    }
  // start at the free cell closest to `from`
  let start = -1;
  let best = 450;
  for (let k = 0; k < free.length; k++)
    if (free[k]) {
      const d = Math.hypot(minX + (k % nx) * CELL - from[0], minY + Math.floor(k / nx) * CELL - from[1]);
      if (d < best) [best, start] = [d, k];
    }
  let reached = 0;
  if (start >= 0) {
    const queue = [start];
    free[start] = 2;
    while (queue.length) {
      const k = queue.pop()!;
      reached++;
      const x = k % nx;
      for (const [q, ok] of [
        [k - 1, x > 0],
        [k + 1, x < nx - 1],
        [k - nx, k >= nx],
        [k + nx, k + nx < free.length],
      ] as [number, boolean][])
        if (ok && free[q] === 1) {
          free[q] = 2;
          queue.push(q);
        }
    }
  }
  return {
    area: (reached * CELL * CELL) / 1e6,
    share: total ? reached / total : 0,
    /** Can somebody stand within `near` mm of this point? */
    reaches: (p: Pt, near = 150) => {
      const ci = Math.round((p[0] - minX) / CELL);
      const cj = Math.round((p[1] - minY) / CELL);
      const r = Math.ceil(near / CELL);
      for (let j = Math.max(0, cj - r); j <= Math.min(ny - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(nx - 1, ci + r); i++) if (free[j * nx + i] === 2 && Math.hypot(minX + i * CELL - p[0], minY + j * CELL - p[1]) <= near) return true;
      return false;
    },
  };
}

/* ───────── check of a finished layout ───────── */

/** Free space a fixture needs in front of it to be used (mm): planning value, never more than the product asks for. */
export const spaceInFront = (p: Product) => (p.clearance ? Math.min(p.clearance, 600) : 0);

/** Everything that is wrong with the furniture of a plan: overlaps, items outside rooms, blocked doors, fixtures without space in front. */
export function layoutProblems(plan: Plan, productMap: Map<string, Product>): string[] {
  const out: string[] = [];
  const entries = plan.items.flatMap((it) => {
    const p = productMap.get(it.productSlug);
    const room = plan.rooms.find((r) => pointInPolygon([it.x, it.y], r.points as Pt[]));
    if (!p) {
      out.push(`${it.productSlug}: unbekanntes Produkt`);
      return [];
    }
    if (!room) {
      out.push(`${p.name}: steht in keinem Raum`);
      return [];
    }
    return [{ it, p, room }];
  });
  entries.forEach(({ it, p, room }, i) => {
    const box = footprint(it, p);
    if (p.mount !== "ceiling" && !insideRoom(box, room)) out.push(`${p.name}: ragt in die Wand`);
    if (!takesSpace(p)) return;
    const [lo, hi] = band(p);
    for (const { it: jt, p: q, room: r } of entries.slice(i + 1)) {
      if (r.id !== room.id || !takesSpace(q)) continue;
      const [lo2, hi2] = band(q);
      if (lo < hi2 && lo2 < hi && overlap(box, footprint(jt, q), 5)) out.push(`${p.name} und ${q.name} überschneiden sich`);
    }
    if (lo < 2000) for (const z of doorZones(plan, room)) if (overlap(box, z.zone, 20)) out.push(`${p.name}: steht im Weg der Tür`);
    const need = spaceInFront(p);
    if (!need) return;
    const zone = frontZone(it, p, need);
    if (!insideRoom(zone, room)) out.push(`${p.name}: weniger als ${need} mm Platz davor`);
    for (const { it: jt, p: q, room: r } of entries) if (jt !== it && r.id === room.id && blocksWalking(q) && q.shape !== "chair" && overlap(zone, footprint(jt, q), 20)) out.push(`${p.name}: ${q.name} steht davor`);
  });
  for (const room of plan.rooms) {
    const doors = doorZones(plan, room);
    if (!doors.length) continue;
    const here = entries.filter((e) => e.room.id === room.id);
    const walk = walkable(room, here.filter((e) => blocksWalking(e.p) && e.p.shape !== "chair").map((e) => footprint(e.it, e.p)), doors[0].step, 250);
    for (const d of doors) if (!walk.reaches(d.step, 250)) out.push(`${room.name}: Tür nicht erreichbar`);
    for (const { it, p } of here) if (spaceInFront(p) && !walk.reaches(standingPoint(it, p), 250)) out.push(`${p.name}: nicht erreichbar`);
  }
  return out;
}

/** Where somebody stands to use an item. */
export function standingPoint(it: Pick<PlanItem, "x" | "y" | "rotation">, p: Product): Pt {
  const a = (it.rotation * Math.PI) / 180;
  const off = p.depth / 2 + 320;
  return [it.x - Math.sin(a) * off, it.y + Math.cos(a) * off];
}
