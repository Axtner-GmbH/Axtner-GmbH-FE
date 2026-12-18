"use client";

import { RoundedBox, useGLTF } from "@react-three/drei";
import { Component, createContext, Suspense, useContext, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import type { PrimitiveShape } from "@/lib/data/types";
import { PlanarMirror } from "./PlanarMirror";
import { artPrint, fabricWeave, isWoody, rng, stoneSpeckle, woodGrain } from "@/lib/three/materials";

/**
 * Detailed procedural 3D models for the planner and product pages.
 * Own geometry only (no copied manufacturer models – brief hard rule): lofted ceramic bodies, bent chrome pipes,
 * glass, wood grain and fabric. Dimensions in metres; origin = centre of the footprint at the bottom; front = +z.
 * If a product has a real GLB file (manufacturer BIM download imported to /public/models), it replaces the procedural model.
 */
export type ModelProps = {
  shape: PrimitiveShape;
  w: number;
  d: number;
  h: number;
  color: string;
  selected?: boolean;
  hovered?: boolean;
  /** Optional real model (GLB). Scaled to fit w × h × d. */
  glb?: string;
  /** Stable number so decor (plant leaves, art) differs per item */
  seed?: number;
  /** Finish of the taps that belong to the product (washbasin, shower, bathtub); chrome when left out */
  metal?: string;
};
/** Tap finish for all metal parts of the product that have no colour of their own. */
const Finish = createContext<string | undefined>(undefined);

/** Draco decoder folder; the Frappe Desk preview serves it from the app assets and sets window.__AXTNER_DRACO__. */
const DRACO_PATH: string = (typeof window !== "undefined" && (window as unknown as { __AXTNER_DRACO__?: string }).__AXTNER_DRACO__) || "/draco/";

const CERAMIC_WHITE = "#f7f6f3";
const CHROME = "#e6e8ea";
const DARK = "#26231f";
const LINEN = "#efebe4";

/** Glass and glows let clicks pass through, so you can pick items behind a shower wall. */
const noHit = () => null;

/* ───────── materials ───────── */
function Ceramic({ color = CERAMIC_WHITE }: { color?: string }) {
  const dark = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l < 0.3;
  return <meshPhysicalMaterial color={color} roughness={dark ? 0.35 : 0.12} clearcoat={dark ? 0.2 : 1} clearcoatRoughness={0.06} />;
}
function Metal({ color: own }: { color?: string }) {
  const finish = useContext(Finish);
  const color = own ?? finish ?? CHROME;
  const dark = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l < 0.25;
  return <meshStandardMaterial color={color} metalness={dark ? 0.4 : 1} roughness={dark ? 0.45 : 0.12} />;
}
function Glass() {
  return <meshPhysicalMaterial color="#cfe4e2" transparent opacity={0.07} roughness={0.02} metalness={0} clearcoat={1} depthWrite={false} />;
}
/** Furniture surface: wood grain for timber colours, satin lacquer otherwise. */
function Surface({ color, rough }: { color: string; rough?: number }) {
  if (isWoody(color)) return <meshStandardMaterial color={color} map={woodGrain()} roughness={rough ?? 0.55} />;
  return <meshPhysicalMaterial color={color} roughness={rough ?? 0.38} clearcoat={0.3} clearcoatRoughness={0.4} />;
}
function Fabric({ color }: { color: string }) {
  return <meshStandardMaterial color={color} map={fabricWeave()} roughness={1} />;
}
function Stone({ color = "#d9d4cb" }: { color?: string }) {
  return <meshPhysicalMaterial color={color} map={stoneSpeckle()} roughness={0.28} clearcoat={0.4} />;
}
function Glow({ color = "#fff1d6", intensity = 2.2 }: { color?: string; intensity?: number }) {
  return <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={intensity} toneMapped={false} />;
}

/* ───────── geometry helpers ───────── */
type Ring = { k?: number; o?: number; y: number };

/** Superellipse point: n=2 ellipse, n≈4 rounded rectangle. */
function superPt(t: number, a: number, b: number, n: number): [number, number] {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)];
}

/**
 * Lofts a list of superellipse rings into one smooth surface (outer wall → rim → inner bowl).
 * Ring size = base half-size × k + o (o in metres keeps wall thickness constant).
 */
