"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * The live mini-bath of the home hero (DESIGN-PLAN §6). A small bathroom corner in R3F:
 * the three choices (tile, fitting, light) tween the materials, the fitting drops in with
 * anticipation → settle, the tap can be opened with a click. Drag (or arrow keys on the wrapper)
 * turns the view. No external assets: geometry, textures and the environment are generated here.
 * Performance: DPR ≤ 1.5, render loop stops when off-screen, transform/uniform changes only.
 */

export type SceneChoice = { wall: string; metal: string; metalRough: number; light: string; lightWarmth: number };

const TARGET = new THREE.Vector3(1.25, 1.05, 0.3);
const RADIUS = 4.6;
/* One scene instance on the page: shared fitting material and tween targets live at module level (mutated only inside the render loop). */
const metal = new THREE.MeshStandardMaterial({ color: "#d5d8dc", metalness: 1, roughness: 0.12 });
const target = { wall: new THREE.Color(), metal: new THREE.Color(), light: new THREE.Color() };

/** White tiles with grey joints: tinted by material.color, so a colour change can be tweened. */
function useTileTexture(tileW: number, tileH: number, repeatX: number, repeatY: number, halfBond: boolean) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#b9b9b9";
    g.lineWidth = 3;
    const rows = halfBond ? 2 : 1;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const off = halfBond && r === 1 ? 128 : 0;
      g.strokeRect(off - 256, r * rh, 256, rh);
      g.strokeRect(off, r * rh, 256, rh);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.repeat.set(repeatX / tileW, repeatY / (halfBond ? tileH * 2 : tileH));
    return t;
  }, [tileW, tileH, repeatX, repeatY, halfBond]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Rig({ view, dragging }: { view: React.RefObject<{ az: number; pol: number }>; dragging: React.RefObject<boolean> }) {
  const cur = useRef({ az: 0.62, pol: 1.34 });
  useFrame((state, dt) => {
    const v = view.current;
    // gentle idle sway (stops while dragging); small, slow, transform only
    const sway = dragging.current ? 0 : Math.sin(state.clock.elapsedTime * 0.25) * 0.05;
    const k = 1 - Math.exp(-dt * 6);
    cur.current.az += (v.az + sway - cur.current.az) * k;
    cur.current.pol += (v.pol - cur.current.pol) * k;
    const { az, pol } = cur.current;
    const camera = state.camera;
    camera.position.set(TARGET.x + RADIUS * Math.sin(pol) * Math.sin(az), TARGET.y + RADIUS * Math.cos(pol), TARGET.z + RADIUS * Math.sin(pol) * Math.cos(az));
    camera.lookAt(TARGET);
  });
  return null;
}

