import type { PlacementRule, Product, StylePackage } from "@/lib/data/types";
import { centroid, inwardNormal, openingsOf, walls, type Pt, type Wall } from "./geometry";
import type { Plan, PlanItem, Room } from "./schema";

const MARGIN = 50;

/** Rotation (deg) so the item's front (local +y) faces along the inward normal. */
export function rotationFacing(n: Pt) {
  return (Math.atan2(-n[0], n[1]) * 180) / Math.PI;
}

/** Position of an item standing against wall `w` with its centre `along` mm from the wall start. */
export function placeOnWall(room: Room, w: Wall, along: number, depth: number) {
  const n = inwardNormal(room, w);
  const dx = Math.cos(w.angle);
  const dy = Math.sin(w.angle);
  return {
    x: Math.round(w.a[0] + dx * along + n[0] * (depth / 2 + 5)),
    y: Math.round(w.a[1] + dy * along + n[1] * (depth / 2 + 5)),
    rotation: Math.round(rotationFacing(n)),
  };
}

/** Occupied stretch along a wall: [from, to, bottom, top] (mm). Items only collide if their height bands overlap. */
type Interval = [number, number, number, number];
const band = (p: Product): [number, number] => [p.elevation ?? 0, (p.elevation ?? 0) + p.height];

/**
 * Auto-furnishing with a style package: products are placed by their placement rule
 * (longest wall, corner, next to window, centred, opposite door, any wall), without overlapping
 * each other or blocking doors/windows. Ceiling items ignore walls.
 */
export function autoFurnish(plan: Plan, room: Room, pkg: StylePackage, catalog: Map<string, Product>, newId: () => string): PlanItem[] {
  const ws = walls(room);
  const used = new Map<number, Interval[]>(ws.map((w) => [w.index, []]));
  const usedCorners = new Set<number>();
  const longest = [...ws].sort((a, b) => b.length - a.length);
  const center = centroid(room.points as Pt[]);
  const out: PlanItem[] = [];

  const blocked = (w: Wall, p: Product): Interval[] =>
    openingsOf(plan, room.id, w.index)
      .filter((o) => o.kind === "door" || (p.elevation ?? 0) + p.height > o.sill)
      .map((o) => [o.offset - o.width / 2 - MARGIN, o.offset + o.width / 2 + MARGIN, 0, 99999] as Interval);

  /** First free position along a wall (centre), or null. */
  const fit = (w: Wall, p: Product): number | null => {
    const [lo, hi] = band(p);
    const taken = [...(used.get(w.index) ?? []), ...blocked(w, p)].filter((i) => i[2] < hi && i[3] > lo).sort((a, b) => a[0] - b[0]);
    let start = MARGIN;
    for (const [a, b] of taken) {
      if (a - start >= p.width) break;
      start = Math.max(start, b);
    }
    return start + p.width + MARGIN <= w.length ? start + p.width / 2 : null;
  };

  const occupy = (w: Wall, along: number, p: Product) => used.get(w.index)!.push([along - p.width / 2 - MARGIN, along + p.width / 2 + MARGIN, ...band(p)]);
  /** Washbasin positions per wall, so mirrors can be centred above them */
  const basins: { wall: Wall; along: number }[] = [];

  const onWall = (candidates: Wall[], p: Product) => {
    for (const w of candidates) {
      const along = fit(w, p);
      if (along !== null) {
        occupy(w, along, p);
        if (p.category === "waschtisch") basins.push({ wall: w, along });
        return placeOnWall(room, w, along, p.depth);
      }
    }
    return null;
  };

  const byFreeLength = () =>
    [...ws].sort((a, b) => b.length - (used.get(b.index)?.length ?? 0) * 800 - (a.length - (used.get(a.index)?.length ?? 0) * 800));

  for (const entry of pkg.items) {
    const p = catalog.get(entry.productSlug);
    if (!p) continue;
    let pos: { x: number; y: number; rotation: number } | null = null;
    const rule: PlacementRule = entry.rule;

    const basin = p.category === "spiegel" ? basins[0] : undefined;
    if (basin) {
      occupy(basin.wall, basin.along, p);
      pos = placeOnWall(room, basin.wall, basin.along, p.depth);
    } else if (p.mount === "ceiling" || rule === "centered") {
      const align = longest[0];
      pos = { x: Math.round(center[0]), y: Math.round(center[1]), rotation: Math.round(rotationFacing(inwardNormal(room, align))) };
    } else if (rule === "corner") {
      for (let i = 0; i < ws.length && !pos; i++) {
        if (usedCorners.has(i)) continue;
        const w = ws[i];
        const along = MARGIN + p.width / 2;
        const free = fit(w, p);
        if (free !== null && free <= along + 1) {
          usedCorners.add(i);
          occupy(w, along, p);
          // the adjacent wall (previous edge) loses the depth at its end
          const prev = ws[(i - 1 + ws.length) % ws.length];
          used.get(prev.index)!.push([prev.length - p.depth - MARGIN, prev.length, ...band(p)]);
          pos = placeOnWall(room, w, along, p.depth);
        }
      }
      pos ??= onWall(byFreeLength(), p);
    } else if (rule === "next-to-window") {
      const withWindow = ws.filter((w) => openingsOf(plan, room.id, w.index).some((o) => o.kind === "window"));
      pos = onWall([...withWindow, ...byFreeLength()], p);
    } else if (rule === "opposite-door") {
      const door = ws.find((w) => openingsOf(plan, room.id, w.index).some((o) => o.kind === "door"));
      const opposite = door ? [...ws].sort((a, b) => Math.abs(Math.cos(b.angle - door.angle) + 1) - Math.abs(Math.cos(a.angle - door.angle) + 1)) : [];
      pos = onWall([...opposite.reverse(), ...byFreeLength()], p);
    } else if (rule === "longest-wall") {
      pos = onWall(longest, p);
    } else {
      pos = onWall(byFreeLength(), p);
    }

    if (pos) out.push({ id: newId(), productSlug: p.slug, variant: entry.variant ?? p.variants[0]?.id, ...pos });
  }
  return out;
}