function loft(rings: Ring[], A: number, B: number, n: number, opts: { cz?: number; capFirst?: boolean; capLast?: boolean; seg?: number } = {}) {
  const S = opts.seg ?? 64;
  const cz = opts.cz ?? 0;
  const pos: number[] = [];
  const idx: number[] = [];
  rings.forEach((r) => {
    const a = Math.max(0.002, A * (r.k ?? 1) + (r.o ?? 0));
    const b = Math.max(0.002, B * (r.k ?? 1) + (r.o ?? 0));
    for (let i = 0; i < S; i++) {
      const [x, z] = superPt((i / S) * Math.PI * 2, a, b, n);
      pos.push(x, r.y, z + cz);
    }
  });
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < S; i++) {
      const a = j * S + i;
      const b = j * S + ((i + 1) % S);
      const c = (j + 1) * S + i;
      const d = (j + 1) * S + ((i + 1) % S);
      idx.push(a, c, b, b, c, d);
    }
  const cap = (ring: number, up: boolean) => {
    const r = rings[ring];
    const center = pos.length / 3;
    pos.push(0, r.y, cz);
    for (let i = 0; i < S; i++) idx.push(center, ring * S + (up ? (i + 1) % S : i), ring * S + (up ? i : (i + 1) % S));
  };
  if (opts.capFirst) cap(0, false);
  if (opts.capLast) cap(rings.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function roundedRectShape(w: number, d: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  r = Math.min(r, w / 2, d / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Horizontal slab (extruded upwards from y=0) with an optional superellipse hole. */
type Hole = { a: number; b: number; n: number; cz: number; cx?: number };
function slab(w: number, d: number, t: number, radius: number, holes: Hole[] = []) {
  const s = roundedRectShape(w, d, radius);
  for (const hole of holes) {
    const p = new THREE.Path();
    const S = 64;
    for (let i = 0; i <= S; i++) {
      const [x, z] = superPt((-i / S) * Math.PI * 2, hole.a, hole.b, hole.n);
      // shape y maps to -z after rotation
      const hx = x + (hole.cx ?? 0);
      if (i === 0) p.moveTo(hx, -(z + hole.cz));
      else p.lineTo(hx, -(z + hole.cz));
    }
    s.holes.push(p);
  }
  const bevel = Math.min(0.004, t / 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

function tube(points: [number, number, number][], r: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2);
  return new THREE.TubeGeometry(curve, 48, r, 16, false);
}

function lathe(profile: [number, number][], seg = 48) {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  );
}

const M = ({ geo, children, pos, rot, shadow = true }: { geo: THREE.BufferGeometry; children: ReactNode; pos?: [number, number, number]; rot?: [number, number, number]; shadow?: boolean }) => (
  <mesh geometry={geo} position={pos} rotation={rot} castShadow={shadow} receiveShadow>
    {children}
  </mesh>
);

function RB({ size, pos, r = 0.01, children, rot }: { size: [number, number, number]; pos: [number, number, number]; r?: number; children: ReactNode; rot?: [number, number, number] }) {
  const rr = Math.max(0.0005, Math.min(r, size[0] / 2 - 0.0001, size[1] / 2 - 0.0001, size[2] / 2 - 0.0001));
  return (
    <RoundedBox args={size} radius={rr} smoothness={3} position={pos} rotation={rot} castShadow receiveShadow>
      {children}
    </RoundedBox>
  );
}

/* ───────── fittings ───────── */
function Faucet({ x = 0, z, y, finish, reach = 0.13, tall = 0.16 }: { x?: number; z: number; y: number; finish?: string; reach?: number; tall?: number }) {
  const spout = useMemo(
    () =>
      tube(
        [
          [0, 0, 0],
          [0, tall * 0.7, 0],
          [0, tall, reach * 0.25],
          [0, tall * 0.95, reach * 0.75],
          [0, tall * 0.82, reach],
        ],
        0.011,
      ),
    [reach, tall],
  );
  return (
    <group position={[x, y, z]}>
      <mesh castShadow position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.024, 0.026, 0.024, 32]} />
        <Metal color={finish} />
      </mesh>
      <M geo={spout}>
        <Metal color={finish} />
      </M>
      <mesh castShadow position={[0, tall * 0.55, -0.02]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[0.012, 0.012, 0.07]} />
        <Metal color={finish} />
      </mesh>
    </group>
  );
}

/* ───────── products ───────── */
function Toilet({ w, d, h, color, bidet }: { w: number; d: number; h: number; color: string; bidet?: boolean }) {
  const A = w / 2;
  const B = d * 0.4;
  const cz = d * 0.08;
  const body = useMemo(
    () =>
      loft(
        [
          { k: 0.55, y: h * 0.32 },
          { k: 0.8, y: h * 0.45 },
          { k: 0.97, y: h * 0.75 },
          { k: 1, y: h * 0.93 },
          { k: 1, o: -0.008, y: h * 0.955 },
          { k: 1, o: -0.028, y: h * 0.95 },
          { k: 0.92, o: -0.03, y: h * 0.86 },
          { k: 0.6, o: -0.03, y: h * 0.7 },
          { k: 0.28, o: -0.02, y: h * 0.6 },
        ],
        A,
        B,
        2.6,
        { cz, capFirst: true, capLast: true },
      ),
    [A, B, h, cz],
  );
  const lid = useMemo(() => slab(w * 0.98, d * 0.84, 0.022, Math.min(w, d) * 0.45), [w, d]);
  return (
    <group>
      <M geo={body}>
        <Ceramic color={color} />
      </M>
      {/* back towards the wall */}
      <RB size={[w * 0.72, h * 0.55, d * 0.36]} pos={[0, h * 0.64, -d / 2 + d * 0.18]} r={0.05}>
        <Ceramic color={color} />
      </RB>
      {!bidet && (
        <>
          <M geo={lid} pos={[0, h * 0.955, cz * 0.6]}>
            <Ceramic color={color} />
          </M>
          {/* flush plate on the pre-wall (hidden with its wall by the planner's cut-away) */}
          <group name="wandteil">
          <RB size={[0.25, 0.165, 0.012]} pos={[0, 1.02, -d / 2 + 0.006]} r={0.004}>
            <Metal color={new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l < 0.3 ? DARK : CHROME} />
          </RB>
          <RB size={[0.1, 0.12, 0.006]} pos={[-0.055, 1.02, -d / 2 + 0.014]} r={0.003}>
            <meshStandardMaterial color="#f2f2f0" roughness={0.3} />
          </RB>
          <RB size={[0.06, 0.12, 0.006]} pos={[0.07, 1.02, -d / 2 + 0.014]} r={0.003}>
            <meshStandardMaterial color="#f2f2f0" roughness={0.3} />
          </RB>
          </group>
        </>
      )}
      {!bidet && (
        <mesh position={[0, h * 0.62, cz + 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[A * 0.32, 32]} />
          <meshPhysicalMaterial color="#cfe2e4" roughness={0} transparent opacity={0.6} />
        </mesh>
      )}
      {bidet && <Faucet z={-d / 2 + d * 0.22} y={h * 0.955} reach={0.08} tall={0.09} />}
    </group>
  );
}

function Basin({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  // countertop / vessel basin: round if square footprint
  const round = Math.abs(w - d) < 0.02;
  const A = w / 2;
  const B = d / 2;
  const n = round ? 2 : 3.2;
  const geo = useMemo(
    () =>
      loft(
        [
          { k: 0.55, y: 0 },
          { k: 0.85, y: h * 0.35 },
          { k: 1, y: h * 0.9 },
          { k: 1, o: -0.005, y: h },
          { k: 1, o: -0.012, y: h * 0.97 },
          { k: 0.86, o: -0.012, y: h * 0.55 },
          { k: 0.4, o: -0.012, y: h * 0.18 },
        ],
        A,
        B,
        n,
        { capFirst: true, capLast: true },
      ),
    [A, B, h, n],
  );
  return (
    <group>
      <M geo={geo}>
        <Ceramic color={color} />
      </M>
      <mesh position={[0, h * 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.02, 24]} />
        <Metal />
      </mesh>
    </group>
  );
}

function Vanity({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const topT = 0.045;
  const double = w >= 1.15;
  const bowls = double ? [-w / 4, w / 4] : [0];
  const bowlA = Math.min(0.2, (double ? w / 2 : w) * 0.36);
  const bowlB = d * 0.3;
  // integrated ceramic top with the basin openings cut out; the lofted bowls sit underneath
  const top = useMemo(() => slab(w, d, topT, 0.012, bowls.map((cx) => ({ a: bowlA, b: bowlB, n: 3, cz: 0.02, cx }))), [w, d, bowlA, bowlB, double]); // eslint-disable-line react-hooks/exhaustive-deps
  const bowl = useMemo(
    () =>
      loft(
        [
          { k: 1, y: 0 },
          { k: 0.92, y: -0.05 },
          { k: 0.6, y: -0.11 },
          { k: 0.15, y: -0.125 },
        ],
        bowlA,
        bowlB,
        3,
        { capLast: true },
      ),
    [bowlA, bowlB],
  );
  const carcassH = h - topT - 0.32; // wall-hung: free floor below
  const y0 = 0.32;
  const drawers = 2;
  const fh = carcassH / drawers;
  return (
    <group>
      {/* carcass: open at the top so the basins can sit inside it */}
      {[-1, 1].map((sx) => (
        <RB key={sx} size={[0.018, carcassH + topT * 0.5, d - 0.03]} pos={[(sx * (w - 0.022)) / 2, y0 + (carcassH + topT * 0.5) / 2, -0.015]} r={0.003}>
          <Surface color={color} />
        </RB>
      ))}
      <RB size={[w - 0.004, 0.018, d - 0.03]} pos={[0, y0 + 0.009, -0.015]} r={0.003}>
        <Surface color={color} />
      </RB>
      <mesh position={[0, y0 + carcassH / 2, -d / 2 + 0.01]}>
        <boxGeometry args={[w - 0.03, carcassH, 0.01]} />
        <Surface color={color} />
      </mesh>
      {Array.from({ length: drawers }).map((_, i) => (
        <group key={i}>
          <RB size={[w - 0.01, fh - 0.006 + (i === drawers - 1 ? topT * 0.5 : 0), 0.019]} pos={[0, y0 + fh * i + fh / 2 + (i === drawers - 1 ? topT * 0.25 : 0), d / 2 - 0.02]} r={0.003}>
            <Surface color={color} />
          </RB>
          {/* recessed grip */}
          <mesh position={[0, y0 + fh * (i + 1) - 0.018, d / 2 - 0.0095]}>
            <boxGeometry args={[w * 0.6, 0.012, 0.004]} />
            <meshStandardMaterial color={DARK} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <M geo={top} pos={[0, h - topT, 0]}>
        <Ceramic />
      </M>
      {bowls.map((x) => (
        <group key={x}>
          <M geo={bowl} pos={[x, h, 0.02]} shadow={false}>
            <Ceramic />
          </M>
          <mesh position={[x, h - 0.1245, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.018, 24]} />
            <Metal />
          </mesh>
          <Faucet x={x} z={-d / 2 + 0.06} y={h} reach={bowlB * 0.9} />
        </group>
      ))}
    </group>
  );
}

function Bathtub({ w, d, h, color, freestanding }: { w: number; d: number; h: number; color: string; freestanding: boolean }) {
  const A = w / 2;
  const B = d / 2;
  const geo = useMemo(
    () =>
      loft(
        freestanding
          ? [
              { k: 0.86, y: 0.04 },
              { k: 0.9, y: 0.06 },
              { k: 0.97, y: h * 0.55 },
              { k: 1, y: h * 0.96 },
              { k: 1, o: -0.006, y: h },
              { k: 1, o: -0.018, y: h * 0.985 },
              { k: 0.97, o: -0.02, y: h * 0.7 },
              { k: 0.86, o: -0.02, y: h * 0.25 },
              { k: 0.7, o: -0.02, y: 0.075 },
            ]
          : [
              { k: 1, y: 0 },
              { k: 1, y: h - 0.01 },
              { k: 1, o: -0.004, y: h },
              { k: 1, o: -0.06, y: h },
              { k: 0.98, o: -0.065, y: h * 0.75 },
              { k: 0.9, o: -0.07, y: h * 0.3 },
              { k: 0.78, o: -0.07, y: 0.07 },
            ],
        A,
        B,
        freestanding ? 3.4 : 7,
        { capFirst: freestanding, capLast: true, seg: 96 },
      ),
    [A, B, h, freestanding],
  );
  return (
    <group>
      <M geo={geo}>
        <Ceramic color={color} />
      </M>
      <mesh position={[A * 0.55, 0.076, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.03, 24]} />
        <Metal />
      </mesh>
      {freestanding ? (
        // floor-standing tap
        <group position={[A + 0.18, 0, 0]}>
          <mesh castShadow position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.9, 24]} />
            <Metal />
          </mesh>
          <mesh castShadow position={[0, 0.005, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.01, 32]} />
            <Metal />
          </mesh>
          <M geo={tube([[0, 0.9, 0], [0, 0.98, 0], [-0.08, 1.0, 0], [-0.18, 0.95, 0]], 0.014)}>
            <Metal />
          </M>
        </group>
      ) : (
        <Faucet x={0} z={-B - 0.02} y={h + 0.12} reach={0.16} tall={0.04} />
      )}
    </group>
  );
}

function Shower({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const finish = useContext(Finish);
  const profile = finish ?? color;
  const glassH = Math.min(h, 2.0);
  const tray = useMemo(() => slab(w, d, 0.025, 0.01), [w, d]);
  const arm = useMemo(
    () =>
      tube(
        [
          [-w / 2 + 0.05, 0.95, -d / 2 + 0.03],
          [-w / 2 + 0.05, 2.05, -d / 2 + 0.03],
          [-w / 2 + 0.05, 2.1, -d / 2 + 0.12],
          [-w / 2 + 0.05, 2.1, -d / 2 + 0.3],
        ],
        0.011,
      ),
    [w, d],
  );
  return (
    <group>
      <M geo={tray}>
        <Ceramic />
      </M>
      {/* linear drain */}
      <mesh position={[0, 0.026, -d / 2 + 0.08]}>
        <boxGeometry args={[w * 0.7, 0.002, 0.035]} />
        <Metal color={profile} />
      </mesh>
      {/* fixed glass wall on the open side (front) and side */}
      <mesh raycast={noHit} position={[w * 0.1, glassH / 2 + 0.025, d / 2 - 0.004]}>
        <boxGeometry args={[w * 0.8, glassH, 0.008]} />
        <Glass />
      </mesh>
      <mesh raycast={noHit} position={[w / 2 - 0.004, glassH / 2 + 0.025, 0]}>
        <boxGeometry args={[0.008, glassH, d]} />
        <Glass />
      </mesh>
      {/* profiles */}
      <mesh position={[w * 0.1, glassH + 0.025, d / 2 - 0.004]}>
        <boxGeometry args={[w * 0.8, 0.02, 0.02]} />
        <Metal color={profile} />
      </mesh>
      <mesh position={[w / 2 - 0.004, glassH + 0.025, 0]}>
        <boxGeometry args={[0.02, 0.02, d]} />
        <Metal color={profile} />
      </mesh>
      <mesh position={[w / 2 - 0.004, glassH / 2 + 0.025, d / 2 - 0.004]}>
        <boxGeometry args={[0.022, glassH, 0.022]} />
        <Metal color={profile} />
      </mesh>
      {/* rain shower + thermostat */}
      <M geo={arm}>
        <Metal color={profile} />
      </M>
      <RB size={[0.3, 0.012, 0.3]} pos={[-w / 2 + 0.05, 2.09, -d / 2 + 0.3]} r={0.005}>
        <Metal color={profile} />
      </RB>
      <RB size={[0.2, 0.07, 0.05]} pos={[-w / 2 + 0.05, 1.0, -d / 2 + 0.03]} r={0.02}>
        <Metal color={profile} />
      </RB>
    </group>
  );
}

function Mirror({ w, h, d, color, cabinet }: { w: number; h: number; d: number; color: string; cabinet: boolean }) {
  const glass = useMemo(() => {
    const g = new THREE.ShapeGeometry(roundedRectShape(w - (cabinet ? 0.01 : 0), h - (cabinet ? 0.01 : 0), cabinet ? 0.004 : 0.03), 12);
    return g;
  }, [w, h, cabinet]);
  const doors = Math.max(1, Math.round(w / 0.35));
  const dw = w / doors;
  const door = useMemo(() => new THREE.PlaneGeometry(dw - 0.006, h - 0.01), [dw, h]);
  if (cabinet) {
    return (
      <group>
        <RB size={[w, h, d - 0.02]} pos={[0, h / 2, -0.01]} r={0.004}>
          <Surface color={color} />
        </RB>
        {Array.from({ length: doors }).map((_, i) => (
          <PlanarMirror key={i} geometry={door} position={[-w / 2 + dw * (i + 0.5), h / 2, d / 2 - 0.006]} />
        ))}
        <mesh position={[0, -0.003, d / 2 - 0.05]}>
          <boxGeometry args={[w - 0.04, 0.004, 0.03]} />
          <Glow />
        </mesh>
      </group>
    );
  }
  return (
    <group>
      {/* soft LED halo behind the glass */}
      <mesh geometry={glass} position={[0, h / 2, -d / 2 + 0.002]} scale={[1.03, 1.04, 1]}>
        <meshBasicMaterial color="#fff3df" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <PlanarMirror geometry={glass} position={[0, h / 2, -d / 2 + 0.02]} />
    </group>
  );
}

function Radiator({ w, h, d, color }: { w: number; h: number; d: number; color: string }) {
  if (h > w * 1.2) {
    // towel radiator: two uprights and grouped round rails
    const rails: number[] = [];
    const groups = 3;
    const per = Math.max(3, Math.round(h / 0.2));
    for (let g = 0; g < groups; g++) for (let i = 0; i < per; i++) rails.push(0.06 + (g * (h - 0.12)) / groups + i * 0.035);
    return (
      <group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * (w - 0.03)) / 2, h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, h, 20]} />
            <Surface color={color} rough={0.3} />
          </mesh>
        ))}
        {rails
          .filter((y) => y < h - 0.04)
          .map((y) => (
            <mesh key={y} position={[0, y, 0.01]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.011, 0.011, w - 0.03, 16]} />
              <Surface color={color} rough={0.3} />
            </mesh>
          ))}
        <mesh position={[(w - 0.03) / 2, -0.03, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.06, 16]} />
          <Metal />
        </mesh>
      </group>
    );
  }
  // flat panel radiator with fine vertical profile
  const lines = Math.round(w / 0.05);
  return (
    <group>
      <RB size={[w, h, d * 0.6]} pos={[0, h / 2, -d * 0.1]} r={0.01}>
        <Surface color={color} rough={0.32} />
      </RB>
      {Array.from({ length: lines }).map((_, i) => (
        <mesh key={i} position={[-w / 2 + (i + 0.5) * (w / lines), h / 2, d * 0.2 + 0.001]}>
          <boxGeometry args={[0.004, h - 0.03, 0.002]} />
          <meshStandardMaterial color="#000000" transparent opacity={0.06} />
        </mesh>
      ))}
      <mesh position={[0, h - 0.002, -d * 0.1]}>
        <boxGeometry args={[w - 0.04, 0.004, d * 0.5]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      <mesh position={[w / 2 - 0.04, h + 0.03, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.06, 20]} />
        <meshStandardMaterial color="#f2f2f0" roughness={0.4} />
      </mesh>
    </group>
  );
}

