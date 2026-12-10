"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  CurvePath,
  DoubleSide,
  Group,
  LineCurve3,
  Mesh,
  QuadraticBezierCurve3,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type MeshStandardMaterial,
} from "three";

/*
 * "Der Installationsraum": a cutaway room built from simple shapes (no copied products). Metres, floor at y = 0.
 * Left a tiled bathroom (walk-in shower with water, towel radiator, oak vanity), right the plant room (heat pump unit
 * with a red live light, water filter, control panel), between them the copper heating pipes, the blue water line,
 * and in the cut-away floor the underfloor heating loop. Heat (copper → red) and water (blue) travel along the pipes.
 * `focus` picks the part a page is about (reusable later for Bad / Heizung / Haustechnik pages); `hover` lights a part.
 */

export type Zone = "bad" | "heizung" | "haustechnik";
export type Label = { zone: Zone; title: string; href: string };

const C = {
  ink: "#070604",
  keramik: "#f8f7f4",
  kalk: "#eceae4",
  fuge: "#d3d0c8",
  signal: "#cb241e",
  wasser: "#2c6a6e",
  wasserHell: "#7fc4cc",
  kupfer: "#9c5a32",
  eiche: "#b08a5e",
};

/** Where each part is, for the floating labels and the camera focus. */
const ANCHOR: Record<Zone, [number, number, number]> = {
  bad: [-1.05, 2.2, -0.55],
  heizung: [1.0, 1.95, -0.6],
  haustechnik: [1.42, 1.62, -0.95],
};
const CAMERA: Record<Zone | "alle", { pos: [number, number, number]; target: [number, number, number] }> = {
  alle: { pos: [2.5, 2.35, 4.1], target: [0, 0.85, -0.25] },
  bad: { pos: [0.6, 1.9, 3.2], target: [-0.6, 0.9, -0.5] },
  heizung: { pos: [3.0, 2.0, 2.8], target: [0.5, 0.9, -0.4] },
  haustechnik: { pos: [3.2, 1.9, 2.4], target: [1.0, 0.9, -0.6] },
};

/* ───────── helpers ───────── */

/** A pipe route: straight runs with rounded bends (radius r). */
function route(points: [number, number, number][], r = 0.08) {
  const p = points.map((v) => new Vector3(...v));
  const path = new CurvePath<Vector3>();
  let from = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const inDir = p[i].clone().sub(p[i - 1]).normalize();
    const outDir = p[i + 1].clone().sub(p[i]).normalize();
    const a = p[i].clone().sub(inDir.multiplyScalar(r));
    const b = p[i].clone().add(outDir.multiplyScalar(r));
    path.add(new LineCurve3(from, a));
    path.add(new QuadraticBezierCurve3(a, p[i], b));
    from = b;
  }
  path.add(new LineCurve3(from, p[p.length - 1]));
  return path;
}

/** Wall tiles: light ceramic with grout lines, drawn once on a canvas. */
function useTiles() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = C.fuge;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        const grad = g.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128);
        grad.addColorStop(0, "#fbfaf7");
        grad.addColorStop(1, "#efece6");
        g.fillStyle = grad;
        g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, []);
}

/* ───────── pipes with travelling flow ───────── */

function Pipe({
  path,
  color,
  flowColor,
  glow,
  radius = 0.02,
  count = 10,
  speed = 0.12,
  running,
}: {
  path: CurvePath<Vector3>;
  color: string;
  flowColor: string;
  glow: number;
  radius?: number;
  count?: number;
  speed?: number;
  running: boolean;
}) {
  const dots = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed;
    dots.current.forEach((m, i) => {
      if (!m) return;
      const u = running ? (t + i / count) % 1 : i / count;
      m.position.copy(path.getPointAt(u));
    });
  });
  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[path, 240, radius, 14, false]} />
        <meshPhysicalMaterial color={color} metalness={0.75} roughness={0.32} clearcoat={0.4} emissive={flowColor} emissiveIntensity={0.08 + glow * 0.45} />
      </mesh>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={(m) => void (dots.current[i] = m)}>
          <sphereGeometry args={[radius * 1.35, 12, 8]} />
          <meshBasicMaterial color={flowColor} transparent opacity={0.35 + glow * 0.6} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ───────── bathroom ───────── */

