"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { CanvasTexture, CatmullRomCurve3, DoubleSide, Group, LatheGeometry, RepeatWrapping, SRGBColorSpace, TubeGeometry, Vector2, Vector3 } from "three";
import { useReducedMotion } from "@/lib/motion/hooks";

/*
 * Washbasin for the homepage hero, built from primitives (no copied manufacturer model). Metres; floor at y = 0.
 * Floating oak vanity (wood grain drawn on a canvas, two drawers with finger grooves, recessed plinth), a travertine-like
 * stone top with a bevelled edge, a thin-walled ceramic vessel basin with a chrome drain, a matte black tap with a lever
 * and a thin stream of water, and on the top a wooden tray with a soap dispenser and a cup with a toothbrush, a stack of
 * folded towels and a small plant.
 */

const TOP = 0.86; // height of the stone top
const CAB = { w: 0.9, d: 0.48, h: 0.38 };
const BLACK = "#1b1917";

/** small seeded random, so the textures are the same on every load */
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** oak grain: warm base with many fine, slightly wavy lines and a few darker streaks */
function useOak(base: string, seed: number) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    const rnd = seeded(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const y = rnd() * 512;
      const dark = rnd() > 0.82;
      g.strokeStyle = dark ? `rgba(70,45,22,${0.18 + rnd() * 0.2})` : `rgba(${rnd() > 0.5 ? "255,235,200" : "90,60,30"},${0.05 + rnd() * 0.1})`;
      g.lineWidth = dark ? 1 + rnd() * 2.5 : 0.6 + rnd() * 1.4;
      g.beginPath();
      const amp = 1 + rnd() * 5;
      const f = 0.004 + rnd() * 0.01;
      for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x * f + i) * amp);
      g.stroke();
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, [base, seed]);
}

/** stone: fine speckles and soft clouds */
function useStone() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    const rnd = seeded(1975);
    g.fillStyle = "#e9e3d8";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      const gr = g.createRadialGradient(rnd() * 512, rnd() * 512, 0, rnd() * 512, rnd() * 512, 60 + rnd() * 120);
      gr.addColorStop(0, `rgba(${rnd() > 0.5 ? "205,192,172" : "250,247,240"},0.35)`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 512);
    }
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(120,100,80,${rnd() * 0.25})`;
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

/** terry cloth: fine noise with soft horizontal ribs */
function useFabric(base: string, seed: number) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    const rnd = seeded(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 6) {
      g.fillStyle = "rgba(0,0,0,0.035)";
      g.fillRect(0, y, 256, 2);
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${rnd() * 0.18})` : `rgba(60,45,30,${rnd() * 0.12})`;
      g.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5);
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }, [base, seed]);
}