function Cabinet({ w, h, d, color, kind }: { w: number; h: number; d: number; color: string; kind: "cabinet" | "kitchen-base" | "kitchen-wall" | "box" }) {
  const base = kind === "kitchen-base";
  const plinth = base ? 0.1 : kind === "cabinet" && h > 1.2 ? 0.06 : 0;
  const bodyH = h - plinth - (base ? 0.04 : 0);
  const doors = kind === "box" ? 0 : Math.max(1, Math.round(w / (kind === "cabinet" && w > 1.2 ? 0.5 : 0.6)));
  const dw = w / Math.max(1, doors);
  const handle = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 ? DARK : CHROME;
  return (
    <group>
      {plinth > 0 && (
        <mesh position={[0, plinth / 2, -0.03]}>
          <boxGeometry args={[w - 0.02, plinth, d - 0.08]} />
          <meshStandardMaterial color={DARK} roughness={0.8} />
        </mesh>
      )}
      <RB size={[w - 0.004, bodyH, d - 0.025]} pos={[0, plinth + bodyH / 2, -0.0125]} r={0.003}>
        <Surface color={color} />
      </RB>
      {Array.from({ length: doors }).map((_, i) => {
        const x = -w / 2 + dw * (i + 0.5);
        const right = i % 2 === 1 || doors === 1;
        return (
          <group key={i}>
            <RB size={[dw - 0.004, bodyH - 0.004, 0.019]} pos={[x, plinth + bodyH / 2, d / 2 - 0.0105]} r={0.002}>
              <Surface color={color} />
            </RB>
            {base ? (
              <mesh position={[x, plinth + bodyH - 0.06, d / 2 + 0.006]}>
                <boxGeometry args={[dw * 0.5, 0.012, 0.012]} />
                <Metal color={handle} />
              </mesh>
            ) : (
              <mesh position={[x + (right ? -1 : 1) * (dw / 2 - 0.05), plinth + (kind === "kitchen-wall" ? 0.12 : bodyH * 0.5), d / 2 + 0.006]}>
                <boxGeometry args={[0.012, Math.min(0.3, bodyH * 0.25), 0.012]} />
                <Metal color={handle} />
              </mesh>
            )}
          </group>
        );
      })}
      {base && (
        <RB size={[w, 0.04, d + 0.02]} pos={[0, h - 0.02, 0.01]} r={0.003}>
          <Stone />
        </RB>
      )}
      {kind === "kitchen-wall" && (
        <mesh position={[0, -0.002, d / 2 - 0.06]}>
          <boxGeometry args={[w - 0.06, 0.004, 0.02]} />
          <Glow />
        </mesh>
      )}
    </group>
  );
}

