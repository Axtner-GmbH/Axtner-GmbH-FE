"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Cutaway house for the photovoltaics page: the front wall is open, so the inside (inverter, storage,
 * light, heat pump) is what you look at; the roof carries the modules.
 * `step` 0…4 builds the system (rails → modules → inverter and storage → current flows), `day` 0…1 moves the sun.
 * At night the current comes from the storage. Schematic: no yields, no numbers. No external assets.
 */
export type SolarProps = { step: number; day: number; reduced: boolean };

const W = 8; // house width (x)
const D = 6; // depth (z)
const H = 2.7; // wall height
const RIDGE = 2.3; // roof rise
const SLOPE = Math.atan2(RIDGE, D / 2);
const SLOPE_LEN = Math.hypot(RIDGE, D / 2);
const COLS = 5;
const ROWS = 2;

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const back = (t: number) => {
  const c = Math.min(1, Math.max(0, t)) - 1;
  return 1 + 2.70158 * c * c * c + 1.70158 * c * c;
};

/** Progress 0…1 of a build stage; eases toward on/off. */
function useStage(on: boolean, reduced: boolean, speed = 1.1) {
  const v = useRef(on ? 1 : 0);
  useFrame((_, dt) => {
    const target = on ? 1 : 0;
    if (reduced) v.current = target;
    else v.current += Math.sign(target - v.current) * Math.min(Math.abs(target - v.current), dt * speed);
  });
  return v;
}