/** a folded towel: soft rounded block with the fold showing as a rounded front edge and a slight lip */
function Towel({ pos, rot = 0, color, seed }: { pos: [number, number, number]; rot?: number; color: string; seed: number }) {
  const map = useFabric(color, seed);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <RoundedBox args={[0.22, 0.04, 0.14]} radius={0.018} smoothness={5} position={[0, 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={map} roughness={1} />
      </RoundedBox>
      {/* the fold: a slightly thinner layer on top, set back a little */}
      <RoundedBox args={[0.214, 0.018, 0.128]} radius={0.009} smoothness={4} position={[0.002, 0.047, -0.004]} castShadow receiveShadow>
        <meshStandardMaterial map={map} roughness={1} />
      </RoundedBox>
    </group>
  );
}

function Ceramic({ color = "#fbfaf6" }: { color?: string }) {
  return <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={DoubleSide} />;
}
function Metal({ color = BLACK, rough = 0.38 }: { color?: string; rough?: number }) {
  return <meshPhysicalMaterial color={color} roughness={rough} metalness={0.85} clearcoat={0.3} />;
}

function Basin() {
  const geo = useMemo(() => {
    const p: Vector2[] = [];
    // outside: foot, belly, rim (thin wall), then the inside back down to the drain
    const out = [[0, 0], [0.06, 0], [0.075, 0.004], [0.13, 0.012], [0.172, 0.03], [0.196, 0.062], [0.206, 0.1], [0.208, 0.128], [0.207, 0.134], [0.204, 0.136]];
    const ins = [[0.201, 0.134], [0.199, 0.11], [0.19, 0.075], [0.168, 0.046], [0.125, 0.03], [0.06, 0.024], [0.02, 0.022], [0, 0.022]];
    for (const [x, y] of [...out, ...ins]) p.push(new Vector2(x, y));
    return new LatheGeometry(p, 128);
  }, []);
  return (
    <group position={[0.06, TOP + 0.014, 0.03]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <Ceramic />
      </mesh>
      <mesh position={[0, 0.0235, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.012, 0.022, 48]} />
        <Metal color="#d8d6d2" rough={0.18} />
      </mesh>
      <mesh position={[0, 0.023, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.012, 32]} />
        <meshStandardMaterial color="#3c3a37" />
      </mesh>
    </group>
  );
}

function Tap({ flowing }: { flowing: boolean }) {
  const spout = useMemo(() => {
    const c = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, 0.06, 0.006), new Vector3(0, 0.095, 0.05), new Vector3(0, 0.092, 0.13), new Vector3(0, 0.07, 0.165)]);
    return new TubeGeometry(c, 64, 0.0105, 20, false);
  }, []);
  const water = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (water.current) water.current.scale.x = water.current.scale.z = 1 + Math.sin(clock.elapsedTime * 18) * 0.06;
  });
  return (
    <group position={[0.06, TOP + 0.012, -0.165]}>
      {/* base rosette, body, spout, aerator, lever */}
      <mesh position={[0, 0.004, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.03, 0.008, 40]} />
        <Metal />
      </mesh>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.0155, 0.019, 0.27, 40]} />
        <Metal />
      </mesh>
      <mesh geometry={spout} position={[0, 0.27, 0]} castShadow>
        <Metal />
      </mesh>
      <mesh position={[0, 0.336, 0.165]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.012, 24]} />
        <Metal />
      </mesh>
      <group position={[0, 0.215, 0]} rotation={[0, 0, -0.35]}>
        <mesh position={[0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.0055, 0.0065, 0.07, 20]} />
          <Metal />
        </mesh>
      </group>
      {/* thin stream of water into the basin */}
      {flowing && (
        <group ref={water} position={[0, 0.245, 0.165]}>
          <mesh>
            <cylinderGeometry args={[0.0045, 0.0065, 0.17, 16, 1, true]} />
            <meshPhysicalMaterial color="#e6f3f6" roughness={0.05} transmission={0.6} transparent opacity={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Vanity() {
  const oak = useOak("#b98f5c", 7);
  const oakDark = useOak("#9a7348", 11);
  const stone = useStone();
  const y = TOP - 0.012 - CAB.h / 2;
  return (
    <group>
      {/* cabinet body and a recessed dark plinth line */}
      <RoundedBox args={[CAB.w, CAB.h, CAB.d]} radius={0.008} smoothness={3} position={[0, y, -0.012]} castShadow receiveShadow>
        <meshStandardMaterial map={oakDark} roughness={0.72} />
      </RoundedBox>
      <mesh position={[0, y - CAB.h / 2 + 0.004, CAB.d / 2 - 0.03]}>
        <boxGeometry args={[CAB.w - 0.04, 0.008, 0.02]} />
        <meshStandardMaterial color="#3a2a1a" />
      </mesh>
      {/* drawers: top shallow drawer across the width, two deep ones below, each with a finger groove */}
      {[
        { w: CAB.w - 0.012, h: 0.1, x: 0, yy: TOP - 0.012 - 0.06 },
        { w: CAB.w / 2 - 0.012, h: CAB.h - 0.14, x: -CAB.w / 4, yy: y - 0.06 },
        { w: CAB.w / 2 - 0.012, h: CAB.h - 0.14, x: CAB.w / 4, yy: y - 0.06 },
      ].map((dr, i) => (
        <group key={i}>
          <RoundedBox args={[dr.w, dr.h, 0.02]} radius={0.004} smoothness={3} position={[dr.x, dr.yy, CAB.d / 2 + 0.001]} castShadow receiveShadow>
            <meshStandardMaterial map={oak} roughness={0.6} />
          </RoundedBox>
          <mesh position={[dr.x, dr.yy + dr.h / 2 - 0.012, CAB.d / 2 + 0.0115]}>
            <boxGeometry args={[dr.w * 0.5, 0.008, 0.002]} />
            <meshStandardMaterial color="#4a3320" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* stone top with a slightly bevelled edge */}
      <RoundedBox args={[CAB.w + 0.04, 0.028, CAB.d + 0.03]} radius={0.007} smoothness={4} position={[0, TOP, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial map={stone} roughness={0.4} clearcoat={0.25} clearcoatRoughness={0.4} />
      </RoundedBox>

      {/* tray with soap dispenser and a cup with a toothbrush */}
      <group position={[-0.29, TOP + 0.014, -0.11]} rotation={[0, 0.25, 0]}>
        <RoundedBox args={[0.2, 0.014, 0.11]} radius={0.004} smoothness={3} position={[0, 0.007, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={oak} roughness={0.55} />
        </RoundedBox>
        <mesh position={[-0.045, 0.075, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.028, 0.12, 40]} />
          <Ceramic color="#efe9df" />
        </mesh>
        <mesh position={[-0.045, 0.145, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.01, 0.022, 20]} />
          <Metal />
        </mesh>
        <mesh position={[-0.032, 0.152, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.03, 12]} />
          <Metal />
        </mesh>
        <mesh position={[0.05, 0.052, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.026, 0.075, 40, 1, true]} />
          <Ceramic color="#3d3a36" />
        </mesh>
        <mesh position={[0.055, 0.12, 0.004]} rotation={[0.18, 0, -0.12]} castShadow>
          <cylinderGeometry args={[0.005, 0.005, 0.16, 12]} />
          <meshStandardMaterial color="#e9e4dc" roughness={0.5} />
        </mesh>
      </group>

      {/* stack of two folded towels */}
      <Towel pos={[0.33, TOP + 0.014, 0.07]} rot={-0.08} color="#d8ccba" seed={3} />
      <Towel pos={[0.335, TOP + 0.07, 0.072]} rot={0.06} color="#f1ebe1" seed={5} />

      {/* small plant in a stone pot */}
      <group position={[0.36, TOP + 0.014, -0.14]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.032, 0.09, 40]} />
          <meshStandardMaterial color="#cfc5b6" roughness={0.9} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.02, 0.13 + (i % 3) * 0.02, Math.sin(a) * 0.02]} rotation={[Math.sin(a) * 0.5, a, Math.cos(a) * 0.5]} castShadow>
              <sphereGeometry args={[0.028, 16, 10]} />
              <meshStandardMaterial color={i % 2 ? "#7f9278" : "#6c8166"} roughness={0.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** turns the piece gently left and right (never shows the back), still with reduced motion */
function Sway({ on, children }: { on: boolean; children: React.ReactNode }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (g.current && on) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.45;
  });
  return <group ref={g}>{children}</group>;
}

/** Transparent canvas: the hero's tiled wall shows behind it. Drag to turn. */
export default function Lavabo3D() {
  const reduced = useReducedMotion();
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [1.2, 1.55, 2.25], fov: 28 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-2.5, 3.5, 2.2]} intensity={1.8} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6} />
      <directionalLight position={[2.5, 1.5, 1]} intensity={0.35} color="#dfe9ff" />
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer intensity={1.4} color="#ffe2bd" position={[-4, 2, 1]} scale={[3, 3, 1]} />
        <Lightformer intensity={0.7} position={[4, 1, -2]} scale={[3, 3, 1]} />
        <Lightformer intensity={0.5} color="#cfe0ff" position={[0, 1, -4]} scale={[6, 2, 1]} />
      </Environment>
      <Sway on={!reduced}>
        <group position={[0, -0.05, 0]}>
          <Vanity />
          <Basin />
          <Tap flowing={!reduced} />
        </group>
      </Sway>
      <ContactShadows position={[0, -0.049, 0]} opacity={0.38} scale={2.6} blur={2.6} far={1.2} color="#4a3520" />
      <OrbitControls makeDefault enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3.4} maxPolarAngle={Math.PI / 2.3} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} target={[0, 0.74, 0]} />
    </Canvas>
  );
}
