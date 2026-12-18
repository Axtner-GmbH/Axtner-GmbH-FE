import type { Product } from "@/lib/data/types";
import { openingsOnWall, pointInPolygon, walls, type Pt } from "./geometry";
import type { Plan, Room } from "./schema";
import { interiorPoint, roomBox } from "./shapes";
import { blocksWalking, distanceTo, doorZones, footprint, walkable } from "./space";

/** Eye level in the 3D view (m). */
export const EYE = 1.6;

export type EyeShot = { from: Pt; to: Pt };

/** Boxes a person cannot stand in. */
const standing = (plan: Plan, room: Room, productMap: Map<string, Product>) =>
  plan.items.flatMap((it) => {
    const p = productMap.get(it.productSlug);
    return p && blocksWalking(p) && pointInPolygon([it.x, it.y], room.points as Pt[]) ? [{ it, p, box: footprint(it, p) }] : [];
  });

/**
 * Where a visitor would stand to take the room in: always inside the room, on free floor, looking towards the
 * side with the most to see. `fov` is the horizontal field of view in radians. Works for tiny and L-shaped rooms, because
 * every position is tested against the outline and the furniture, and only things in direct sight count.
 */
export function eyeShot(plan: Plan, room: Room, productMap: Map<string, Product>, fov: number): EyeShot {
  const pts = room.points as Pt[];
  const ws = walls(room);
  const b = roomBox(room);
  const boxes = standing(plan, room, productMap);
  const sees = (a: Pt, c: Pt) => {
    for (let t = 0.1; t < 0.95; t += 0.1) if (!pointInPolygon([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], pts)) return false;
    return true;
  };
  const things = [
    ...plan.items.flatMap((it) => {
      const p = productMap.get(it.productSlug);
      if (!p || p.mount === "ceiling" || p.shape === "rug" || !pointInPolygon([it.x, it.y], pts)) return [];
      const a = (it.rotation * Math.PI) / 180;
      return [{ at: [it.x, it.y] as Pt, front: [-Math.sin(a), Math.cos(a)] as Pt, size: Math.min(1.6, Math.max(p.width, 300) / 1000), weight: p.width > 500 || p.shape === "toilet" ? 1 : 0.4 }];
    }),
    ...ws.flatMap((w) =>
      openingsOnWall(plan, room, w)
        .filter((o) => o.kind === "window")
        .map((o) => ({ at: [w.a[0] + Math.cos(w.angle) * o.offset, w.a[1] + Math.sin(w.angle) * o.offset] as Pt, front: null, size: o.width / 1000, weight: 0.9 })),
    ),
  ];
  const hanging = plan.items.filter((it) => productMap.get(it.productSlug)?.shape === "lamp-pendant" && pointInPolygon([it.x, it.y], pts));
  const tall = boxes.filter(({ p }) => (p.elevation ?? 0) + p.height > 1300 && p.shape !== "shower");
  const step = Math.max(120, Math.min(400, Math.max(b.w, b.d) / 12));
  const inner = interiorPoint(room);
  // corners too tight for the usual distance: come closer to the walls rather than leave the room
  for (const gap of [280, 180, 90, 0]) {
    let best: EyeShot | null = null;
    let bestScore = -Infinity;
    for (let x = b.x + step / 2; x < b.x + b.w; x += step)
      for (let y = b.y + step / 2; y < b.y + b.d; y += step) {
        const p: Pt = [x, y];
        if (!pointInPolygon(p, pts) || ws.some((w) => distanceTo([w.a, w.b, w.b], p) < gap)) continue;
        if (boxes.some((o) => distanceTo(o.box, p) < gap * 0.7)) continue;
        const seen = things.filter((t) => sees(p, t.at)).map((t) => ({ ...t, v: [t.at[0] - x, t.at[1] - y] as Pt }));
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          const dir: Pt = [Math.cos(a), Math.sin(a)];
          // how far the view goes: not a nose against the wall
          let far = 200;
          while (far < 5000 && pointInPolygon([x + dir[0] * far, y + dir[1] * far], pts)) far += 200;
          let score = Math.min(far, 3600) / 1500;
          if (far < 1000) score -= 2;
          for (const t of seen) {
            const d = Math.hypot(t.v[0], t.v[1]) || 1;
            const off = Math.acos(Math.max(-1, Math.min(1, (t.v[0] * dir[0] + t.v[1] * dir[1]) / d)));
            if (off > fov / 2) continue;
            const facing = t.front ? -(t.front[0] * t.v[0] + t.front[1] * t.v[1]) / d : 1;
            // completely in the picture, seen from the front, not too close
            const half = Math.atan2(t.size * 500, d);
            const whole = off + half < fov / 2 ? 1 : 0.45;
            score += t.weight * whole * (0.6 + 0.5 * Math.max(0, facing)) * Math.min(1, d / 1200);
          }
          // a wardrobe or wall right in front of the eyes
          for (const t of tall) if (distanceTo(t.box, [x + dir[0] * 700, y + dir[1] * 700]) < 150) score -= 1.5;
          // a pendant lamp right in front of the view
          for (const l of hanging) {
            const d = Math.hypot(l.x - x, l.y - y) || 1;
            if (d < 2600 && ((l.x - x) * dir[0] + (l.y - y) * dir[1]) / d > Math.cos(fov / 2)) score -= 1.4 * (1 - d / 2600);
          }
          if (score > bestScore) [best, bestScore] = [{ from: p, to: [x + dir[0] * far, y + dir[1] * far] }, score];
        }
      }
    if (best) return best;
  }
  const c = ws.map((w): Pt => [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]).sort((p, q) => Math.hypot(q[0] - inner[0], q[1] - inner[1]) - Math.hypot(p[0] - inner[0], p[1] - inner[1]))[0];
  return { from: inner, to: c };
}