function Shelf({ w, d, color }: { w: number; d: number; color: string }) {
  return (
    <group>
      <RB size={[w, 0.03, d]} pos={[0, 0.015, 0]} r={0.004}>
        <Surface color={color} />
      </RB>
      {/* a few books and a vase so the shelf reads as furnished */}
      {[0, 1, 2, 3, 4].map((i) => (
        <RB key={i} size={[0.03, 0.2 + (i % 3) * 0.02, d * 0.7]} pos={[-w * 0.35 + i * 0.033, 0.03 + (0.2 + (i % 3) * 0.02) / 2, 0]} r={0.003}>
          <meshStandardMaterial color={["#7d8b85", "#c7b8a1", "#8a5a44", "#e4ddd1", "#3d4649"][i]} roughness={0.8} />
        </RB>
      ))}
      <M geo={lathe([[0, 0], [0.05, 0], [0.06, 0.06], [0.035, 0.14], [0.03, 0.18], [0.034, 0.19]])} pos={[w * 0.28, 0.03, 0]}>
        <Ceramic color="#cdbfa9" />
      </M>
    </group>
  );
}

function Bed({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const wood = isWoody(color);
  const head = 0.08;
  return (
    <group>
      {/* frame */}
      <RB size={[w, 0.25, d - head]} pos={[0, 0.17, head / 2]} r={wood ? 0.01 : 0.04}>
        {wood ? <Surface color={color} /> : <Fabric color={color} />}
      </RB>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} position={[(x * (w - 0.1)) / 2, 0.025, (z * (d - 0.2)) / 2]}>
            <cylinderGeometry args={[0.02, 0.016, 0.05, 12]} />
            <meshStandardMaterial color={DARK} />
          </mesh>
        )),
      )}
      {/* headboard */}
      <RB size={[w, h, head]} pos={[0, h / 2, -d / 2 + head / 2]} r={wood ? 0.01 : 0.035}>
        {wood ? <Surface color={color} /> : <Fabric color={color} />}
      </RB>
      {/* mattress */}
      <RB size={[w - 0.06, 0.2, d - head - 0.06]} pos={[0, 0.39, head / 2]} r={0.05}>
        <Fabric color={LINEN} />
      </RB>
      {/* duvet folded back */}
      <RB size={[w - 0.02, 0.07, (d - head) * 0.62]} pos={[0, 0.51, d / 2 - (d - head) * 0.31 - 0.02]} r={0.034}>
        <Fabric color="#e6e0d6" />
      </RB>
      <RB size={[w - 0.02, 0.09, 0.14]} pos={[0, 0.52, d / 2 - (d - head) * 0.62 - 0.02]} r={0.04}>
        <Fabric color="#e6e0d6" />
      </RB>
      {/* pillows */}
      {(w > 1.2 ? [-w / 4, w / 4] : [0]).map((x) => (
        <RB key={x} size={[Math.min(0.7, w / 2 - 0.08), 0.13, 0.38]} pos={[x, 0.54, -d / 2 + head + 0.25]} r={0.06} rot={[-0.25, 0, 0]}>
          <Fabric color="#f4f1ec" />
        </RB>
      ))}
    </group>
  );
}

