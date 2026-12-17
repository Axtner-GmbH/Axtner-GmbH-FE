"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { inwardNormal, openingsOnWall, walls, type Wall } from "@/lib/planner/geometry";
import { opensInto } from "@/lib/planner/doors";
import { materialOf, parseCovering } from "@/lib/planner/covering";
import { convexCorner, fitOpening, OPENING_DEFAULT, wallMaterialOf, wallSegments } from "@/lib/planner/rooms";
import type { Opening, Plan, Room } from "@/lib/planner/schema";
import { roomBox } from "@/lib/planner/shapes";
import { usePlanner } from "@/lib/planner/store";
import { plainMaterial, shadowOnly, surfaceOf } from "@/lib/three/surfaces";
import { onPhoto, photoCount } from "@/lib/tiles/photo";
import { Decal3D } from "./Decal3D";
import { exteriorMaterial } from "./exterior";
import { stairHoles } from "./Stairs";
import { cut, focusTarget, isHidden, parts, setHidden, type CameraMode } from "./shared";

const OUTSIDE = plainMaterial("#e7e3db");
const REVEAL = plainMaterial("#f3f1ec", 0.7);
const CUT = plainMaterial("#57534c", 0.9);
const CEILING = plainMaterial("#f7f5f1", 0.95);
const FRAME = new THREE.MeshPhysicalMaterial({ color: "#eceae5", roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.3 });
const HANDLE = new THREE.MeshStandardMaterial({ color: "#c9cbcc", metalness: 1, roughness: 0.28 });
const SILL = new THREE.MeshPhysicalMaterial({ color: "#ece8e1", roughness: 0.25, clearcoat: 0.4 });
const GLASS = new THREE.MeshPhysicalMaterial({ color: "#dfeef2", transparent: true, opacity: 0.22, roughness: 0.02, depthWrite: false });
const PICK = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const GHOST = new THREE.MeshBasicMaterial({ color: "#cb241e", transparent: true, opacity: 0.35, depthWrite: false });
const MARK = new THREE.LineBasicMaterial({ color: "#cb241e", depthTest: false, transparent: true });

function useSurface(id: string) {
  const materials = usePlanner((s) => s.catalog.materials);
  // a tile's outline can come from its photo: its repeat is known only once that has loaded
  useSyncExternalStore(onPhoto, photoCount, photoCount);
  const { pattern, grout } = parseCovering(id);
  const m = materialOf(materials, id) ?? materials.find((x) => !x.hidden);
  return { ...surfaceOf(m, pattern, grout), painted: !m || m.type === "paint" || m.type === "wallpaper" };
}

/** True for a click, false for the end of a camera drag. */
const isClick = (e: ThreeEvent<MouseEvent>) => e.delta < 5;

/* ───────── floor and ceiling ───────── */
const point2 = ([x, y]: readonly [number, number] | number[]) => new THREE.Vector2(x / 1000, -y / 1000);
/** Room outline with the stair openings cut out (`holes` as JSON, so dragging furniture does not rebuild the surface). */
const outline = (room: Room, holes: string) => {
  const s = new THREE.Shape(room.points.map(point2));
  s.holes = (JSON.parse(holes) as number[][][]).map((h) => new THREE.Path(h.map(point2)));
  return s;
};

function Floor({ room, plan }: { room: Room; plan: Plan }) {
  const holes = JSON.stringify(stairHoles(room, plan.items, "well"));
  const { material, size, rotation } = useSurface(room.floorMaterial);
  const geo = useMemo(() => {
    const g = new THREE.ShapeGeometry(outline(room, holes));
    g.rotateX(-Math.PI / 2);
    // tiles laid from the room's corner, in real size
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const minX = Math.min(...room.points.map((p) => p[0])) / 1000;
    const minZ = Math.min(...room.points.map((p) => p[1])) / 1000;
    const c = Math.cos(rotation);
    const s = Math.sin(rotation);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) - minX;
      const z = pos.getZ(i) - minZ;
      uv.setXY(i, (x * c - z * s) / size[0], (x * s + z * c) / size[1]);
    }
    return g;
  }, [room.points, holes, size, rotation]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh
      geometry={geo}
      material={material}
      receiveShadow
      onClick={(e) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        if (!usePlanner.getState().placing) usePlanner.getState().select({ kind: "room", id: room.id });
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        focusTarget.current = new THREE.Vector3(e.point.x, 1.1, e.point.z);
      }}
    />
  );
}