function Shower({ glow, running }: { glow: number; running: boolean }) {
  const drops = useRef<Group>(null);
  const N = 22;
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ x: Math.sin(i * 12.9) * 0.11, z: Math.cos(i * 7.3) * 0.11, o: (i * 0.37) % 1 })), []);
  useFrame(({ clock }) => {
    if (!drops.current) return;
    drops.current.children.forEach((m, i) => {
      const s = seeds[i];
      const u = running ? (clock.elapsedTime * 1.1 + s.o) % 1 : s.o;
      m.position.set(s.x, 1.86 - u * 1.8, s.z);
    });
  });
  return (
    <group position={[-1.15, 0, -0.62]}>
      {/* tray, rail, arm and rain head */}
      <mesh position={[0, 0.01, 0.05]} receiveShadow>
        <boxGeometry args={[0.8, 0.02, 0.9]} />
        <meshStandardMaterial color="#e2ddd3" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.95, -0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.25, 12]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.93, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.02, 40]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.05, -0.4]} castShadow>
        <boxGeometry args={[0.12, 0.12, 0.04]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.8} roughness={0.35} />
      </mesh>
      {/* water */}
      <group ref={drops}>
        {seeds.map((_, i) => (
          <mesh key={i}>
            <cylinderGeometry args={[0.004, 0.004, 0.09, 6]} />
            <meshBasicMaterial color={C.wasserHell} transparent opacity={0.45 + glow * 0.4} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* glass panel */}
      <mesh position={[0.42, 1.0, 0.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.85, 1.95]} />
        <meshPhysicalMaterial color="#dfeeee" transparent opacity={0.18} roughness={0.05} side={DoubleSide} />
      </mesh>
      <mesh position={[0.42, 1.98, 0]}>
        <boxGeometry args={[0.02, 0.02, 0.85]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  );
}

function TowelRadiator({ glow }: { glow: number }) {
  const bars = [0.5, 0.62, 0.74, 0.86, 0.98, 1.1, 1.22, 1.34];
  return (
    <group position={[-0.43, 0, -1.0]}>
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 1.1, 14]} />
          <meshPhysicalMaterial color={C.ink} metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {bars.map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.28, 12]} />
          <meshPhysicalMaterial color={C.ink} metalness={0.7} roughness={0.4} emissive={C.signal} emissiveIntensity={glow * 1.2} />
        </mesh>
      ))}
    </group>
  );
}

function Vanity() {
  return (
    <group position={[0.08, 0, -0.85]}>
      <RoundedBox args={[0.6, 0.32, 0.42]} radius={0.01} position={[0, 0.66, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.eiche} roughness={0.65} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.025, 0.44]} radius={0.006} position={[0, 0.835, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#ece6dc" roughness={0.35} clearcoat={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.9, 0.03]} castShadow>
        <cylinderGeometry args={[0.15, 0.11, 0.11, 40, 1, true]} />
        <meshPhysicalMaterial color="#fbfaf6" roughness={0.18} clearcoat={1} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.98, -0.16]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.28, 16]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.85} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.11, -0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.13, 12]} />
        <meshPhysicalMaterial color={C.ink} metalness={0.85} roughness={0.35} />
      </mesh>
      {/* mirror */}
      <RoundedBox args={[0.5, 0.7, 0.02]} radius={0.02} position={[0, 1.55, -0.2]}>
        <meshPhysicalMaterial color="#dfe7e7" metalness={0.9} roughness={0.08} />
      </RoundedBox>
    </group>
  );
}

/* ───────── plant room ───────── */

function HeatUnit({ glow, running }: { glow: number; running: boolean }) {
  const led = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (led.current) led.current.emissiveIntensity = running ? 1.6 + Math.sin(clock.elapsedTime * 3) * 0.9 : 2;
  });
  return (
    <group position={[1.0, 0, -0.68]}>
      <RoundedBox args={[0.6, 1.62, 0.58]} radius={0.04} smoothness={4} position={[0, 0.83, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#fbfaf7" roughness={0.3} clearcoat={0.5} emissive={C.signal} emissiveIntensity={glow * 0.05} />
      </RoundedBox>
      <RoundedBox args={[0.34, 0.14, 0.02]} radius={0.01} position={[0, 1.35, 0.295]}>
        <meshStandardMaterial color={C.ink} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0.12, 1.35, 0.307]}>
        <circleGeometry args={[0.014, 20]} />
        <meshStandardMaterial ref={led} color={C.signal} emissive={C.signal} emissiveIntensity={2} toneMapped={false} />
      </mesh>
      {[0.95, 1.0].map((y) => (
        <mesh key={y} position={[0, y, 0.292]}>
          <boxGeometry args={[0.44, 0.008, 0.004]} />
          <meshStandardMaterial color={C.fuge} />
        </mesh>
      ))}
    </group>
  );
}

