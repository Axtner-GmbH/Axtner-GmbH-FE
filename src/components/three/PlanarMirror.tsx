"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/** Real reflections cost one extra render per mirror, so only the planner scene switches them on. */
export const RealMirrors = createContext<{ resolution: number; wrap: (render: () => void) => void } | null>(null);

/** Reflector's own shader blends with a grey overlay, which shifts colours; a mirror only takes a little light away. */
const SHADER = {
  ...(Reflector as unknown as { ReflectorShader: { uniforms: object; vertexShader: string } }).ReflectorShader,
  fragmentShader: `
    uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv;
    void main() {
      gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb * color, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Set while the reflection probe renders: mirrors keep their last picture. */
export const mirrorPause = { on: false };
let busy = false;

/** Mirror glass: a true reflection of the room in the planner, polished metal elsewhere (product pages). */
export function PlanarMirror({ geometry, position }: { geometry: THREE.BufferGeometry; position: [number, number, number] }) {
  const ctx = useContext(RealMirrors);
  const mirror = useMemo(() => {
    if (!ctx) return null;
    const m = new Reflector(geometry, { textureWidth: ctx.resolution, textureHeight: ctx.resolution, multisample: 4, clipBias: 0.001, color: new THREE.Color().setRGB(0.93, 0.95, 0.94), shader: SHADER });
    const render = m.onBeforeRender as unknown as (this: THREE.Object3D, ...a: unknown[]) => void;
    m.onBeforeRender = function (this: THREE.Object3D, ...a: unknown[]) {
      if (busy || mirrorPause.on) return; // a mirror seen in a mirror shows its last picture
      busy = true;
      try {
        ctx.wrap(() => render.apply(this, a));
      } finally {
        busy = false;
      }
    } as typeof m.onBeforeRender;
    return m;
  }, [ctx, geometry]);
  useEffect(() => () => mirror?.dispose(), [mirror]);
  if (mirror) return <primitive object={mirror} position={position} />;
  return (
    <mesh geometry={geometry} position={position} castShadow>
      <meshStandardMaterial color="#eef2f3" metalness={0.92} roughness={0.04} envMapIntensity={1.6} />
    </mesh>
  );
}