function Ceiling({ room, plan, mode }: { room: Room; plan: Plan; mode: CameraMode }) {
  const holes = JSON.stringify(stairHoles(room, plan.items, "stairs"));
  const ref = useRef<THREE.Group>(null);
  const key = `c-${room.id}`;
  const H = room.height / 1000;
  const box = roomBox(room);
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(outline(room, holes), { depth: 0.04, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [room.points, holes]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geo.dispose(), [geo]);
  useLayoutEffect(() => {
    if (ref.current) parts.set(key, { solid: ref.current, hidden: false });
    return () => void parts.delete(key);
  }, [key]);
  useFrame(({ camera }) => setHidden(key, camera.position.y > H - 0.05), -0.9);
  return (
    <group ref={ref} visible={mode !== "dollhouse"}>
      <mesh geometry={geo} position={[0, H, 0]} material={CEILING} castShadow receiveShadow raycast={() => null} />
      {/* the roof: keeps the sun from shining through the joint between wall and ceiling */}
      <mesh position={[(box.x + box.w / 2) / 1000, H + 0.1, (box.y + box.d / 2) / 1000]} material={shadowOnly} castShadow raycast={() => null}>
        <boxGeometry args={[box.w / 1000 + 0.24, 0.12, box.d / 1000 + 0.24]} />
      </mesh>
    </group>
  );
}

/* ───────── windows and doors ───────── */
function Bar({ size, pos, mat = FRAME, shadow = true }: { size: [number, number, number]; pos: [number, number, number]; mat?: THREE.Material; shadow?: boolean }) {
  return (
    <mesh position={pos} material={mat} castShadow={shadow} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** Frame, sashes, handle, pane with a view outside, and an inner sill. z > 0 points into the room. */
function Window({ w, h, out, mode, evening }: { w: number; h: number; out: number; mode: CameraMode; evening: boolean }) {
  const f = 0.055;
  const z = -out * 0.6;
  const sashes = w > 1.15 ? 2 : 1;
  const sw = (w - f * 2) / sashes;
  return (
    <group position={[0, 0, z]}>
      <Bar size={[w, f, 0.07]} pos={[0, f / 2, 0]} />
      <Bar size={[w, f, 0.07]} pos={[0, h - f / 2, 0]} />
      <Bar size={[f, h, 0.07]} pos={[-w / 2 + f / 2, h / 2, 0]} />
      <Bar size={[f, h, 0.07]} pos={[w / 2 - f / 2, h / 2, 0]} />
      {Array.from({ length: sashes }, (_, i) => {
        const x = -w / 2 + f + sw * (i + 0.5);
        const s = 0.05;
        const side = i === 0 ? 1 : -1;
        return (
          <group key={i} position={[x, 0, 0.022]}>
            <Bar size={[sw - 0.004, s, 0.06]} pos={[0, f + s / 2, 0]} />
            <Bar size={[sw - 0.004, s, 0.06]} pos={[0, h - f - s / 2, 0]} />
            <Bar size={[s, h - f * 2, 0.06]} pos={[-sw / 2 + s / 2, h / 2, 0]} />
            <Bar size={[s, h - f * 2, 0.06]} pos={[sw / 2 - s / 2, h / 2, 0]} />
            <Bar size={[0.026, 0.062, 0.008]} pos={[side * (sw / 2 - s / 2), h * 0.46, 0.034]} mat={HANDLE} shadow={false} />
            <Bar size={[0.016, 0.13, 0.014]} pos={[side * (sw / 2 - s / 2), h * 0.46 - 0.055, 0.052]} mat={HANDLE} shadow={false} />
          </group>
        );
      })}
      <mesh position={[0, h / 2, 0]} material={mode === "dollhouse" ? GLASS : exteriorMaterial(evening)} raycast={() => null}>
        <planeGeometry args={[w - f, h - f]} />
      </mesh>
      {/* inner sill on the wall, with a small overhang */}
      <mesh position={[0, -0.0, out * 0.3 + 0.03]} material={SILL} castShadow receiveShadow>
        <boxGeometry args={[w + 0.06, 0.025, out * 0.6 + 0.06]} />
      </mesh>
    </group>
  );
}

const lever = (() => {
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0.045), new THREE.Vector3(0.012, 0, 0.055), new THREE.Vector3(0.12, 0, 0.055)], false, "catmullrom", 0.15);
  return new THREE.TubeGeometry(c, 32, 0.009, 12);
})();

