"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Interior view of one room for the Klima-Planer: the room is built to the entered size (cutaway, two walls open),
 * the recommended indoor units hang on the wall and blow a visible air stream (cool or warm) through the room.
 * No external assets. DPR ≤ 1.5, rendering stops off-screen, particles are one instanced mesh.
 */
export type KlimaSceneProps = { l: number; w: number; h: number; sun: 0 | 1 | 2; persons: number; units: number; heating: boolean; reduced: boolean };

const COOL = new THREE.Color("#5fb4c4");
const WARM = new THREE.Color("#d9793a");
const PER_UNIT = 46;
const WALL_COOL = new THREE.Color("#dfe6e4");
const WALL_WARM = new THREE.Color("#ead8c4");

function Air({ origins, heating, reduced, reach, h }: { origins: THREE.Vector3[]; heating: boolean; reduced: boolean; reach: number; h: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const n = origins.length * PER_UNIT;
  const seeds = useMemo(() => Array.from({ length: n }, (_, i) => ({ t: (i * 0.618) % 1, side: ((i * 0.37) % 1) - 0.5, speed: 0.16 + ((i * 0.29) % 1) * 0.12, wob: (i * 1.7) % 6.28 })), [n]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    mat.current?.color.lerp(heating ? WARM : COOL, reduced ? 1 : 1 - Math.exp(-dt * 4));
    const time = state.clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      const s = seeds[i];
      const o = origins[Math.floor(i / PER_UNIT)];
      const t = reduced ? s.t : (s.t + time * s.speed) % 1;
      // the stream leaves the unit, spreads and sinks (cool air) or first drops, then rises again (warm air)
      const x = o.x + 0.25 + t * reach;
      const fall = heating ? Math.sin(t * Math.PI) * 0.85 - t * 0.15 : t * t * 1.0 + t * 0.35;
      const y = Math.max(0.12, o.y - 0.12 - fall * (h - 0.6) * 0.75);
      const z = o.z + s.side * (0.5 + t * 1.6) + Math.sin(time * 0.8 + s.wob) * 0.05;
      dummy.position.set(x, y, z);
      const k = Math.sin(t * Math.PI);
      dummy.scale.setScalar(0.025 + k * 0.035);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, n]} key={n} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial ref={mat} color="#5fb4c4" transparent opacity={0.75} />
    </instancedMesh>
  );
}