function Sofa({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const arm = 0.16;
  const seats = Math.max(1, Math.round((w - arm * 2) / 0.7));
  const sw = (w - arm * 2) / seats;
  return (
    <group>
      <RB size={[w, 0.2, d]} pos={[0, 0.17, 0]} r={0.03}>
        <Fabric color={color} />
      </RB>
      <RB size={[w, h - 0.07, 0.2]} pos={[0, 0.07 + (h - 0.07) / 2, -d / 2 + 0.1]} r={0.05}>
        <Fabric color={color} />
      </RB>
      {[-1, 1].map((s) => (
        <RB key={s} size={[arm, 0.58, d]} pos={[(s * (w - arm)) / 2, 0.07 + 0.29, 0]} r={0.06}>
          <Fabric color={color} />
        </RB>
      ))}
      {Array.from({ length: seats }).map((_, i) => {
        const x = -w / 2 + arm + sw * (i + 0.5);
        return (
          <group key={i}>
            <RB size={[sw - 0.01, 0.15, d - 0.28]} pos={[x, 0.34, 0.07]} r={0.06}>
              <Fabric color={color} />
            </RB>
            <RB size={[sw - 0.02, 0.42, 0.18]} pos={[x, 0.62, -d / 2 + 0.27]} r={0.07} rot={[-0.18, 0, 0]}>
              <Fabric color={color} />
            </RB>
          </group>
        );
      })}
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} position={[(x * (w - 0.12)) / 2, 0.035, (z * (d - 0.12)) / 2]}>
            <cylinderGeometry args={[0.018, 0.012, 0.07, 12]} />
            <meshStandardMaterial color={DARK} roughness={0.5} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Table({ w, d, h, color, chair }: { w: number; d: number; h: number; color: string; chair?: boolean }) {
  const seatH = 0.46;
  const topY = chair ? seatH : h;
  const legInset = chair ? 0.03 : 0.08;
  return (
    <group>
      <RB size={[w, chair ? 0.035 : 0.04, d]} pos={[0, topY - 0.02, 0]} r={chair ? 0.012 : 0.008}>
        <Surface color={color} />
      </RB>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} position={[(x * (w - legInset * 2)) / 2, (topY - 0.04) / 2, (z * (d - legInset * 2)) / 2]} castShadow>
            <cylinderGeometry args={[chair ? 0.014 : 0.024, chair ? 0.01 : 0.016, topY - 0.04, 16]} />
            <Surface color={color} />
          </mesh>
        )),
      )}
      {chair && (
        <>
          <RB size={[w - 0.04, 0.18, 0.022]} pos={[0, h - 0.12, -d / 2 + 0.03]} r={0.01} rot={[-0.12, 0, 0]}>
            <Surface color={color} />
          </RB>
          {[-1, 1].map((x) => (
            <mesh key={x} position={[(x * (w - legInset * 2)) / 2, (seatH + h) / 2 - 0.05, -d / 2 + legInset]} rotation={[-0.08, 0, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.014, h - seatH, 12]} />
              <Surface color={color} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

function Plant({ w, h, color, seed = 1 }: { w: number; h: number; color: string; seed?: number }) {
  const potH = Math.min(0.45, h * 0.3);
  const potR = w * 0.36;
  const pot = useMemo(
    () =>
      lathe([
        [0, 0],
        [potR * 0.75, 0],
        [potR * 0.92, potH * 0.4],
        [potR, potH * 0.92],
        [potR * 1.02, potH],
        [potR * 0.95, potH],
        [potR * 0.93, potH * 0.85],
      ]),
    [potR, potH],
  );
  const leaves = useMemo(() => {
    const r = rng(seed * 9301 + 49297);
    return Array.from({ length: 26 }, (_, i) => {
      const ang = i * 2.399 + r() * 0.4; // golden angle
      const tilt = 0.25 + r() * 0.75;
      const len = (h - potH) * (0.45 + r() * 0.45);
      return { ang, tilt, len, shade: r() };
    });
  }, [seed, h, potH]);
  return (
    <group>
      <M geo={pot}>
        <Ceramic color={color} />
      </M>
      <mesh position={[0, potH * 0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[potR * 0.92, 32]} />
        <meshStandardMaterial color="#3a2e25" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, potH * 0.85, 0]} rotation={[0, l.ang, 0]}>
          <group rotation={[l.tilt, 0, 0]}>
            <mesh position={[0, l.len / 2, 0]} castShadow>
              <cylinderGeometry args={[0.004, 0.006, l.len, 6]} />
              <meshStandardMaterial color="#4f6b3c" roughness={0.8} />
            </mesh>
            <mesh position={[0, l.len, 0.0]} rotation={[0.3, 0, 0]} scale={[0.09, 0.2, 0.012]} castShadow>
              <sphereGeometry args={[1, 16, 10]} />
              <meshStandardMaterial color={new THREE.Color("#3f6b3a").lerp(new THREE.Color("#6f8f4e"), l.shade)} roughness={0.55} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function Picture({ w, h, d, color, seed = 1 }: { w: number; h: number; d: number; color: string; seed?: number }) {
  const art = artPrint(seed % 4);
  const f = 0.025;
  return (
    <group>
      <RB size={[w, h, d]} pos={[0, h / 2, 0]} r={0.003}>
        <Surface color={color} />
      </RB>
      <mesh position={[0, h / 2, d / 2 + 0.0005]}>
        <planeGeometry args={[w - f * 2, h - f * 2]} />
        <meshStandardMaterial color="#f6f3ee" roughness={0.9} />
      </mesh>
      <mesh position={[0, h / 2, d / 2 + 0.001]}>
        <planeGeometry args={[w - f * 2 - 0.12, h - f * 2 - 0.12]} />
        <meshStandardMaterial map={art} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Lamp({ shape, w, h, color }: { shape: "lamp-ceiling" | "lamp-pendant" | "lamp-wall" | "spot"; w: number; h: number; color: string }) {
  if (shape === "lamp-pendant") {
    const shade = lathe(
      new THREE.SplineCurve([new THREE.Vector2(0.012, h), new THREE.Vector2(w * 0.14, h * 0.95), new THREE.Vector2(w * 0.34, h * 0.72), new THREE.Vector2(w * 0.46, h * 0.35), new THREE.Vector2(w * 0.5, 0)])
        .getPoints(28)
        .map((p): [number, number] => [p.x, p.y]),
      64,
    );
    return (
      <group>
        <mesh position={[0, h + 0.3, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.6, 8]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh geometry={shade} castShadow>
          <meshStandardMaterial color={color} map={fabricWeave()} roughness={1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, h * 0.35, 0]}>
          <sphereGeometry args={[0.05, 16, 12]} />
          <Glow color="#ffd9a3" intensity={3} />
        </mesh>
      </group>
    );
  }
  if (shape === "lamp-wall") {
    return (
      <group>
        <RB size={[0.1, 0.16, 0.02]} pos={[0, h / 2, -0.05]} r={0.006}>
          <Metal color={color} />
        </RB>
        <mesh position={[0, h / 2, 0.02]} castShadow>
          <cylinderGeometry args={[w * 0.32, w * 0.32, h * 0.8, 32]} />
          <meshPhysicalMaterial color="#fbf7ef" roughness={0.4} transmission={0} emissive="#ffe8c4" emissiveIntensity={0.9} />
        </mesh>
      </group>
    );
  }
  // ceiling disc / recessed spot
  const spot = shape === "spot";
  return (
    <group>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[w / 2, w / 2 - (spot ? 0 : 0.02), h, 48]} />
        <meshStandardMaterial color={spot ? color : "#f4f2ee"} roughness={0.4} metalness={spot ? 0.5 : 0} />
      </mesh>
      <mesh position={[0, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[w / 2 - (spot ? 0.015 : 0.03), 40]} />
        <Glow color="#fff0d6" intensity={spot ? 3 : 2} />
      </mesh>
    </group>
  );
}

function Rug({ w, d, color }: { w: number; d: number; color: string }) {
  return (
    <group>
      <RB size={[w, 0.012, d]} pos={[0, 0.006, 0]} r={0.004}>
        <Fabric color={color} />
      </RB>
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w - 0.16, d - 0.16]} />
        <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.92)} map={fabricWeave()} roughness={1} />
      </mesh>
    </group>
  );
}

/* ───────── fittings & accessories (from the product photo catalogue) ───────── */
/** Deck-mounted tap on a basin or tub rim: back of the footprint is the wall side. */
function TapDeck({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const three = w > 0.25;
  return (
    <group>
      <Faucet z={-d / 2 + 0.04} y={0} finish={color} reach={Math.min(0.17, d * 0.75)} tall={h * 0.85} />
      {three &&
        [-1, 1].map((s) => (
          <mesh key={s} castShadow position={[(s * w) / 2.6, 0.03, -d / 2 + 0.04]}>
            <cylinderGeometry args={[0.02, 0.024, 0.06, 24]} />
            <Metal color={color} />
          </mesh>
        ))}
    </group>
  );
}

/** Wall mixer / thermostat: rosettes on the wall, horizontal body, lever. */
function TapWall({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const y = h / 2;
  const body = w * 0.8;
  const spout = useMemo(
    () =>
      tube(
        [
          [0, 0, 0],
          [0, -0.01, d * 0.35],
          [0, -0.03, d * 0.75],
        ],
        0.009,
      ),
    [d],
  );
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} castShadow position={[(s * body) / 2.4, y, -d / 2 + 0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.01, 32]} />
          <Metal color={color} />
        </mesh>
      ))}
      <mesh castShadow position={[0, y, -d / 2 + 0.045]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, body, 32]} />
        <Metal color={color} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} castShadow position={[(s * body) / 2, y, -d / 2 + 0.045]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 0.03, 32]} />
          <Metal color={color} />
        </mesh>
      ))}
      <M geo={spout} pos={[0, y - 0.02, -d / 2 + 0.045]}>
        <Metal color={color} />
      </M>
    </group>
  );
}