function Technik({ glow }: { glow: number }) {
  return (
    <group>
      {/* control panel on the wall */}
      <RoundedBox args={[0.22, 0.28, 0.04]} radius={0.012} position={[1.42, 1.32, -1.03]} castShadow>
        <meshPhysicalMaterial color="#fbfaf7" roughness={0.3} />
      </RoundedBox>
      <mesh position={[1.42, 1.36, -1.008]}>
        <planeGeometry args={[0.16, 0.11]} />
        <meshStandardMaterial color={C.ink} emissive={C.wasser} emissiveIntensity={0.25 + glow * 1.6} toneMapped={false} />
      </mesh>
      {/* water filter */}
      <mesh position={[1.42, 0.42, -0.98]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.34, 28]} />
        <meshPhysicalMaterial color="#eef4f4" roughness={0.15} transmission={0.4} thickness={0.1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[1.42, 0.62, -0.98]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.06, 28]} />
        <meshStandardMaterial color={C.wasser} emissive={C.wasser} emissiveIntensity={glow * 0.8} />
      </mesh>
    </group>
  );
}

/* ───────── room shell ───────── */

function Room() {
  const tiles = useTiles();
  const wallTiles = useMemo(() => {
    const t = tiles.clone();
    t.repeat.set(2.05 / 0.3, 2.1 / 0.3);
    t.needsUpdate = true;
    return t;
  }, [tiles]);
  return (
    <group>
      {/* floor: base, and the screed cut away at the front left to show the underfloor heating */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[3.3, 0.06, 2.3]} />
        <meshStandardMaterial color="#cfc8bb" roughness={0.9} />
      </mesh>
      <mesh position={[-0.6, -0.055, 0.7]} receiveShadow>
        <boxGeometry args={[2.1, 0.012, 0.8]} />
        <meshStandardMaterial color="#e9e3d6" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.03, -0.4]} receiveShadow castShadow>
        <boxGeometry args={[3.3, 0.06, 1.5]} />
        <meshStandardMaterial color="#e6e1d8" roughness={0.75} />
      </mesh>
      <mesh position={[1.05, -0.03, 0.7]} receiveShadow castShadow>
        <boxGeometry args={[1.2, 0.06, 0.8]} />
        <meshStandardMaterial color="#e6e1d8" roughness={0.75} />
      </mesh>
      {/* back wall: tiles in the bathroom, limestone plaster in the plant room */}
      <mesh position={[-0.6, 1.05, -1.15]} receiveShadow>
        <boxGeometry args={[2.1, 2.2, 0.1]} />
        <meshStandardMaterial map={wallTiles} roughness={0.35} />
      </mesh>
      <mesh position={[1.05, 1.05, -1.15]} receiveShadow>
        <boxGeometry args={[1.2, 2.2, 0.1]} />
        <meshStandardMaterial color={C.kalk} roughness={0.95} />
      </mesh>
      {/* partition between bathroom and plant room, cut at the front */}
      <mesh position={[0.45, 1.05, -0.72]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 2.2, 0.76]} />
        <meshStandardMaterial color={C.keramik} roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 2.155, -0.72]}>
        <boxGeometry args={[0.104, 0.012, 0.764]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
    </group>
  );
}

/* ───────── the whole scene ───────── */

