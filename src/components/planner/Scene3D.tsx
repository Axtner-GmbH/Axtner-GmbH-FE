"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { PlannerMaterial } from "@/lib/data/types";
import { centroid, inwardNormal, openingsOnWall, planBounds, walls, type Pt } from "@/lib/planner/geometry";
import type { Plan, Room } from "@/lib/planner/schema";
import { sceneCapture, usePlanner } from "@/lib/planner/store";
import { ProductModel } from "@/components/three/ProductModel";
import { useReducedMotion } from "@/lib/motion/hooks";

const WALL = 0.1; // m, each room's wall layer (shared walls = 2 layers)
const EYE = 1.6;

/* ───────── procedural material textures (no downloads) ───────── */
const texCache = new Map<string, THREE.CanvasTexture>();
function materialTexture(m: PlannerMaterial) {
  const cached = texCache.get(m.id);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = m.color;
  g.fillRect(0, 0, 256, 256);
  // deterministic pseudo-random for subtle variation
  let seed = [...m.id].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (m.type === "tile") {
    const [tw, th] = m.tileSize ?? [0.3, 0.3];
    const ratio = th / tw;
    for (let y = 0; y < 256; y += 256 * ratio) {
      for (let x = 0; x < 256; x += 256) {
        g.fillStyle = `rgba(0,0,0,${rnd() * 0.04})`;
        g.fillRect(x, y, 256, 256 * ratio);
      }
    }
    g.strokeStyle = m.accent ?? "#cccccc";
    g.lineWidth = tw < 0.1 ? 10 : 4;
    g.strokeRect(0, 0, 256, 256);
    if (ratio < 1)
      for (let y = 256 * ratio; y < 256; y += 256 * ratio) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(256, y);
        g.stroke();
      }
  } else if (m.type === "wood") {
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? "0,0,0" : "255,255,255"},${0.04 + rnd() * 0.05})`;
      g.fillRect(0, (r * 256) / rows, 256, 256 / rows);
      g.strokeStyle = m.accent ?? "#8a6a48";
      g.globalAlpha = 0.25;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        const y0 = (r * 256) / rows + rnd() * (256 / rows);
        g.moveTo(0, y0);
        g.bezierCurveTo(80, y0 + rnd() * 6 - 3, 170, y0 + rnd() * 6 - 3, 256, y0);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = "rgba(0,0,0,.25)";
      g.fillRect(0, ((r + 1) * 256) / rows - 1.5, 256, 1.5);
      g.fillRect(((r * 97) % 256) | 0, (r * 256) / rows, 2, 256 / rows);
    }
  } else if (m.type === "stone" || m.type === "wallpaper") {
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? "0,0,0" : "255,255,255"},${rnd() * 0.06})`;
      g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 2 + rnd() * 5);
    }
    if (m.accent && m.tileSize) {
      g.strokeStyle = m.accent;
      g.lineWidth = 3;
      g.strokeRect(0, 0, 256, 256);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(m.id, t);
  return t;
}

function useSurface(materialId: string, repeat: [number, number]) {
  const materials = usePlanner((s) => s.catalog.materials);
  const m = materials.find((x) => x.id === materialId) ?? materials[0];
  return useMemo(() => {
    if (!m) return new THREE.MeshStandardMaterial({ color: "#eeeeee" });
    const size = m.tileSize ?? [1, 1];
    const tex = materialTexture(m).clone();
    tex.needsUpdate = true;
    tex.repeat.set(repeat[0] / size[0], repeat[1] / size[1]);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: m.roughness, metalness: m.metalness ?? 0 });
  }, [m, repeat[0], repeat[1]]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ───────── floor ───────── */
function Floor({ room }: { room: Room }) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape(room.points.map(([x, y]) => new THREE.Vector2(x / 1000, -y / 1000)));
    const g = new THREE.ShapeGeometry(shape);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [room.points]);
  const mat = useSurface(room.floorMaterial, [1, 1]);
  return <mesh geometry={geo} material={mat} receiveShadow onClick={(e) => (e.stopPropagation(), usePlanner.getState().select({ kind: "room", id: room.id }))} />;
}

/* ───────── walls with openings ───────── */
type WallRef = { group: THREE.Group; normal: THREE.Vector3; center: THREE.Vector3 };