function Flow({ path, active, color, reduced, count = 9, speed = 0.35 }: { path: THREE.Vector3[]; active: boolean; color: string; reduced: boolean; count?: number; speed?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path, false, "catmullrom", 0.02), [path]);
  const line = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.018, 6), [curve]);
  useEffect(() => () => line.dispose(), [line]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const amount = useStage(active, reduced, 2);
  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    const t0 = reduced ? 0 : state.clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const t = (t0 + i / count) % 1;
      dummy.position.copy(curve.getPointAt(t));
      dummy.scale.setScalar(0.055 * amount.current * (0.6 + 0.4 * Math.sin(t * Math.PI)));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={line}>
        <meshStandardMaterial color="#4b4d49" roughness={0.6} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function House({ step, day, reduced }: SolarProps) {
  const rails = useStage(step >= 1, reduced);
  const modules = useStage(step >= 2, reduced, 0.55);
  const tech = useStage(step >= 3, reduced);
  const railRef = useRef<THREE.Group>(null);
  const panelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const techRef = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.MeshStandardMaterial>(null);
  const lampLight = useRef<THREE.PointLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunBall = useRef<THREE.Mesh>(null);
  const amb = useRef<THREE.HemisphereLight>(null);
  const cell = useRef<THREE.MeshStandardMaterial>(null);
  const charge = useRef<THREE.Mesh>(null);

  const elev = Math.sin(day * Math.PI); // 0 at sunrise/sunset, 1 at noon
  const isDay = elev > 0.12;
  const live = step >= 4;

  useFrame((_, dt) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
    // sun on an arc from east (−x) to west (+x)
    const a = day * Math.PI;
    const sx = -Math.cos(a) * 14;
    const sy = Math.max(-2, Math.sin(a) * 11);
    if (sun.current) {
      sun.current.position.set(sx + W / 2, sy + 1, 9);
      sun.current.intensity += (0.15 + elev * 2.2 - sun.current.intensity) * k;
    }
    sunBall.current?.position.set(sx * 0.62 + W / 2, sy * 0.75 + 2, -4);
    if (amb.current) amb.current.intensity += (0.35 + elev * 0.75 - amb.current.intensity) * k;
    // rails slide in along the roof
    if (railRef.current) railRef.current.scale.x = Math.max(0.0001, ease(rails.current));
    // modules drop one after the other and settle
    panelRefs.current.forEach((p, i) => {
      if (!p) return;
      const t = modules.current * (COLS * ROWS * 0.35 + 1) - i * 0.35;
      const e = back(t);
      p.visible = t > 0;
      p.position.y = 0.06 + (1 - e) * 1.6;
      p.rotation.z = (1 - ease(t)) * 0.25;
    });
    if (cell.current) cell.current.emissiveIntensity += ((live && isDay ? 0.25 + elev * 0.5 : 0) - cell.current.emissiveIntensity) * k;
    if (techRef.current) techRef.current.scale.setScalar(Math.max(0.0001, back(tech.current)));
    // the light inside burns as soon as current flows
    const on = live ? 1 : 0;
    if (lamp.current) lamp.current.emissiveIntensity += (on * 2.4 - lamp.current.emissiveIntensity) * k;
    if (lampLight.current) lampLight.current.intensity += (on * (isDay ? 1.2 : 3.2) - lampLight.current.intensity) * k;
    // storage level: fills by day, empties at night
    if (charge.current) {
      const target = live ? (isDay ? 0.95 : 0.3) : 0.08;
      charge.current.scale.y += (target - charge.current.scale.y) * (reduced ? 1 : 1 - Math.exp(-dt * 0.6));
    }
  });

  // module grid on the front roof slope (local roof space: x along the eave, y normal, z up the slope)
  const pw = (W - 1.6) / COLS;
  const ph = (SLOPE_LEN - 0.9) / ROWS;
  const panels = useMemo(() => Array.from({ length: COLS * ROWS }, (_, i) => ({ x: -W / 2 + 0.8 + pw * (i % COLS) + pw / 2, z: -SLOPE_LEN / 2 + 0.45 + ph * Math.floor(i / COLS) + ph / 2 })), [pw, ph]);

  // cable paths (world space of the house group)
  const INV = useMemo(() => new THREE.Vector3(6.6, 1.55, 0.25), []);
  const paths = useMemo(
    () => ({
      roof: [new THREE.Vector3(6.9, H + 1.2, 4.2), new THREE.Vector3(7.75, H + 0.4, 4.9), new THREE.Vector3(7.75, H - 0.1, 0.3), new THREE.Vector3(7.75, 1.9, 0.25), INV],
      storage: [INV, new THREE.Vector3(6.6, 1.2, 0.3), new THREE.Vector3(5.6, 1.15, 0.3), new THREE.Vector3(5.55, 0.95, 0.45)],
      lamp: [INV, new THREE.Vector3(6.6, H - 0.12, 0.25), new THREE.Vector3(2.6, H - 0.12, 0.25), new THREE.Vector3(2.6, H - 0.12, 2.6), new THREE.Vector3(2.6, H - 0.55, 2.6)],
      pump: [INV, new THREE.Vector3(6.9, 0.25, 0.3), new THREE.Vector3(7.7, 0.2, 1.2), new THREE.Vector3(7.7, 0.2, 4.2), new THREE.Vector3(8.9, 0.45, 4.2)],
    }),
    [INV],
  );
  const storageBack = useMemo(() => [...paths.storage].reverse(), [paths]);

  return (
    <group position={[-W / 2, 0, -D / 2]}>
      <hemisphereLight ref={amb} args={["#ffffff", "#b5ae9f", 0.9]} />
      <directionalLight ref={sun} intensity={2} color="#fff1dc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <mesh ref={sunBall}>
        <sphereGeometry args={[0.55, 24, 16]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>

      {/* garden + slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[W / 2, -0.02, D / 2]} receiveShadow>
        <circleGeometry args={[9, 48]} />
        <meshStandardMaterial color="#b9b7a3" roughness={1} />
      </mesh>
      <mesh position={[W / 2, 0.05, D / 2]} receiveShadow>
        <boxGeometry args={[W, 0.1, D]} />
        <meshStandardMaterial color="#b08a5e" roughness={0.7} />
      </mesh>
      {/* walls: back, left, right. The front is open. */}
      <mesh position={[W / 2, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, 0.16]} />
        <meshStandardMaterial color="#efece5" roughness={0.95} />
      </mesh>
      <mesh position={[0, H / 2, D / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.16, H, D]} />
        <meshStandardMaterial color="#e6e2d9" roughness={0.95} />
      </mesh>
      <mesh position={[W, H / 2, D / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.16, H, D]} />
        <meshStandardMaterial color="#e6e2d9" roughness={0.95} />
      </mesh>
      {/* partition: living room | technical room */}
      <mesh position={[5, H / 2, 1.6]} castShadow>
        <boxGeometry args={[0.1, H, 3.2]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.95} />
      </mesh>
      {/* ceiling edge (thin, so the room stays visible) */}
      <mesh position={[W / 2, H + 0.04, D / 2]}>
        <boxGeometry args={[W + 0.16, 0.08, D + 0.16]} />
        <meshStandardMaterial color="#d9d4c9" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {/* living room: sofa, table, lamp */}
      <mesh position={[1.9, 0.38, 1]} castShadow>
        <boxGeometry args={[2.2, 0.5, 0.9]} />
        <meshStandardMaterial color="#8a8f88" roughness={0.9} />
      </mesh>
      <mesh position={[1.9, 0.75, 0.62]} castShadow>
        <boxGeometry args={[2.2, 0.5, 0.18]} />
        <meshStandardMaterial color="#7d827b" roughness={0.9} />
      </mesh>
      <mesh position={[2.3, 0.3, 2.5]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 28]} />
        <meshStandardMaterial color="#6d5236" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.11, 2.3]}>
        <planeGeometry args={[3.2, 2.2]} />
        <meshStandardMaterial color="#d8d2c6" roughness={1} />
      </mesh>
      <mesh position={[2.6, H - 0.65, 2.6]}>
        <sphereGeometry args={[0.16, 20, 14]} />
        <meshStandardMaterial ref={lamp} color="#fff6e6" emissive="#ffc98a" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <pointLight ref={lampLight} position={[2.6, H - 0.75, 2.6]} intensity={0} distance={7} decay={1.6} color="#ffc98a" />

      {/* technical room: inverter on the wall, storage on the floor */}
      <group ref={techRef} position={[6.2, 0, 0.3]}>
        <mesh position={[0.4, 1.55, 0]} castShadow>
          <boxGeometry args={[0.6, 0.75, 0.2]} />
          <meshStandardMaterial color="#f8f7f4" roughness={0.4} />
        </mesh>
        <mesh position={[0.4, 1.72, 0.105]}>
          <planeGeometry args={[0.28, 0.12]} />
          <meshBasicMaterial color={live ? "#5fb4c4" : "#4b4d49"} toneMapped={false} />
        </mesh>
        <mesh position={[-0.65, 0.6, 0.12]} castShadow>
          <boxGeometry args={[0.7, 1.1, 0.36]} />
          <meshStandardMaterial color="#2a2926" roughness={0.5} />
        </mesh>
        <mesh ref={charge} position={[-0.65, 0.12, 0.305]} scale={[1, 0.08, 1]}>
          <boxGeometry args={[0.08, 0.92, 0.01]} />
          <meshBasicMaterial color="#5fb4c4" toneMapped={false} />
        </mesh>
      </group>
      {/* heat pump outside, on the right */}
      <mesh position={[9.1, 0.5, 4.2]} castShadow>
        <boxGeometry args={[0.55, 0.95, 1.2]} />
        <meshStandardMaterial color="#3a3b38" roughness={0.6} />
      </mesh>
      <mesh position={[9.385, 0.55, 4.2]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.12, 0.34, 28]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* roof: back slope, front slope with rails and modules */}
      <mesh position={[W / 2, H + RIDGE / 2, D / 4]} rotation={[-SLOPE, 0, 0]} castShadow>
        <boxGeometry args={[W + 0.5, 0.12, SLOPE_LEN + 0.25]} />
        <meshStandardMaterial color="#5c4a3e" roughness={0.85} />
      </mesh>
      <group position={[W / 2, H + RIDGE / 2, (D * 3) / 4]} rotation={[SLOPE, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[W + 0.5, 0.12, SLOPE_LEN + 0.25]} />
          <meshStandardMaterial color="#5c4a3e" roughness={0.85} />
        </mesh>
        <group ref={railRef} position={[-W / 2 + 0.6, 0, 0]}>
          {[-1, 1].flatMap((s) =>
            [0, 1].map((r) => (
              <mesh key={`${s}-${r}`} position={[(W - 1.2) / 2, 0.085, s * (ph / 2) * 0.55 + (r ? ph / 2 : -ph / 2)]}>
                <boxGeometry args={[W - 1.2, 0.04, 0.05]} />
                <meshStandardMaterial color="#c9ccd0" metalness={0.9} roughness={0.3} />
              </mesh>
            )),
          )}
        </group>
        {panels.map((p, i) => (
          <mesh
            key={i}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            position={[p.x, 0.06, p.z]}
            visible={false}
            castShadow
          >
            <boxGeometry args={[pw - 0.08, 0.05, ph - 0.08]} />
            {i === 0 ? <meshStandardMaterial ref={cell} attach="material" color="#16202e" emissive="#3b6fb0" emissiveIntensity={0} metalness={0.4} roughness={0.25} /> : <meshStandardMaterial color="#16202e" emissive="#3b6fb0" emissiveIntensity={live && isDay ? 0.25 + elev * 0.5 : 0} metalness={0.4} roughness={0.25} />}
          </mesh>
        ))}
      </group>
      {/* gable triangles left and right */}
      {[0, W].map((x) => (
        <mesh key={x} position={[x, H, D / 2]} rotation={[0, Math.PI / 2, 0]}>
          <shapeGeometry args={[gableShape()]} />
          <meshStandardMaterial color="#e6e2d9" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* current: roof → inverter, then to storage, light and heat pump. At night the storage feeds the house. */}
      {step >= 3 && (
        <>
          <Flow path={paths.roof} active={live && isDay} color="#ffd27a" reduced={reduced} speed={0.2 + elev * 0.35} />
          <Flow path={isDay ? paths.storage : storageBack} active={live} color="#5fb4c4" reduced={reduced} count={5} />
          <Flow path={paths.lamp} active={live} color="#ffd27a" reduced={reduced} />
          <Flow path={paths.pump} active={live} color="#d9793a" reduced={reduced} />
        </>
      )}
      <ContactShadows position={[W / 2, 0.0, D / 2]} scale={18} blur={2.6} far={3} opacity={0.3} resolution={256} frames={1} />
    </group>
  );
}

let gable: THREE.Shape | null = null;
function gableShape() {
  if (!gable) {
    gable = new THREE.Shape();
    gable.moveTo(-D / 2, 0);
    gable.lineTo(D / 2, 0);
    gable.lineTo(0, RIDGE);
    gable.closePath();
  }
  return gable;
}

export default function SolarScene(props: SolarProps) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!host.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);
  const night = Math.sin(props.day * Math.PI) <= 0.12;
  return (
    <div ref={host} className="absolute inset-0 transition-colors duration-(--duration-scene)" style={{ background: night ? "#1b2230" : "#dfe7ea" }}>
      <Canvas shadows dpr={[1, 1.5]} frameloop={visible ? "always" : "never"} camera={{ fov: 32, near: 0.1, far: 120, position: [6.5, 5.6, 14.2] }} gl={{ alpha: true, antialias: true }}>
        <House {...props} />
        <OrbitControls makeDefault enablePan={false} enableZoom={false} target={[0.4, 2.1, 0]} minPolarAngle={0.75} maxPolarAngle={1.45} minAzimuthAngle={-0.5} maxAzimuthAngle={0.95} />
      </Canvas>
    </div>
  );
}