/* ───────── walking ───────── */

export type Barriers = {
  /** Wall faces and door jambs: x1, z1, x2, z2 in metres */
  segments: Float32Array;
  /** Furniture: centre x, z, cos, sin, half width, half depth in metres */
  boxes: Float32Array;
};

/** Half the width of a person (m): fits through every door from 60 cm. */
const BODY = 0.24;
const BODY_FURNITURE = 0.16;

/**
 * Everything a person bumps into in walk mode. Walls are open only where a door leads into another room; a front
 * door stays shut. Furniture counts only in rooms where every door stays reachable past it, so nobody gets trapped.
 */
export function barriers(plan: Plan, productMap: Map<string, Product>): Barriers {
  const seg: number[] = [];
  const add = (a: Pt, c: Pt) => seg.push(a[0] / 1000, a[1] / 1000, c[0] / 1000, c[1] / 1000);
  for (const room of plan.rooms)
    for (const w of walls(room)) {
      const d: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
      const at = (along: number): Pt => [w.a[0] + d[0] * along, w.a[1] + d[1] * along];
      let from = 0;
      for (const o of openingsOnWall(plan, room, w)) {
        const other = o.kind === "door" && leadsTo(plan, room, o.roomId, at(o.offset));
        if (!other) continue;
        const s = Math.max(from, o.offset - o.width / 2);
        const e = Math.min(w.length, o.offset + o.width / 2);
        if (e <= s) continue;
        if (s > from) add(at(from), at(s));
        // jambs: across the wall to the outline of the next room
        for (const edge of [s, e]) {
          const p = at(edge);
          const q = nearestOn(other, p);
          if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1) add(p, q);
        }
        from = e;
      }
      if (w.length > from) add(at(from), at(w.length));
    }
  const box: number[] = [];
  for (const room of plan.rooms) {
    const items = standing(plan, room, productMap).filter(({ p }) => p.shape !== "shower" && p.shape !== "shower-tray" && p.shape !== "chair");
    const doors = doorZones(plan, room);
    if (doors.length) {
      const walk = walkable(room, items.map((i) => i.box), doors[0].step, BODY * 1000);
      if (walk.share < 0.6 || !doors.every((x) => walk.reaches(x.step, 300))) continue;
    }
    for (const { it, p } of items) {
      const a = (it.rotation * Math.PI) / 180;
      box.push(it.x / 1000, it.y / 1000, Math.cos(a), Math.sin(a), p.width / 2000, p.depth / 2000);
    }
  }
  return { segments: new Float32Array(seg), boxes: new Float32Array(box) };
}