function Walls({ plan, room, register }: { plan: Plan; room: Room; register: (w: WallRef | null, key: string) => void }) {
  const H = room.height / 1000;
  return (
    <>
      {walls(room).map((w) => {
        const len = w.length / 1000;
        const n = inwardNormal(room, w);
        const ops = openingsOnWall(plan, room, w);
        // pieces: [start, end, bottom, top] in metres along the wall
        const pieces: [number, number, number, number][] = [];
        let cursor = 0;
        for (const o of ops) {
          const s = (o.offset - o.width / 2) / 1000;
          const e = (o.offset + o.width / 2) / 1000;
          if (s > cursor) pieces.push([cursor, s, 0, H]);
          if (o.sill > 0) pieces.push([s, e, 0, o.sill / 1000]);
          const top = (o.sill + o.height) / 1000;
          if (top < H) pieces.push([s, e, top, H]);
          cursor = Math.max(cursor, e);
        }
        if (cursor < len) pieces.push([cursor, len, 0, H]);
        const key = `${room.id}-${w.index}`;
        return (
          <WallPiece
            key={key}
            id={key}
            room={room}
            origin={[w.a[0] / 1000, w.a[1] / 1000]}
            angle={w.angle}
            inward={n}
            pieces={pieces}
            openings={ops.map((o) => ({ kind: o.kind, s: (o.offset - o.width / 2) / 1000, e: (o.offset + o.width / 2) / 1000, b: o.sill / 1000, t: (o.sill + o.height) / 1000 }))}
            register={register}
          />
        );
      })}
    </>
  );
}

function WallPiece({
  id,
  room,
  origin,
  angle,
  inward,
  pieces,
  openings,
  register,
}: {
  id: string;
  room: Room;
  origin: [number, number];
  angle: number;
  inward: Pt;
  pieces: [number, number, number, number][];
  openings: { kind: "door" | "window"; s: number; e: number; b: number; t: number }[];
  register: (w: WallRef | null, key: string) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const len = pieces.reduce((m, p) => Math.max(m, p[1]), 0);
  const mat = useSurface(room.wallMaterial, [Math.max(len, 0.1), room.height / 1000]);
  // Group frame: x along the wall, y up, z = inward normal (room side)
  const rotY = -angle;
  const flip = Math.sign(-Math.sin(angle) * inward[0] + Math.cos(angle) * inward[1]) || 1; // inward = local +z or -z
  useEffect(() => {
    if (!ref.current) return;
    const g = ref.current;
    const normal = new THREE.Vector3(-inward[0], 0, -inward[1]); // outward
    const center = new THREE.Vector3(origin[0] + (Math.cos(angle) * len) / 2, room.height / 2000, origin[1] + (Math.sin(angle) * len) / 2);
    register({ group: g, normal, center }, id);
    return () => register(null, id);
  }, [id, origin, angle, inward, len, room.height, register]);

  return (
    <group ref={ref} position={[origin[0], 0, origin[1]]} rotation={[0, rotY, 0]}>
      {pieces.map(([s, e, b, t], i) => (
        <mesh key={i} position={[(s + e) / 2, (b + t) / 2, -flip * (WALL / 2)]} material={mat} castShadow receiveShadow>
          <boxGeometry args={[e - s, t - b, WALL]} />
        </mesh>
      ))}
      {openings.map((o, i) =>
        o.kind === "window" ? (
          <group key={`o${i}`}>
            <mesh position={[(o.s + o.e) / 2, (o.b + o.t) / 2, -flip * (WALL / 2)]}>
              <boxGeometry args={[o.e - o.s, o.t - o.b, 0.01]} />
              <meshPhysicalMaterial color="#cfe3ea" transmission={0.9} roughness={0.05} transparent opacity={0.25} />
            </mesh>
            <mesh position={[(o.s + o.e) / 2, o.b + 0.01, -flip * 0.0]}>
              <boxGeometry args={[o.e - o.s + 0.04, 0.03, 0.2]} />
              <meshStandardMaterial color="#efece6" />
            </mesh>
          </group>
        ) : (
          <mesh key={`o${i}`} position={[(o.s + o.e) / 2, o.t + 0.02, -flip * (WALL / 2)]}>
            <boxGeometry args={[o.e - o.s + 0.08, 0.04, WALL + 0.02]} />
            <meshStandardMaterial color="#e9e5df" />
          </mesh>
        ),
      )}
    </group>
  );
}

/* ───────── items ───────── */
function Items({ plan }: { plan: Plan }) {
  const productMap = usePlanner((s) => s.productMap);
  const selection = usePlanner((s) => s.selection);
  const evening = plan.lighting === "abend";
  let lights = 0;
  return (
    <>
      {plan.items.map((it) => {
        const p = productMap.get(it.productSlug);
        if (!p) return null;
        const room = plan.rooms.find((r) => {
          const pts = r.points as Pt[];
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i];
            const [xj, yj] = pts[j];
            if (yi > it.y !== yj > it.y && it.x < ((xj - xi) * (it.y - yi)) / (yj - yi) + xi) inside = !inside;
          }
          return inside;
        });
        const roomH = (room?.height ?? 2500) / 1000;
        const h = p.height / 1000;
        const y = p.mount === "ceiling" ? roomH - h - (p.shape === "lamp-pendant" ? 0.6 : 0) : (p.elevation ?? 0) / 1000;
        const color = p.variants.find((v) => v.id === it.variant)?.color ?? "#f4f2ee";
        const isLight = !!p.light && evening && lights < 8;
        if (isLight) lights++;
        return (
          <group
            key={it.id}
            position={[it.x / 1000, y, it.y / 1000]}
            rotation={[0, (-it.rotation * Math.PI) / 180, 0]}
            onClick={(e) => (e.stopPropagation(), usePlanner.getState().select({ kind: "item", id: it.id }))}
          >
            <ProductModel shape={p.shape} w={p.width / 1000} d={p.depth / 1000} h={h} color={color} selected={selection?.kind === "item" && selection.id === it.id} />
            {isLight && <pointLight position={[0, p.mount === "ceiling" ? -0.1 : h / 2, p.mount === "wall" ? 0.2 : 0]} intensity={(p.light!.lumen / 1000) * 1.6} distance={6} decay={2} color={p.light!.kelvin <= 3000 ? "#ffcf96" : "#fff1dc"} />}
          </group>
        );
      })}
    </>
  );
}

