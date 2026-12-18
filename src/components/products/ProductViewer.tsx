"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { ProductModel } from "@/components/three/ProductModel";
import type { PrimitiveShape } from "@/lib/data/types";
import { useReducedMotion } from "@/lib/motion/hooks";

/** Product 3D viewer. Environment is built from local Lightformers (no HDR download from a CDN). */
export default function ProductViewer({ shape, width, depth, height, color, glb }: { shape: PrimitiveShape; width: number; depth: number; height: number; color: string; glb?: string }) {
  const reduced = useReducedMotion();
  const w = width / 1000;
  const d = depth / 1000;
  const h = height / 1000;
  const size = Math.max(w, d, h);
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [size * 1.4, size * 1.1, size * 1.8], fov: 35 }} gl={{ antialias: true }}>
      <color attach="background" args={["#eceae4"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 2]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 4, 2]} scale={[6, 2, 1]} />
        <Lightformer intensity={1} color="#ffe6c7" position={[-4, 2, -1]} scale={[3, 3, 1]} />
      </Environment>
      <group position={[0, -h / 2, 0]}>
        <ProductModel shape={shape} w={w} d={d} h={h} color={color} glb={glb} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.45} scale={size * 4} blur={2.4} far={size * 2} />
      </group>
      <OrbitControls makeDefault enablePan={false} autoRotate={!reduced} autoRotateSpeed={0.8} minDistance={size * 0.9} maxDistance={size * 4} target={[0, 0, 0]} />
    </Canvas>
  );
}