/** Freestanding bath tap: floor-mounted pipe with a curved spout. */
function TapFloor({ d, h, color }: { d: number; h: number; color: string }) {
  const pipe = useMemo(
    () =>
      tube(
        [
          [0, 0.02, -d / 2 + 0.05],
          [0, h * 0.8, -d / 2 + 0.05],
          [0, h, -d / 2 + 0.1],
          [0, h * 0.98, d / 2 - 0.08],
          [0, h * 0.9, d / 2 - 0.03],
        ],
        0.016,
      ),
    [d, h],
  );
  return (
    <group>
      <mesh castShadow position={[0, 0.01, -d / 2 + 0.05]}>
        <cylinderGeometry args={[0.06, 0.065, 0.02, 40]} />
        <Metal color={color} />
      </mesh>
      <M geo={pipe}>
        <Metal color={color} />
      </M>
      <mesh castShadow position={[0, h * 0.62, -d / 2 + 0.05]}>
        <cylinderGeometry args={[0.024, 0.024, 0.09, 32]} />
        <Metal color={color} />
      </mesh>
      <mesh castShadow position={[0, h * 0.67, -d / 2 + 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.012, 0.07, 0.012]} />
        <Metal color={color} />
      </mesh>
    </group>
  );
}

/** Shower system: thermostat bar, riser rail, overhead shower on an arm, hand shower. */
function ShowerColumn({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const back = -d / 2 + 0.035;
  const head = Math.min(w / 2, 0.15);
  return (
    <group>
      <mesh castShadow position={[0, h / 2, back]}>
        <cylinderGeometry args={[0.011, 0.011, h, 20]} />
        <Metal color={color} />
      </mesh>
      <RB size={[Math.min(w, 0.3), 0.06, 0.07]} pos={[0, 0.04, back + 0.01]} r={0.02}>
        <Metal color={color} />
      </RB>
      <mesh castShadow position={[0, h - 0.01, back + (d - 0.07) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.009, 0.009, d - 0.07, 16]} />
        <Metal color={color} />
      </mesh>
      <mesh castShadow position={[0, h - 0.03, d / 2 - head * 0.9]}>
        <cylinderGeometry args={[head, head, 0.012, 48]} />
        <Metal color={color} />
      </mesh>
      <mesh position={[0, h - 0.0365, d / 2 - head * 0.9]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[head * 0.92, 48]} />
        <meshStandardMaterial color={DARK} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0, h * 0.55, back + 0.03]} rotation={[0.25, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.012, 0.24, 20]} />
        <Metal color={color} />
      </mesh>
    </group>
  );
}