/** The room on the other side of a door at point `p` of this room's wall. */
function leadsTo(plan: Plan, room: Room, ownerId: string, p: Pt): Room | undefined {
  const near = plan.rooms.filter((r) => r.id !== room.id).map((r) => ({ r, d: pointInPolygon(p, r.points as Pt[]) ? 0 : Math.min(...walls(r).map((w) => distanceTo([w.a, w.b, w.b], p))) }));
  return near.filter((x) => x.d < 270).sort((a, b) => a.d - b.d || Number(b.r.id === ownerId) - Number(a.r.id === ownerId))[0]?.r;
}

function nearestOn(room: Room, p: Pt): Pt {
  let best: Pt = p;
  let bestD = Infinity;
  for (const w of walls(room)) {
    const dx = Math.cos(w.angle);
    const dy = Math.sin(w.angle);
    const t = Math.max(0, Math.min(w.length, (p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dy));
    const q: Pt = [w.a[0] + dx * t, w.a[1] + dy * t];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bestD) [best, bestD] = [q, d];
  }
  return best;
}

/** True when a person at this point (m) would touch something. */
export function insideSomething(b: Barriers, x: number, z: number) {
  const pos = { x, z };
  resolve(b, pos);
  return Math.hypot(pos.x - x, pos.z - z) > 0.001;
}

/** Moves a point (m) by dx, dz and slides it along whatever is in the way. Changes `pos`; allocates nothing. */
export function walkStep(b: Barriers, pos: { x: number; z: number }, dx: number, dz: number) {
  // small steps, so nobody jumps through a wall after a slow frame
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08));
  for (let i = 0; i < n; i++) {
    pos.x += dx / n;
    pos.z += dz / n;
    resolve(b, pos);
  }
}

function resolve({ segments: s, boxes: o }: Barriers, pos: { x: number; z: number }) {
  for (let round = 0; round < 3; round++) {
    let moved = false;
    for (let i = 0; i < o.length; i += 6) {
      const c = o[i + 2];
      const n = o[i + 3];
      const rx = pos.x - o[i];
      const rz = pos.z - o[i + 1];
      const lx = rx * c + rz * n;
      const lz = -rx * n + rz * c;
      const hx = o[i + 4] + BODY_FURNITURE;
      const hz = o[i + 5] + BODY_FURNITURE;
      if (Math.abs(lx) >= hx || Math.abs(lz) >= hz) continue;
      // out through the nearest side
      const px = hx - Math.abs(lx);
      const pz = hz - Math.abs(lz);
      const ox = px < pz ? Math.sign(lx || 1) * px : 0;
      const oz = px < pz ? 0 : Math.sign(lz || 1) * pz;
      pos.x += ox * c - oz * n;
      pos.z += ox * n + oz * c;
      moved = true;
    }
    // walls last: they always win
    for (let i = 0; i < s.length; i += 4) {
      const ex = s[i + 2] - s[i];
      const ez = s[i + 3] - s[i + 1];
      const t = Math.max(0, Math.min(1, ((pos.x - s[i]) * ex + (pos.z - s[i + 1]) * ez) / (ex * ex + ez * ez || 1)));
      const vx = pos.x - s[i] - ex * t;
      const vz = pos.z - s[i + 1] - ez * t;
      const d = Math.hypot(vx, vz);
      if (d >= BODY || d < 1e-6) continue;
      pos.x += (vx / d) * (BODY - d);
      pos.z += (vz / d) * (BODY - d);
      moved = true;
    }
    if (!moved) return;
  }
}