/* ───────── camera rigs ───────── */
function CameraRig({ plan, mode, wallRefs }: { plan: Plan; mode: "orbit" | "dollhouse" | "walk"; wallRefs: React.RefObject<Map<string, WallRef>> }) {
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  const controls = useRef<OrbitControlsImpl>(null);
  const reduced = useReducedMotion();
  const b = planBounds(plan);
  const center = useMemo(() => new THREE.Vector3((b.minX + b.maxX) / 2000, 1, (b.minY + b.maxY) / 2000), [b.minX, b.maxX, b.minY, b.maxY]);
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 1000;
  const fly = useRef<{ from: THREE.Vector3; to: THREE.Vector3; t: number } | null>(null);
  const keys = useRef(new Set<string>());
  const look = useRef({ yaw: 0, pitch: 0, dragging: false, x: 0, y: 0 });

  // Target positions per mode
  useEffect(() => {
    const camera = get().camera;
    const firstRoom = plan.rooms[0];
    const c = firstRoom ? centroid(firstRoom.points as Pt[]) : [center.x * 1000, center.z * 1000];
    if (mode === "walk") {
      camera.position.set(c[0] / 1000, EYE, c[1] / 1000);
      look.current.yaw = 0;
      look.current.pitch = 0;
      return;
    }
    let to: THREE.Vector3;
    if (mode === "dollhouse") {
      to = new THREE.Vector3(center.x + span * 0.7, span * 1.25 + 2, center.z + span * 0.9);
    } else {
      // Eye level from a corner of the first room, looking at its centre
      const corner = firstRoom ? (firstRoom.points[0] as Pt) : [b.minX, b.minY];
      const dir = new THREE.Vector2(c[0] - corner[0], c[1] - corner[1]).normalize();
      to = new THREE.Vector3((corner[0] + dir.x * 350) / 1000, EYE, (corner[1] + dir.y * 350) / 1000);
    }
    const target = mode === "orbit" && firstRoom ? new THREE.Vector3(c[0] / 1000, 1.1, c[1] / 1000) : center.clone();
    controls.current?.target.copy(target);
    if (reduced) {
      camera.position.copy(to);
      controls.current?.update();
    } else {
      fly.current = { from: mode === "orbit" ? new THREE.Vector3(center.x, span * 2 + 6, center.z + 0.01) : camera.position.clone(), to, t: 0 };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, plan.id]);

  // Walk mode input
  useEffect(() => {
    if (mode !== "walk") return;
    const el = gl.domElement;
    const kd = (e: KeyboardEvent) => keys.current.add(e.key.toLowerCase());
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const pd = (e: PointerEvent) => Object.assign(look.current, { dragging: true, x: e.clientX, y: e.clientY });
    const pm = (e: PointerEvent) => {
      const l = look.current;
      if (!l.dragging) return;
      l.yaw -= (e.clientX - l.x) * 0.004;
      l.pitch = Math.max(-1.2, Math.min(1.2, l.pitch - (e.clientY - l.y) * 0.004));
      l.x = e.clientX;
      l.y = e.clientY;
    };
    const pu = () => (look.current.dragging = false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, [mode, gl]);

  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  useFrame(({ camera }, dt) => {
    // Fly-in
    if (fly.current && mode !== "walk") {
      const f = fly.current;
      f.t = Math.min(1, f.t + dt / 1.8);
      camera.position.lerpVectors(f.from, f.to, ease(f.t));
      controls.current?.update();
      if (f.t >= 1) fly.current = null;
    }
    // Walk
    if (mode === "walk") {
      const l = look.current;
      camera.rotation.set(l.pitch, l.yaw, 0, "YXZ");
      const k = keys.current;
      const speed = (k.has("shift") ? 3 : 1.4) * dt;
      const fwd = new THREE.Vector3(-Math.sin(l.yaw), 0, -Math.cos(l.yaw));
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      if (k.has("w") || k.has("arrowup")) camera.position.addScaledVector(fwd, speed);
      if (k.has("s") || k.has("arrowdown")) camera.position.addScaledVector(fwd, -speed);
      if (k.has("a") || k.has("arrowleft")) camera.position.addScaledVector(right, -speed);
      if (k.has("d") || k.has("arrowright")) camera.position.addScaledVector(right, speed);
      camera.position.x = Math.max(b.minX / 1000, Math.min(b.maxX / 1000, camera.position.x));
      camera.position.z = Math.max(b.minY / 1000, Math.min(b.maxY / 1000, camera.position.z));
      camera.position.y = EYE;
    }
    // Dollhouse/orbit cut-away: hide walls between camera and room
    const map = wallRefs.current;
    if (!map) return;
    for (const w of map.values()) {
      if (mode === "walk") {
        w.group.visible = true;
        continue;
      }
      const toCam = camera.position.clone().sub(w.center).setY(0).normalize();
      const high = mode === "dollhouse" || camera.position.y > 2.6;
      w.group.visible = !(high && w.normal.dot(toCam) > 0.2);
    }
  });

  if (mode === "walk") return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      maxPolarAngle={mode === "dollhouse" ? Math.PI / 2.4 : Math.PI / 1.9}
      minDistance={0.5}
      maxDistance={span * 3 + 8}
      onStart={() => (fly.current = null)}
    />
  );
}

function Capture() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    sceneCapture.current = () => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/jpeg", 0.88);
    };
    return () => {
      sceneCapture.current = null;
    };
  }, [gl, scene, camera]);
  return null;
}