/** Flat shower tray with a central drain. */
function ShowerTray({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  return (
    <group>
      <RB size={[w, h, d]} pos={[0, h / 2, 0]} r={Math.min(0.012, h / 3)}>
        <Ceramic color={color} />
      </RB>
      <mesh position={[0, h + 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.045, 32]} />
        <meshStandardMaterial color="#b9bcbf" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

/** Wall accessory: grab bar / towel rail / shelf; tall ones become a slim module, flat deep ones a WC seat. */
function Accessory({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  if (h > w * 1.5)
    return (
      <RB size={[w, h, d]} pos={[0, h / 2, 0]} r={0.015}>
        <Metal color={color} />
      </RB>
    );
  if (d > w * 0.8 && h < 0.1)
    return (
      <group>
        <RB size={[w, h * 0.5, d]} pos={[0, h * 0.25, 0]} r={Math.min(0.02, h * 0.2)}>
          <Ceramic color={color} />
        </RB>
        <RB size={[w * 0.95, h * 0.5, 0.05]} pos={[0, h * 0.5, -d / 2 + 0.025]} r={0.01}>
          <Ceramic color={color} />
        </RB>
      </group>
    );
  const r = Math.max(0.008, Math.min(0.016, h / 4));
  const z = -d / 2 + d * 0.65;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh castShadow position={[(s * (w - 0.04)) / 2, h / 2, -d / 2 + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.008, 28]} />
            <Metal color={color} />
          </mesh>
          <mesh castShadow position={[(s * (w - 0.04)) / 2, h / 2, (-d / 2 + z) / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r, r, z + d / 2, 20]} />
            <Metal color={color} />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, h / 2, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[r, r, w - 0.04, 20]} />
        <Metal color={color} />
      </mesh>
    </group>
  );
}

/** WC flush plate: thin plate with two buttons. */
function FlushPlate({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const metal = /^#(c|d|e)/i.test(color) && new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).s < 0.05 && color.toLowerCase() !== "#f6f4f0";
  return (
    <group>
      <RB size={[w, h, d]} pos={[0, h / 2, 0]} r={0.004}>
        {metal ? <Metal color={color} /> : <Surface color={color} rough={0.25} />}
      </RB>
      {[-1, 1].map((s) => (
        <RB key={s} size={[w * (s < 0 ? 0.36 : 0.5), h * 0.62, 0.004]} pos={[s < 0 ? -w * 0.24 : w * 0.17, h / 2, d / 2 + 0.001]} r={0.003}>
          <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.9)} roughness={0.3} />
        </RB>
      ))}
    </group>
  );
}

function Procedural({ shape, w, d, h, color, seed }: ModelProps) {
  switch (shape) {
    case "toilet":
      return <Toilet w={w} d={d} h={h} color={color} />;
    case "bidet":
      return <Toilet w={w} d={d} h={h} color={color} bidet />;
    case "basin":
      return <Basin w={w} d={d} h={h} color={color} />;
    case "vanity":
      return <Vanity w={w} d={d} h={h} color={color} />;
    case "bathtub":
      return <Bathtub w={w} d={d} h={h} color={color} freestanding={h >= 0.59 && w >= 1.75} />;
    case "bathtub-freestanding":
      return <Bathtub w={w} d={d} h={h} color={color} freestanding />;
    case "shower-tray":
      return <ShowerTray w={w} d={d} h={h} color={color} />;
    case "shower-column":
      return <ShowerColumn w={w} d={d} h={h} color={color} />;
    case "tap":
      return <TapDeck w={w} d={d} h={h} color={color} />;
    case "tap-wall":
      return <TapWall w={w} d={d} h={h} color={color} />;
    case "tap-floor":
      return <TapFloor d={d} h={h} color={color} />;
    case "accessory":
      return <Accessory w={w} d={d} h={h} color={color} />;
    case "flush-plate":
      return <FlushPlate w={w} d={d} h={h} color={color} />;
    case "shower":
      return <Shower w={w} d={d} h={h} color={color} />;
    case "mirror":
      return <Mirror w={w} d={d} h={h} color={color} cabinet={d > 0.08} />;
    case "radiator":
      return <Radiator w={w} d={d} h={h} color={color} />;
    case "bed":
      return <Bed w={w} d={d} h={h} color={color} />;
    case "sofa":
      return <Sofa w={w} d={d} h={h} color={color} />;
    case "table":
      return <Table w={w} d={d} h={h} color={color} />;
    case "chair":
      return <Table w={w} d={d} h={h} color={color} chair />;
    case "plant":
      return <Plant w={w} h={h} color={color} seed={seed} />;
    case "rug":
      return <Rug w={w} d={d} color={color} />;
    case "picture":
      return <Picture w={w} d={d} h={h} color={color} seed={seed} />;
    case "shelf":
      return <Shelf w={w} d={d} color={color} />;
    case "lamp-ceiling":
    case "lamp-pendant":
    case "lamp-wall":
    case "spot":
      return <Lamp shape={shape} w={w} h={h} color={color} />;
    case "cabinet":
    case "kitchen-base":
    case "kitchen-wall":
    case "box":
    default:
      return <Cabinet w={w} d={d} h={h} color={color} kind={shape === "kitchen-base" || shape === "kitchen-wall" || shape === "cabinet" ? shape : "box"} />;
  }
}

/* ───────── real models (GLB) ───────── */
function Glb({ url, w, d, h }: { url: string; w: number; d: number; h: number }) {
  const { scene } = useGLTF(url, DRACO_PATH);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
    });
    const box = new THREE.Box3().setFromObject(c);
    const size = box.getSize(new THREE.Vector3());
    const s = Math.min(w / (size.x || 1), h / (size.y || 1), d / (size.z || 1));
    c.scale.setScalar(s);
    const center = box.getCenter(new THREE.Vector3());
    c.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    return c;
  }, [scene, w, d, h]);
  return <primitive object={obj} />;
}

