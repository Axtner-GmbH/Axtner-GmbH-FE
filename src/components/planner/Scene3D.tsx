"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { RealMirrors } from "@/components/three/PlanarMirror";
import { planBounds } from "@/lib/planner/geometry";
import { mainRoom } from "@/lib/planner/offer";
import { useFloorPlan, usePlanner } from "@/lib/planner/store";
import { ItemKeys, Items } from "./scene/Items";
import { Light } from "./scene/Light";
import { CameraRig } from "./scene/Rig";
import { Rooms } from "./scene/Rooms";
import { withWholeRoom } from "./scene/shared";
import { SceneTools } from "./scene/Tools";

/** Browsers without a usable graphics card draw WebGL on the processor: only the light version is fluid there. */
function softwareRendering() {
  const gl = document.createElement("canvas").getContext("webgl2");
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "";
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|software|basic render/i.test(name);
}

/** Full quality (ambient occlusion, real mirrors) unless the device or the visitor asks for less. */
const strongDevice = () =>
  typeof window !== "undefined" &&
  (navigator.hardwareConcurrency ?? 4) >= 4 &&
  document.documentElement.dataset.quality !== "reduziert" &&
  !window.matchMedia("(prefers-reduced-data: reduce)").matches &&
  !softwareRendering();

/**
 * 3D view of the plan. Lazy-loaded (next/dynamic) only when the user switches to 3D.
 * Frames are drawn on demand: nothing is computed while nothing moves.
 */
export default function Scene3D() {
  const plan = useFloorPlan();
  const mode = usePlanner((s) => s.camera);
  const viewId = usePlanner((s) => s.viewRoom);
  const placing = usePlanner((s) => s.placing);
  const [strong] = useState(strongDevice);
  const evening = plan.lighting === "abend";
  const b = planBounds(plan);
  const cx = (b.minX + b.maxX) / 2000;
  const cz = (b.minY + b.maxY) / 2000;
  const center = useMemo<[number, number]>(() => [cx, cz], [cx, cz]);
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 1000;
  const room = plan.rooms.find((r) => r.id === viewId) ?? mainRoom(plan.rooms)!;
  const mirrors = useMemo(() => (strong ? { resolution: 1024, wrap: withWholeRoom } : null), [strong]);

  // picking a room (list, floor, wall) at eye level takes you there
  useEffect(
    () =>
      usePlanner.subscribe((s, prev) => {
        if (s.selection === prev.selection || s.camera !== "orbit") return;
        if (s.selection?.kind === "room" || s.selection?.kind === "wall") s.setViewRoom(s.selection.id);
      }),
    [],
  );

  return (
    <div className="relative size-full [&_canvas]:touch-none!" style={{ cursor: placing ? "crosshair" : undefined }}>
      <ItemKeys walk={mode === "walk"} />
      <Canvas
        shadows="percentage"
        frameloop="demand"
        dpr={strong ? [1, 1.5] : 1}
        gl={{ antialias: !strong, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        camera={{ position: [cx, span * 2 + 6, cz + 0.01], fov: 58, near: 0.05, far: 200 }}
        onPointerMissed={(e) => e.type === "click" && usePlanner.getState().select(null)}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
      >
        <color attach="background" args={[evening ? "#2b2520" : "#e4e0d8"]} />
        <RealMirrors.Provider value={mode === "dollhouse" ? null : mirrors}>
          <Rooms plan={plan} mode={mode} viewRoom={room?.id} />
          <Items plan={plan} mode={mode} viewRoom={room?.id} />
        </RealMirrors.Provider>
        {mode === "dollhouse" && <ContactShadows position={[cx, -0.01, cz]} scale={span * 2 + 4} opacity={0.35} blur={2} far={4} resolution={512} />}
        <CameraRig plan={plan} mode={mode} viewRoom={room?.id} />
        <Light plan={plan} mode={mode} room={room} center={center} span={span} strong={strong} />
      </Canvas>
      <SceneTools />
    </div>
  );
}