function Room({ l, w, h, sun, persons, units, heating, reduced }: KlimaSceneProps) {
  const tint = useRef<THREE.MeshStandardMaterial>(null);
  const beam = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3);
    tint.current?.color.lerp(heating ? WALL_WARM : WALL_COOL, k);
    if (beam.current) beam.current.opacity += ((0.06 + sun * 0.09) - beam.current.opacity) * k;
  });
  // indoor units evenly along the left wall (x = 0), under the ceiling
  const origins = useMemo(() => Array.from({ length: units }, (_, i) => new THREE.Vector3(0.12, h - 0.32, ((i + 1) * w) / (units + 1))), [units, w, h]);
  const winW = Math.min(2.4, l * 0.45);
  const people = Math.min(6, persons);
  return (
    <group position={[-l / 2, 0, -w / 2]}>
      {/* floor: oak boards */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[l / 2, 0, w / 2]} receiveShadow>
        <planeGeometry args={[l, w]} />
        <meshStandardMaterial color="#b89a72" roughness={0.7} />
      </mesh>
      {/* back wall (z = 0) with window, left wall (x = 0) with the units */}
      <mesh position={[l / 2, h / 2, 0]} receiveShadow>
        <planeGeometry args={[l, h]} />
        <meshStandardMaterial ref={tint} color="#dfe6e4" roughness={0.95} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0, h / 2, w / 2]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#ebe7df" roughness={0.95} />
      </mesh>
      {/* wall edges, so the cutaway reads as a solid room */}
      <mesh position={[l / 2, h / 2, -0.075]}>
        <boxGeometry args={[l + 0.12, h, 0.12]} />
        <meshStandardMaterial color="#cfcabf" />
      </mesh>
      <mesh position={[-0.075, h / 2, w / 2]}>
        <boxGeometry args={[0.12, h, w]} />
        <meshStandardMaterial color="#cfcabf" />
      </mesh>
      {/* window + sun patch */}
      <mesh position={[l * 0.62, Math.min(h - 0.9, 1.45), 0.01]}>
        <planeGeometry args={[winW, 1.25]} />
        <meshBasicMaterial color="#f4f9ff" toneMapped={false} />
      </mesh>
      <mesh position={[l * 0.62, Math.min(h - 0.9, 1.45), 0.02]}>
        <boxGeometry args={[0.04, 1.25, 0.02]} />
        <meshStandardMaterial color="#4b4d49" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[l * 0.62, 0.012, Math.min(w - 0.3, 1.2)]}>
        <planeGeometry args={[winW, Math.min(w - 0.4, 2)]} />
        <meshBasicMaterial ref={beam} color="#ffd9a0" transparent opacity={0.12} />
      </mesh>
      {/* furniture for scale: sofa, rug, side table */}
      <group position={[Math.min(l - 1.3, l * 0.6), 0, Math.max(0.6, w * 0.28)]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[Math.min(2, l * 0.4), 0.44, 0.85]} />
          <meshStandardMaterial color="#8a8f88" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.55, -0.34]} castShadow>
          <boxGeometry args={[Math.min(2, l * 0.4), 0.5, 0.18]} />
          <meshStandardMaterial color="#7d827b" roughness={0.9} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[l * 0.55, 0.008, w * 0.6]}>
        <planeGeometry args={[Math.min(2.4, l * 0.5), Math.min(1.6, w * 0.4)]} />
        <meshStandardMaterial color="#d8d2c6" roughness={1} />
      </mesh>
      {/* people (abstract figures) */}
      {Array.from({ length: people }, (_, i) => {
        const x = l * (0.3 + ((i * 0.23) % 0.5));
        const z = w * (0.55 + ((i * 0.31) % 0.35));
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.72, 0]} castShadow>
              <capsuleGeometry args={[0.17, 0.95, 4, 12]} />
              <meshStandardMaterial color="#4b4d49" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.58, 0]} castShadow>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshStandardMaterial color="#4b4d49" roughness={0.8} />
            </mesh>
          </group>
        );
      })}
      {/* indoor units */}
      {origins.map((o, i) => (
        <group key={i} position={[0.11, o.y, o.z]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.28, 0.85]} />
            <meshStandardMaterial color="#f8f7f4" roughness={0.35} />
          </mesh>
          <mesh position={[0.1, -0.13, 0]}>
            <boxGeometry args={[0.04, 0.03, 0.74]} />
            <meshStandardMaterial color="#070604" />
          </mesh>
          <mesh position={[0.112, 0.06, 0.3]}>
            <circleGeometry args={[0.012, 12]} />
            <meshBasicMaterial color={heating ? "#d9793a" : "#5fb4c4"} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Air origins={origins} heating={heating} reduced={reduced} reach={Math.max(1.2, l - 0.8)} h={h} />
      <ContactShadows position={[l / 2, 0.01, w / 2]} scale={Math.max(l, w) * 1.6} blur={2.4} far={2} opacity={0.3} resolution={256} frames={1} key={`${l}-${w}-${people}`} />
    </group>
  );
}

function Fit({ d }: { d: number }) {
  const last = useRef(0);
  useFrame((state) => {
    if (last.current === d) return;
    last.current = d;
    state.camera.position.setLength(d * 1.19);
  });
  return null;
}

export default function KlimaScene(props: KlimaSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!host.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);
  const span = Math.max(props.l, props.w, props.h * 1.3);
  const d = span * 1.7 + 2.6;
  return (
    <div ref={host} className="absolute inset-0">
      <Canvas shadows dpr={[1, 1.5]} frameloop={visible ? "always" : "never"} camera={{ fov: 34, near: 0.1, far: 120, position: [d * 0.72, d * 0.55, d * 0.78] }}>
        <color attach="background" args={["#eceae4"]} />
        <hemisphereLight args={["#ffffff", "#9a9488", 0.85]} />
        <directionalLight position={[4, 7, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
        <Fit d={d} />
        <Room {...props} />
        <OrbitControls makeDefault enablePan={false} enableZoom={false} target={[0, props.h * 0.38, 0]} minPolarAngle={0.5} maxPolarAngle={1.45} minAzimuthAngle={0.1} maxAzimuthAngle={1.45} />
      </Canvas>
    </div>
  );
}