/** Falls back to the procedural model if a GLB fails to load. */
class GlbBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function ProductModel(props: ModelProps) {
  const { w, d, h, selected, hovered, glb, metal } = props;
  const procedural = (
    <Finish.Provider value={metal}>
      <Procedural {...props} />
    </Finish.Provider>
  );
  return (
    <group>
      {glb ? (
        <GlbBoundary fallback={procedural}>
          <Suspense fallback={procedural}>
            <Glb url={glb} w={w} d={d} h={h} />
          </Suspense>
        </GlbBoundary>
      ) : (
        procedural
      )}
      {(selected || hovered) && (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[w + 0.08, d + 0.08]} />
          <meshBasicMaterial color="#cb241e" transparent opacity={selected ? 0.25 : 0.12} depthWrite={false} />
        </mesh>
      )}
      {(selected || hovered) && <Outline w={w + 0.02} d={d + 0.02} h={h + 0.01} strong={!!selected} />}
    </group>
  );
}

/** Thin box outline: hover = faint, selected = signal red. */
function Outline({ w, d, h, strong }: { w: number; d: number; h: number; strong: boolean }) {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), [w, d, h]);
  return (
    <lineSegments geometry={geo} position={[0, h / 2, 0]} raycast={() => null}>
      <lineBasicMaterial color={strong ? "#cb241e" : "#070604"} transparent opacity={strong ? 0.9 : 0.45} depthTest={false} />
    </lineSegments>
  );
}
