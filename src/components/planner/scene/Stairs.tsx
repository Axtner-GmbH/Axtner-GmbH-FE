"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { floorView, isStairs, isWell, SLAB } from "@/lib/planner/floors";
import { footprint } from "@/lib/planner/space";
import { pointInPolygon, type Pt } from "@/lib/planner/geometry";
import type { PlanItem, Room } from "@/lib/planner/schema";
import { STAIRS } from "@/lib/planner/floors";
import { usePlanner } from "@/lib/planner/store";
import { plainMaterial } from "@/lib/three/surfaces";

const TREAD = new THREE.MeshPhysicalMaterial({ color: "#b88a5a", roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.5 });
const BODY = plainMaterial("#f3f1ec", 0.8);
const SHAFT = new THREE.MeshStandardMaterial({ color: "#f3f1ec", roughness: 0.9, side: THREE.BackSide });
const RAIL = new THREE.MeshStandardMaterial({ color: "#2b2926", metalness: 0.4, roughness: 0.45 });
const SEL = new THREE.LineBasicMaterial({ color: "#cb241e", depthTest: false, transparent: true });
const noHit = () => null;

/** Step boxes: centre x/z, size x/z and top edge in metres. Start = left front, as in the 2D drawing. */
function steps(w: number, d: number, rise: number, turned: boolean) {
  const n = Math.max(3, Math.round(rise / 0.183));
  const h = rise / n;
  if (!turned) return Array.from({ length: n }, (_, i) => ({ x: -w / 2 + (w / n) * (i + 0.5), z: 0, sx: w / n, sz: d, y: h * (i + 1), h }));
  const run = w - d / 2;
  const up = Math.floor((n - 1) / 2);
  const back = n - 1 - up;
  return [
    ...Array.from({ length: up }, (_, i) => ({ x: -w / 2 + (run / up) * (i + 0.5), z: d / 4, sx: run / up, sz: d / 2 - 0.02, y: h * (i + 1), h })),
    { x: w / 2 - d / 4, z: 0, sx: d / 2, sz: d, y: h * (up + 1), h },
    ...Array.from({ length: back }, (_, i) => ({ x: w / 2 - d / 2 - (run / back) * (i + 0.5), z: -d / 4, sx: run / back, sz: d / 2 - 0.02, y: h * (up + 2 + i), h })),
  ];
}

/** A staircase climbing `rise` metres: wooden treads on a closed white body. */
export function StairModel({ kind, rise, selected }: { kind: string; rise: number; selected?: boolean }) {
  const p = STAIRS.find((s) => s.slug === kind)!;
  const w = p.width / 1000;
  const d = p.depth / 1000;
  const list = useMemo(() => steps(w, d, rise, kind !== "treppe-gerade"), [w, d, rise, kind]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, rise, d)), [w, rise, d]);
  useEffect(() => () => edges.dispose(), [edges]);
  return (
    <group>
      {list.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.y - 0.02, 0]} material={TREAD} castShadow receiveShadow>
            <boxGeometry args={[s.sx + 0.025, 0.04, s.sz]} />
          </mesh>
          {/* the body follows the steps from below, so the space under the stairs stays visible */}
          <mesh position={[0, s.y - 0.04 - Math.min(s.y - 0.04, 0.26) / 2, 0]} material={BODY} castShadow receiveShadow>
            <boxGeometry args={[s.sx, Math.max(0.01, Math.min(s.y - 0.04, 0.26)), s.sz - 0.02]} />
          </mesh>
        </group>
      ))}
      {selected && <lineSegments geometry={edges} position={[0, rise / 2, 0]} material={SEL} raycast={noHit} />}
    </group>
  );
}

/** Upper storey: the opening in the floor with the stairs coming up, a railing on the open sides. */
export function StairWell({ item }: { item: PlanItem }) {
  const below = usePlanner((s) => (s.plan && s.level > 0 ? floorView(s.plan, s.level - 1) : null));
  const kind = item.productSlug.replace("treppenloch-", "treppe-");
  const p = STAIRS.find((s) => s.slug === kind);
  if (!p) return null;
  const room = below?.rooms.find((r) => pointInPolygon([item.x, item.y], r.points as Pt[]));
  const rise = ((room?.height ?? 2500) + SLAB) / 1000;
  const w = p.width / 1000;
  const d = p.depth / 1000;
  const turned = kind !== "treppe-gerade";
  const rails: { x: number; z: number; sx: number; sz: number }[] = [
    { x: 0, z: d / 2, sx: w, sz: 0.04 },
    ...(turned ? [{ x: -w / 2, z: d / 4, sx: 0.04, sz: d / 2 }] : [{ x: -w / 2, z: 0, sx: 0.04, sz: d }]),
  ];
  return (
    <group>
      <group position={[0, -rise, 0]}>
        <StairModel kind={kind} rise={rise} />
        <mesh position={[0, rise / 2 - 0.01, 0]} material={SHAFT} receiveShadow raycast={noHit}>
          <boxGeometry args={[w - 0.01, rise - 0.03, d - 0.01]} />
        </mesh>
      </group>
      {rails.map((r, i) => (
        <group key={i} position={[r.x, 0, r.z]}>
          <mesh position={[0, 0.92, 0]} material={RAIL} castShadow>
            <boxGeometry args={[r.sx, 0.04, r.sz]} />
          </mesh>
          {Array.from({ length: Math.ceil(Math.max(r.sx, r.sz) / 0.12) + 1 }, (_, k, n = Math.ceil(Math.max(r.sx, r.sz) / 0.12)) => {
            const at = (k / n - 0.5) * (Math.max(r.sx, r.sz) - 0.02);
            return (
              <mesh key={k} position={r.sx > r.sz ? [at, 0.46, 0] : [0, 0.46, at]} material={RAIL}>
                <boxGeometry args={[0.014, 0.9, 0.014]} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/** Lower storey: the shaft above the ceiling opening. */
export function StairShaft({ kind, roomH }: { kind: string; roomH: number }) {
  const p = STAIRS.find((s) => s.slug === kind)!;
  return (
    <mesh position={[0, roomH + 0.75, 0]} material={SHAFT} raycast={noHit}>
      <boxGeometry args={[p.width / 1000 - 0.02, 1.5, p.depth / 1000 - 0.02]} />
    </mesh>
  );
}

/** Outline of the stair openings inside a room, for the ceiling (`stairs`) or the floor (`well`). Plan millimetres. */
export function stairHoles(room: Room, items: PlanItem[], part: "stairs" | "well"): Pt[][] {
  return items.flatMap((it) => {
    if (!(part === "stairs" ? isStairs(it.productSlug) : isWell(it.productSlug))) return [];
    const p = STAIRS.find((s) => s.slug === it.productSlug.replace("treppenloch-", "treppe-"));
    const box = p && footprint(it, { width: p.width - 24, depth: p.depth - 24 });
    // only openings that lie completely in the room: a cut across the outline would tear the surface
    return box && box.every((c) => pointInPolygon(c, room.points as Pt[])) ? [box] : [];
  });
}