function Scene({
  focus,
  hover,
  running,
  labels,
  onHover,
  onOpen,
}: {
  focus: Zone | "alle";
  hover: Zone | null;
  running: boolean;
  labels: Label[];
  onHover: (z: Zone | null) => void;
  onOpen: (href: string) => void;
}) {
  const sway = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (sway.current && running) sway.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.12;
  });
  // how strongly each part glows: the hovered one most, the page's focus a bit, the rest calm
  const glow = (z: Zone) => (hover === z ? 1 : hover ? 0.05 : focus === z ? 0.6 : focus === "alle" ? 0.35 : 0.1);

  const paths = useMemo(
    () => ({
      flow: route([[0.9, 1.64, -0.75], [0.9, 2.0, -0.75], [0.9, 2.0, -1.04], [-0.43, 2.0, -1.04], [-0.43, 1.5, -1.04]]),
      back: route([[-0.29, 0.4, -1.0], [-0.29, 0.14, -1.0], [0.78, 0.14, -1.0], [0.78, 0.14, -0.68], [0.7, 0.14, -0.68]]),
      floor: route(
        [
          [1.15, 0.1, -0.38],
          [1.15, -0.04, -0.38],
          [1.15, -0.04, 1.0],
          [0.3, -0.04, 1.0],
          [-1.5, -0.04, 1.0],
          [-1.5, -0.04, 0.85],
          [0.25, -0.04, 0.85],
          [0.25, -0.04, 0.7],
          [-1.5, -0.04, 0.7],
          [-1.5, -0.04, 0.55],
          [0.25, -0.04, 0.55],
          [0.25, -0.04, 0.4],
          [-1.5, -0.04, 0.4],
        ],
        0.06,
      ),
      water: route([[1.62, 0.24, -1.04], [1.42, 0.24, -1.04], [-1.15, 0.24, -1.04], [-1.15, 1.05, -1.04]]),
      basin: route([[0.08, 0.24, -1.04], [0.08, 0.6, -1.04]]),
    }),
    [],
  );

  return (
    <group ref={sway}>
      <Room />
      <Shower glow={glow("bad")} running={running} />
      <TowelRadiator glow={glow("heizung")} />
      <Vanity />
      <HeatUnit glow={glow("heizung")} running={running} />
      <Technik glow={glow("haustechnik")} />
      <Pipe path={paths.flow} color={C.kupfer} flowColor="#ff5a2a" glow={glow("heizung")} running={running} count={12} />
      <Pipe path={paths.back} color={C.kupfer} flowColor="#d58a52" glow={glow("heizung") * 0.6} running={running} count={10} />
      <Pipe path={paths.floor} color={C.kupfer} flowColor="#ff7a3a" glow={glow("heizung")} running={running} radius={0.014} count={34} speed={0.04} />
      <Pipe path={paths.water} color="#3d7f84" flowColor={C.wasserHell} glow={Math.max(glow("bad"), glow("haustechnik"))} running={running} count={16} speed={0.1} />
      <Pipe path={paths.basin} color="#3d7f84" flowColor={C.wasserHell} glow={glow("bad")} running={running} count={3} />

      {labels.map((l) => (
        <Html key={l.zone} position={ANCHOR[l.zone]} center zIndexRange={[30, 0]}>
          <a
            href={l.href}
            onClick={(e) => {
              e.preventDefault();
              onOpen(l.href);
            }}
            onMouseEnter={() => onHover(l.zone)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(l.zone)}
            onBlur={() => onHover(null)}
            className="group inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-chip bg-white/95 px-4 py-2 text-sm font-bold text-ink shadow-2 ring-1 ring-fuge backdrop-blur-sm transition-[box-shadow] duration-(--duration-short) hover:ring-ink focus-visible:outline-2 focus-visible:outline-signal"
          >
            <span aria-hidden className={l.zone === "bad" ? "size-2.5 rounded-full bg-wasser" : l.zone === "heizung" ? "size-2.5 rounded-full bg-signal" : "size-2.5 rounded-full bg-schiefer"} />
            {l.title}
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 transition-transform duration-(--duration-short) group-hover:translate-x-1">
              <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
            </svg>
          </a>
        </Html>
      ))}
    </group>
  );
}

export default function Installationsraum3D({
  focus = "alle",
  hover,
  running,
  labels = [],
  onHover,
  onOpen,
}: {
  focus?: Zone | "alle";
  hover: Zone | null;
  running: boolean;
  labels?: Label[];
  onHover: (z: Zone | null) => void;
  onOpen: (href: string) => void;
}) {
  const cam = CAMERA[focus];
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={running ? "always" : "demand"}
      camera={{ position: cam.pos, fov: 30 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[-2.5, 4, 3]} intensity={1.7} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6} />
      <directionalLight position={[3, 2, 2]} intensity={0.4} color="#dfe9ff" />
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer intensity={1.2} color="#ffe2bd" position={[-4, 2, 1]} scale={[3, 3, 1]} />
        <Lightformer intensity={0.6} position={[4, 1, -2]} scale={[3, 3, 1]} />
      </Environment>
      <Scene focus={focus} hover={hover} running={running} labels={labels} onHover={onHover} onOpen={onOpen} />
      <ContactShadows position={[0, -0.121, 0]} opacity={0.35} scale={6} blur={2.6} far={1.5} color="#4a3520" />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        target={cam.target}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.15}
        minAzimuthAngle={-0.15}
        maxAzimuthAngle={0.85}
      />
    </Canvas>
  );
}