/**
 * Door with casing on this side; a leaf between two rooms swings open when you walk up to it, and the selected door
 * stands open to show its direction. `left`: hinges on the left seen from this room; `toward`: opens into this room.
 */
function Door({ w, h, out, shared, leaf, mode, left, toward, open }: { w: number; h: number; out: number; shared: boolean; leaf: boolean; mode: CameraMode; left: boolean; toward: boolean; open: boolean }) {
  const k = left ? 1 : -1;
  const turn = -k * (toward ? 1 : -1);
  const hinge = useRef<THREE.Group>(null);
  const angle = useRef(0);
  const at = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, invalidate }, dt) => {
    const g = hinge.current;
    if (!g) return;
    g.parent!.getWorldPosition(at);
    // a front door stays shut: there is nothing planned behind it
    const dist = Math.hypot(at.x - camera.position.x, at.z - camera.position.z);
    const near = mode === "walk" && shared && dist < 1.5;
    // the selected door never swings into the face of someone standing right in front of it
    const show = open && mode !== "walk" && !(toward && mode === "orbit" && dist < w + 0.8);
    const goal = turn * (near ? 1.45 : show ? 1.15 : 0);
    if (Math.abs(goal - angle.current) < 0.002) return;
    angle.current += (goal - angle.current) * Math.min(1, Math.min(dt, 0.05) * 5);
    g.rotation.y = angle.current;
    invalidate();
  });
  const z = shared ? -out : -out / 2;
  const casing = 0.065;
  const lw = w - 0.03;
  return (
    <group>
      {/* lining + casing */}
      <Bar size={[0.015, h, out + 0.01]} pos={[-w / 2 + 0.0075, h / 2, -out / 2]} />
      <Bar size={[0.015, h, out + 0.01]} pos={[w / 2 - 0.0075, h / 2, -out / 2]} />
      <Bar size={[w, 0.015, out + 0.01]} pos={[0, h - 0.0075, -out / 2]} />
      <Bar size={[casing, h + casing, 0.014]} pos={[-w / 2 - casing / 2 + 0.01, (h + casing) / 2, 0.007]} />
      <Bar size={[casing, h + casing, 0.014]} pos={[w / 2 + casing / 2 - 0.01, (h + casing) / 2, 0.007]} />
      <Bar size={[w + casing * 2 - 0.02, casing, 0.014]} pos={[0, h + casing / 2 - 0.01 + 0.005, 0.0075]} />
      {/* threshold */}
      <Bar size={[w, 0.006, out + 0.002]} pos={[0, 0, -out / 2]} mat={CUT} shadow={false} />
      {leaf && (
        <group position={[0, 0, z]}>
          <group ref={hinge} position={[(-k * lw) / 2, 0, 0]}>
            <Bar size={[lw, h - 0.025, 0.04]} pos={[(k * lw) / 2, (h - 0.025) / 2 + 0.008, 0]} />
            {[1, -1].map((s) => (
              <group key={s} position={[k * (lw - 0.07), 1.04, 0.02 * s]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[-s * k, 1, 1]}>
                <mesh geometry={lever} material={HANDLE} castShadow />
                <mesh rotation={[Math.PI / 2, 0, 0]} material={HANDLE}>
                  <cylinderGeometry args={[0.026, 0.026, 0.01, 28]} />
                </mesh>
                <mesh position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]} material={HANDLE}>
                  <cylinderGeometry args={[0.024, 0.024, 0.008, 28]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}

/* ───────── walls ───────── */
/**
 * Box with UVs in texture repeats measured from the wall's origin (x along the wall, y up from the floor),
 * so every piece of a wall continues the same joint grid.
 */
function wallBox(w: number, h: number, d: number, cx: number, cy: number, size: [number, number], rotation: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const { position: pos, uv } = g.attributes;
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cx;
    const y = pos.getY(i) + cy;
    uv.setXY(i, (x * c - y * s) / size[0], (x * s + y * c) / size[1]);
  }
  return g;
}

type Ghost = { room: string; wall: number; offset: number } | null;

function WallView({ plan, room, w, mode, evening, ghost, setGhost }: { plan: Plan; room: Room; w: Wall; mode: CameraMode; evening: boolean; ghost: Ghost; setGhost: (g: Ghost) => void }) {
  const key = `${room.id}-${w.index}`;
  const solid = useRef<THREE.Group>(null);
  const extra = useRef<THREE.Group>(null);
  const { material, size, rotation, painted } = useSurface(wallMaterialOf(room, w.index));
  const selection = usePlanner((s) => s.selection);
  const placing = usePlanner((s) => s.placing);
  const getThree = useThree((s) => s.get);
  const n = inwardNormal(room, w);
  // group frame: x along the wall, y up, z into the room
  const flip = Math.sign(-Math.sin(w.angle) * n[0] + Math.cos(w.angle) * n[1]) || 1;
  const H = room.height / 1000;
  const len = w.length / 1000;

  const { pieces, ops, shared } = useMemo(() => {
    const segs = wallSegments(plan, room, w);
    const ops = openingsOnWall(plan, room, w);
    const count = room.points.length;
    const pieces: { s: number; e: number; b: number; t: number; out: number; inn: number }[] = [];
    segs.forEach((g, i) => {
      // outer faces run on around outward corners, so wall tops meet without a notch
      const s0 = i === 0 && convexCorner(room, w.index) ? g.from - g.out : g.from;
      const e0 = i === segs.length - 1 && convexCorner(room, (w.index + 1) % count) ? g.to + g.out : g.to;
      const add = (s: number, e: number, b: number, t: number) => e - s > 0.5 && t - b > 0.5 && pieces.push({ s: s / 1000, e: e / 1000, b: b / 1000, t: t / 1000, out: g.out / 1000, inn: g.inn / 1000 });
      let cursor = s0;
      for (const o of ops) {
        const s = Math.max(s0, o.offset - o.width / 2);
        const e = Math.min(e0, o.offset + o.width / 2);
        if (e <= s) continue;
        add(cursor, s, 0, room.height);
        add(s, e, 0, o.sill);
        add(s, e, o.sill + o.height, room.height);
        cursor = Math.max(cursor, e);
      }
      add(cursor, e0, 0, room.height);
    });
    const sharedLen = segs.reduce((a, g) => a + (g.shared ? g.to - g.from : 0), 0);
    return {
      pieces,
      shared: sharedLen > w.length / 2,
      ops: ops.map((o) => {
        const g = segs.find((x) => o.offset >= x.from && o.offset <= x.to) ?? segs[0];
        return { o, out: Math.max(g.out / 1000, 0.03), shared: g.shared };
      }),
    };
  }, [plan.rooms, plan.openings, room, w]); // eslint-disable-line react-hooks/exhaustive-deps

  const geos = useMemo(() => pieces.map((p) => wallBox(p.e - p.s, p.t - p.b, p.out + p.inn, (p.s + p.e) / 2, (p.b + p.t) / 2, size, rotation)), [pieces, size, rotation]);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  // box faces: +x −x +y −y +z −z
  const mats = useMemo(() => (flip > 0 ? [REVEAL, REVEAL, CUT, REVEAL, material, OUTSIDE] : [REVEAL, REVEAL, CUT, REVEAL, OUTSIDE, material]), [material, flip]);
  const matsLow = useMemo(() => mats.map((m, i) => (i === 2 ? REVEAL : m)), [mats]);

  useLayoutEffect(() => {
    if (solid.current) parts.set(key, { solid: solid.current, extra: extra.current ?? undefined, hidden: false });
    return () => void parts.delete(key);
  }, [key]);
  useFrame(({ camera }) => {
    const away = (camera.position.x - w.a[0] / 1000) * -n[0] + (camera.position.z - w.a[1] / 1000) * -n[1]; // metres outside this wall
    setHidden(key, mode === "walk" ? false : mode === "dollhouse" ? !shared && away > 0.2 : away > -0.04);
  }, -0.9);

  /** Distance along the wall (mm) of a point in the scene. */
  const alongOf = (p: THREE.Vector3) => (p.x * 1000 - w.a[0]) * Math.cos(w.angle) + (p.z * 1000 - w.a[1]) * Math.sin(w.angle);
  const moving = placing?.moveId ? plan.openings.find((o) => o.id === placing.moveId) : undefined;
  const ghostSize = placing && (moving ?? OPENING_DEFAULT[placing.kind]);

  const hover = (e: ThreeEvent<PointerEvent>) => {
    if (!placing || !ghostSize || isHidden(key)) return;
    e.stopPropagation();
    const width = Math.min(ghostSize.width, w.length - 100);
    const offset = fitOpening(plan, room, w, width, alongOf(e.point), placing.moveId);
    if (offset === null) return setGhost(null);
    if (ghost?.room !== room.id || ghost.wall !== w.index || ghost.offset !== offset) setGhost({ room: room.id, wall: w.index, offset });
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!isClick(e) || isHidden(key)) return;
    e.stopPropagation();
    const s = usePlanner.getState();
    if (!placing || !ghostSize) return s.select({ kind: "wall", id: room.id, wall: w.index });
    const width = Math.min(ghostSize.width, w.length - 100);
    const offset = width >= 300 ? fitOpening(plan, room, w, width, alongOf(e.point), placing.moveId) : null;
    if (offset === null) return;
    if (placing.moveId) {
      s.updateOpening(placing.moveId, { roomId: room.id, wall: w.index, offset, width });
      s.select({ kind: "opening", id: placing.moveId });
    } else s.addOpening({ roomId: room.id, wall: w.index, kind: placing.kind, offset, width, height: ghostSize.height, sill: ghostSize.sill });
    s.setPlacing(null);
    setGhost(null);
  };

  /* drag an existing door or window along its wall */
  const drag = useRef<{ id: string; pointer: number; grab: number; moved: boolean } | null>(null);
  const plane = useMemo(() => new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(n[0], 0, n[1]), new THREE.Vector3(w.a[0] / 1000, 0, w.a[1] / 1000)), [n[0], n[1], w.a]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = useMemo(() => new THREE.Vector3(), []);
  const setOrbit = (on: boolean) => {
    const c = getThree().controls as OrbitControlsImpl | null;
    if (c) c.enabled = on;
  };
  const endDrag = (e: ThreeEvent<PointerEvent>) => {
    if (drag.current?.pointer !== e.pointerId) return;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    drag.current = null;
    setOrbit(true);
  };
  const openingEvents = (o: Opening) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (placing || isHidden(key)) return;
      e.stopPropagation();
      document.body.style.cursor = "ew-resize";
    },
    onPointerOut: () => void (document.body.style.cursor = ""),
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      if (e.button !== 0 || placing || isHidden(key) || !e.ray.intersectPlane(plane, hit)) return;
      e.stopPropagation();
      if (mode === "walk") return;
      usePlanner.getState().select({ kind: "opening", id: o.id });
      if ( usePlanner.getState().presenting) return;
      (e.target as Element).setPointerCapture(e.pointerId);
      drag.current = { id: o.id, pointer: e.pointerId, grab: alongOf(hit) - o.offset, moved: false };
      setOrbit(false);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const d = drag.current;
      if (!d || d.id !== o.id || d.pointer !== e.pointerId || !e.ray.intersectPlane(plane, hit)) return;
      e.stopPropagation();
      const along = alongOf(hit) - d.grab;
      if (!d.moved) {
        if (Math.abs(along - o.offset) < 25) return;
        d.moved = true;
        usePlanner.getState().beginGesture();
      }
      const offset = fitOpening(plan, room, w, o.width, along, o.id);
      if (offset === null || offset === o.offset) return;
      // a door seen from the other room belongs to that room's wall: shift it by the same distance there
      const own = plan.openings.find((x) => x.id === o.id)!;
      const ownRoom = plan.rooms.find((r) => r.id === own.roomId)!;
      const same = Math.cos(walls(ownRoom)[own.wall].angle - w.angle) > 0 ? 1 : -1;
      const step = (offset - o.offset) * same;
      usePlanner.getState().live((p) => ({ ...p, openings: p.openings.map((x) => (x.id === o.id ? { ...x, offset: x.offset + step } : x)) }));
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (placing || isHidden(key)) return;
      e.stopPropagation();
      if (mode === "walk" && isClick(e)) usePlanner.getState().select({ kind: "opening", id: o.id });
    },
  });

  const selected = selection?.kind === "wall" && selection.id === room.id && selection.wall === w.index;
  const frame = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(len - 0.02, H - 0.02)), [len, H]);
  const showGhost = ghost?.room === room.id && ghost.wall === w.index && ghostSize;

  return (
    <group position={[w.a[0] / 1000, 0, w.a[1] / 1000]} rotation={[0, -w.angle, 0]}>
      <group ref={solid} onClick={click} onPointerMove={hover}>
        {pieces.map((p, i) => (
          <mesh key={`${i}-${pieces.length}`} geometry={geos[i]} position={[(p.s + p.e) / 2, (p.b + p.t) / 2, (flip * (p.inn - p.out)) / 2]} material={p.t < H - 0.001 ? matsLow : mats} castShadow receiveShadow />
        ))}
      </group>
      <group ref={extra}>
        {painted &&
          pieces
            .filter((p) => p.b === 0)
            .map((p, i) => (
              <mesh key={`f${i}`} position={[(Math.max(0, p.s) + Math.min(len, p.e)) / 2, 0.035, flip * (p.inn + 0.007)]} material={FRAME} receiveShadow raycast={() => null}>
                <boxGeometry args={[Math.max(0.001, Math.min(len, p.e) - Math.max(0, p.s)), 0.07, 0.014]} />
              </mesh>
            ))}
        {ops.map(({ o, out, shared: sh }) => {
          const ow = o.width / 1000;
          const oh = o.height / 1000;
          const isSel = selection?.kind === "opening" && selection.id === o.id;
          const owner = plan.rooms.find((r) => r.id === o.roomId);
          const along = !owner || Math.cos(walls(owner)[o.wall].angle - w.angle) > 0;
          const left = ((o.hinge !== "end") === along) === flip > 0;
          return (
            <group key={o.id} position={[o.offset / 1000, o.sill / 1000, 0]} rotation={[0, flip > 0 ? 0 : Math.PI, 0]}>
              {o.kind === "window" ? <Window w={ow} h={oh} out={out} mode={mode} evening={evening} /> : <Door w={ow} h={oh} out={out} shared={sh} leaf={mode === "orbit" || o.roomId === room.id} mode={mode} left={left} toward={opensInto(o, room)} open={isSel} />}
              <mesh position={[0, oh / 2, -out / 2 + 0.03]} material={PICK} {...openingEvents(o)}>
                <boxGeometry args={[ow, oh, out + 0.08]} />
              </mesh>
              {isSel && <Marker w={ow + 0.04} h={oh + 0.04} y={oh / 2} />}
            </group>
          );
        })}
        {plan.decals
          .filter((d) => d.roomId === room.id && d.wall === w.index)
          .map((d) => (
            <Decal3D key={d.id} plan={plan} room={room} decal={d} wallKey={key} plane={plane} alongOf={alongOf} flip={flip} face={pieces.find((p) => d.offset / 1000 >= p.s && d.offset / 1000 <= p.e)?.inn ?? 0} mode={mode} />
          ))}
        {showGhost && (
          <mesh position={[ghost.offset / 1000, (ghostSize.sill + ghostSize.height / 2) / 1000, 0]} material={GHOST} raycast={() => null}>
            <boxGeometry args={[Math.min(ghostSize.width, w.length - 100) / 1000, ghostSize.height / 1000, 0.1]} />
          </mesh>
        )}
        {selected && <lineSegments geometry={frame} position={[len / 2, H / 2, flip * 0.02]} material={MARK} raycast={() => null} />}
      </group>
    </group>
  );
}

function Marker({ w, h, y }: { w: number; h: number; y: number }) {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), [w, h]);
  return <lineSegments geometry={geo} position={[0, y, 0.03]} material={MARK} raycast={() => null} />;
}

/** All rooms. At eye level only the room you look at is drawn; doors to the others are closed anyway. */
export function Rooms({ plan, mode, viewRoom }: { plan: Plan; mode: CameraMode; viewRoom: string | undefined }) {
  const [ghost, setGhost] = useState<Ghost>(null);
  const evening = plan.lighting === "abend";
  useFrame(() => void (cut.shadows = mode !== "dollhouse"), -0.95);
  return (
    <>
      {plan.rooms
        .filter((r) => mode !== "orbit" || r.id === viewRoom)
        .map((r) => (
          <group key={r.id}>
            <Floor room={r} plan={plan} />
            <Ceiling room={r} plan={plan} mode={mode} />
            {walls(r).map((w) => (
              <WallView key={w.index} plan={plan} room={r} w={w} mode={mode} evening={evening} ghost={ghost} setGhost={setGhost} />
            ))}
          </group>
        ))}
    </>
  );
}