function Room({ choice, reduced, water, onTap }: { choice: SceneChoice; reduced: boolean; water: boolean; onTap: () => void }) {
  const wallTex = useTileTexture(0.6, 0.3, 3.2, 2.5, true);
  const floorTex = useTileTexture(0.6, 0.6, 3.2, 2.6, false);
  const wallMat = useRef<THREE.MeshStandardMaterial>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const key = useRef<THREE.PointLight>(null);
  const fill = useRef<THREE.HemisphereLight>(null);
  const fitting = useRef<THREE.Group>(null);
  const shower = useRef<THREE.Group>(null);
  const stream = useRef<THREE.Mesh>(null);
  const drop = useRef(1); // 0 → 1 progress of the "fitting lands" animation
  const lastMetal = useRef(choice.metal);

  useEffect(() => {
    if (lastMetal.current !== choice.metal) {
      lastMetal.current = choice.metal;
      drop.current = reduced ? 1 : 0;
    }
  }, [choice.metal, reduced]);

  useFrame((_, dt) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
    target.wall.set(choice.wall);
    target.metal.set(choice.metal);
    target.light.set(choice.light);
    wallMat.current?.color.lerp(target.wall, k);
    metal.color.lerp(target.metal, k);
    metal.roughness += (choice.metalRough - metal.roughness) * k;
    if (led.current) led.current.emissive.lerp(target.light, k);
    if (key.current) {
      key.current.color.lerp(target.light, k);
      key.current.intensity += (5 + choice.lightWarmth * 3 - key.current.intensity) * k;
    }
    if (fill.current) fill.current.intensity += (0.55 - choice.lightWarmth * 0.15 - fill.current.intensity) * k;

    // fitting: drops from above, overshoots slightly, settles (anticipation → follow-through)
    if (drop.current < 1) drop.current = Math.min(1, drop.current + dt / 0.7);
    const t = drop.current;
    const back = 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2); // easeOutBack
    for (const g of [fitting.current, shower.current]) {
      if (!g) continue;
      g.position.y = (1 - back) * 0.35;
      g.scale.setScalar(0.85 + 0.15 * back);
    }
    // water stream grows / shrinks from the spout
    if (stream.current) {
      const s = stream.current.scale;
      s.y += ((water ? 1 : 0.0001) - s.y) * (reduced ? 1 : 1 - Math.exp(-dt * 9));
      stream.current.visible = s.y > 0.01;
    }
  });

  const ceramic = <meshStandardMaterial color="#f6f4ef" roughness={0.25} />;

  return (
    <group>
      {/* shell */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.6, 0, 1.3]} receiveShadow>
        <planeGeometry args={[3.2, 2.6]} />
        <meshStandardMaterial map={floorTex} color="#bdb5a6" roughness={0.75} />
      </mesh>
      <mesh position={[1.6, 1.25, 0]} receiveShadow>
        <planeGeometry args={[3.2, 2.5]} />
        <meshStandardMaterial ref={wallMat} map={wallTex} color={choice.wall} roughness={0.55} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 1.25, 1.3]} receiveShadow>
        <planeGeometry args={[2.6, 2.5]} />
        <meshStandardMaterial color="#e9e4da" roughness={0.95} />
      </mesh>

      {/* wall-hung oak vanity with a ceramic top and a vessel basin */}
      <mesh position={[1.05, 0.62, 0.26]} castShadow>
        <boxGeometry args={[1.25, 0.46, 0.48]} />
        <meshStandardMaterial color="#b08a5e" roughness={0.6} />
      </mesh>
      <mesh position={[1.05, 0.62, 0.503]}>
        <boxGeometry args={[0.012, 0.4, 0.004]} />
        <meshStandardMaterial color="#7d5f3d" />
      </mesh>
      <mesh position={[1.05, 0.875, 0.26]} castShadow>
        <boxGeometry args={[1.29, 0.05, 0.52]} />
        {ceramic}
      </mesh>
      <mesh position={[0.78, 0.97, 0.27]} castShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.14, 40]} />
        {ceramic}
      </mesh>
      <mesh position={[0.78, 1.035, 0.27]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.175, 40]} />
        <meshStandardMaterial color="#d9d6cf" roughness={0.2} />
      </mesh>

      {/* fitting (clickable: opens the water) */}
      <group ref={fitting}>
        <group
          position={[0.78, 0.9, 0.065]}
          onClick={(e) => {
            e.stopPropagation();
            onTap();
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <mesh position={[0, 0.17, 0]} material={metal} castShadow>
            <cylinderGeometry args={[0.018, 0.022, 0.34, 20]} />
          </mesh>
          <mesh position={[0, 0.33, 0.085]} rotation={[Math.PI / 2, 0, 0]} material={metal} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.19, 16]} />
          </mesh>
          <mesh position={[0.045, 0.2, 0]} rotation={[0, 0, -0.5]} material={metal}>
            <boxGeometry args={[0.07, 0.012, 0.018]} />
          </mesh>
          {/* invisible, larger hit area */}
          <mesh position={[0, 0.2, 0.06]} visible={false}>
            <boxGeometry args={[0.22, 0.46, 0.3]} />
          </mesh>
          <mesh ref={stream} position={[0, 0.325, 0.175]} scale={[1, 0.0001, 1]} visible={false}>
            <cylinderGeometry args={[0.007, 0.009, 0.19, 10]} />
            <meshStandardMaterial color="#9fd0d4" transparent opacity={0.75} roughness={0.05} />
          </mesh>
        </group>
      </group>

      {/* round mirror with a light line */}
      <mesh position={[0.78, 1.68, 0.012]}>
        <circleGeometry args={[0.4, 56]} />
        <meshStandardMaterial color="#eef3f3" metalness={1} roughness={0.06} envMapIntensity={1.25} />
      </mesh>
      <mesh position={[0.78, 1.68, 0.008]} material={metal}>
        <ringGeometry args={[0.4, 0.418, 56]} />
      </mesh>
      <mesh position={[0.78, 2.2, 0.03]}>
        <boxGeometry args={[0.9, 0.025, 0.03]} />
        <meshStandardMaterial ref={led} color="#ffffff" emissive={choice.light} emissiveIntensity={2.4} toneMapped={false} />
      </mesh>

      {/* walk-in shower: glass panel + rain head */}
      <mesh position={[2.05, 1.02, 0.55]}>
        <boxGeometry args={[0.012, 2.04, 1.1]} />
        <meshStandardMaterial color="#d9eef0" transparent opacity={0.13} roughness={0.05} metalness={0.3} depthWrite={false} />
      </mesh>
      <mesh position={[2.05, 2.045, 0.55]} material={metal}>
        <boxGeometry args={[0.018, 0.018, 1.1]} />
      </mesh>
      <group ref={shower}>
        <mesh position={[2.6, 2.12, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
          <cylinderGeometry args={[0.012, 0.012, 0.4, 12]} />
        </mesh>
        <mesh position={[2.6, 2.1, 0.4]} material={metal} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.018, 36]} />
        </mesh>
        <mesh position={[2.6, 1.15, 0.03]} material={metal}>
          <boxGeometry args={[0.07, 0.16, 0.03]} />
        </mesh>
      </group>

      {/* towel + mat (soft accents) */}
      <mesh position={[0.012, 1.05, 1.2]}>
        <boxGeometry args={[0.02, 0.62, 0.36]} />
        <meshStandardMaterial color="#8fa9a6" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.85, 0.006, 0.98]}>
        <planeGeometry args={[0.95, 0.55]} />
        <meshStandardMaterial color="#d8d2c6" roughness={1} />
      </mesh>

      {/* light: one key from the top-left (matches the UI shadows), tinted by the light choice */}
      <hemisphereLight ref={fill} args={["#ffffff", "#8a8377", 0.5]} />
      <pointLight ref={key} position={[0.6, 2.25, 1.5]} intensity={6} distance={7} decay={1.6} color={choice.light} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
      <ContactShadows position={[1.2, 0.008, 0.8]} scale={4.2} blur={2.6} far={1.2} opacity={0.32} resolution={256} frames={1} />
      <Environment resolution={128} frames={1}>
        {/* a closed warm-grey room, so mirror and chrome always have something to reflect */}
        <mesh scale={30}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#8f887c" side={THREE.BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={3.2} position={[-2, 3, 3]} scale={[5, 4, 1]} color="#fff3e2" />
        <Lightformer form="rect" intensity={1.6} position={[4, 1.5, 2]} scale={[3, 4, 1]} color="#dfe9ee" />
        <Lightformer form="rect" intensity={1.2} position={[1, 1.4, 5]} scale={[7, 3, 1]} color="#f3ede2" />
      </Environment>
    </group>
  );
}

export default function MiniBadScene({
  choice,
  reduced,
  view,
  dragging,
  onReady,
}: {
  choice: SceneChoice;
  reduced: boolean;
  view: React.RefObject<{ az: number; pol: number }>;
  dragging: React.RefObject<boolean>;
  onReady: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [water, setWater] = useState(false);

  // stop rendering when the hero is scrolled away or the tab is hidden
  useEffect(() => {
    if (!host.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);
  // the water closes by itself (no endless loop)
  useEffect(() => {
    if (!water) return;
    const t = setTimeout(() => setWater(false), 4000);
    return () => clearTimeout(t);
  }, [water]);

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 30, near: 0.1, far: 30, position: [4, 2, 4] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.95;
          onReady();
        }}
      >
        <color attach="background" args={["#1a1814"]} />
        <Rig view={view} dragging={dragging} />
        <Room choice={choice} reduced={reduced} water={water} onTap={() => setWater((w) => !w)} />
      </Canvas>
    </div>
  );
}