/** 3D view of the plan. Lazy-loaded (next/dynamic) only when the user switches to 3D. */
export default function Scene3D() {
  const plan = usePlanner((s) => s.plan)!;
  const mode = usePlanner((s) => s.camera);
  const wallRefs = useRef(new Map<string, WallRef>());
  const register = useMemo(
    () => (w: WallRef | null, key: string) => {
      if (w) wallRefs.current.set(key, w);
      else wallRefs.current.delete(key);
    },
    [],
  );
  const evening = plan.lighting === "abend";
  const b = planBounds(plan);
  const cx = (b.minX + b.maxX) / 2000;
  const cz = (b.minY + b.maxY) / 2000;
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 1000;

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [cx, span * 2 + 6, cz + 0.01], fov: 55, near: 0.05, far: 200 }}
      onPointerMissed={() => usePlanner.getState().select(null)}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <color attach="background" args={[evening ? "#1a1612" : "#ece9e3"]} />
      <hemisphereLight args={[evening ? "#3a2f25" : "#ffffff", evening ? "#120e0a" : "#d8d0c4", evening ? 0.25 : 0.8]} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={evening ? 0.15 : 1.6}
        color={evening ? "#9db4ff" : "#fff4e5"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-bias={-0.0004}
      />
      <Environment resolution={64} environmentIntensity={evening ? 0.15 : 0.5}>
        <Lightformer intensity={2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer intensity={1} color="#ffe6c7" position={[-5, 2, 0]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
      {plan.rooms.map((r) => (
        <group key={r.id}>
          <Floor room={r} />
          <Walls plan={plan} room={r} register={register} />
        </group>
      ))}
      <Items plan={plan} />
      <ContactShadows position={[cx, -0.001, cz]} scale={span * 2 + 4} opacity={0.35} blur={2} far={4} resolution={512} />
      <CameraRig plan={plan} mode={mode} wallRefs={wallRefs} />
      <Capture />
    </Canvas>
  );
}
