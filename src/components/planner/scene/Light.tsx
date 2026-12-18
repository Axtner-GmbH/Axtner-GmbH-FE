"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { mirrorPause } from "@/components/three/PlanarMirror";
import { inwardNormal, openingsOnWall, walls } from "@/lib/planner/geometry";
import { interiorPoint, roomBox } from "@/lib/planner/shapes";
import type { Plan, Room } from "@/lib/planner/schema";
import { sceneCapture } from "@/lib/planner/store";
import { onSurfaceReady, probeBox } from "@/lib/three/surfaces";
import { onExteriorReady } from "./exterior";
import { LAMP_COLOR, OWN_PICTURE, withWholeRoom, type CameraMode } from "./shared";

type WindowInfo = { pos: [number, number, number]; inward: [number, number]; w: number; h: number };

/** Windows of a room in metres, biggest first. */
export function windowsOf(plan: Plan, room: Room): WindowInfo[] {
  return walls(room)
    .flatMap((w) => {
      const n = inwardNormal(room, w);
      return openingsOnWall(plan, room, w)
        .filter((o) => o.kind === "window")
        .map((o) => ({
          pos: [(w.a[0] + Math.cos(w.angle) * o.offset) / 1000, (o.sill + o.height / 2) / 1000, (w.a[1] + Math.sin(w.angle) * o.offset) / 1000] as [number, number, number],
          inward: n as [number, number],
          w: o.width / 1000,
          h: o.height / 1000,
        }));
    })
    .sort((a, b) => b.w * b.h - a.w * a.h);
}

/** Sunlight: falls in through the room's biggest window; from above in the model view. */
function Sun({ center, span, window: win, evening, model }: { center: [number, number]; span: number; window?: WindowInfo; evening: boolean; model: boolean }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  const scene = useThree((s) => s.scene);
  const dir = useMemo(() => {
    if (!win || model) return new THREE.Vector3(5, 9, 3.5).normalize();
    // 32° beside the window axis, 36° above the horizon
    const v = new THREE.Vector3(-win.inward[0], 0, -win.inward[1]).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.56);
    return v.multiplyScalar(Math.cos(0.63)).setY(Math.sin(0.63));
  }, [win?.inward[0], win?.inward[1], model]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(center[0], 1, center[1]);
    scene.add(l.target);
    l.target.updateMatrixWorld();
    return () => void scene.remove(l.target);
  }, [center, scene]);
  const r = span * 0.75 + 1;
  return (
    <directionalLight
      ref={ref}
      position={[center[0] + dir.x * 16, 1 + dir.y * 16, center[1] + dir.z * 16]}
      intensity={evening ? (model ? 0.5 : 0.12) : model ? 2.4 : 5}
      color={evening ? "#9db4ff" : "#fff0da"}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-r}
      shadow-camera-right={r}
      shadow-camera-top={r}
      shadow-camera-bottom={-r}
      shadow-camera-near={1}
      shadow-camera-far={36}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={2.2}
    />
  );
}

RectAreaLightUniformsLib.init();
/** Soft skylight from the windows. */
function Skylight({ windows }: { windows: WindowInfo[] }) {
  return (
    <>
      {windows.slice(0, 2).map((w, i) => (
        <rectAreaLight
          key={i}
          position={[w.pos[0] + w.inward[0] * 0.02, w.pos[1], w.pos[2] + w.inward[1] * 0.02]}
          rotation={[0, Math.atan2(-w.inward[0], -w.inward[1]), 0]}
          width={w.w * 0.92}
          height={w.h * 0.92}
          intensity={6}
          color="#eaf2ff"
        />
      ))}
    </>
  );
}

/** Ceiling light with soft shadows: grounds the furniture by day, the main light in the evening. */
function CeilingLight({ room, evening, tone }: { room: Room; evening: boolean; tone: Plan["lampTone"] }) {
  const ref = useRef<THREE.SpotLight>(null);
  const scene = useThree((s) => s.scene);
  const [cx, cz] = interiorPoint(room);
  const box = roomBox(room);
  const H = room.height / 1000;
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(cx / 1000, 0, cz / 1000);
    scene.add(l.target);
    l.target.updateMatrixWorld();
    return () => void scene.remove(l.target);
  }, [cx, cz, scene]);
  return (
    <spotLight
      ref={ref}
      position={[cx / 1000, H - 0.06, cz / 1000]}
      angle={1.25}
      penumbra={1}
      decay={1.4}
      distance={Math.max(6, (box.w + box.d) / 1000)}
      intensity={evening ? 1.6 : 2}
      color={evening ? LAMP_COLOR[tone] : "#fff8ee"}
      castShadow
      shadow-mapSize={[1024, 1024]}
      shadow-bias={-0.0006}
      shadow-normalBias={0.03}
      shadow-radius={7}
      shadow-camera-near={0.1}
    />
  );
}

/**
 * Reflections and bounced light of the room itself: the room is photographed all around from its centre and the picture
 * becomes the environment light. Three rounds, so light bounces from floor to wall to ceiling.
 */
function RoomProbe({ plan, room, evening, enabled }: { plan: Plan; room?: Room; evening: boolean; enabled: boolean }) {
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);
  const target = useMemo(() => new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType }), []);
  const camera = useMemo(() => new THREE.CubeCamera(0.05, 60, target), [target]);
  const pmrem = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  const own = useRef<THREE.WebGLRenderTarget | null>(null);
  const base = useRef<THREE.Texture | null>(null);
  const rounds = useRef(0);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    const off = onSurfaceReady(bump);
    onExteriorReady(bump);
    return () => {
      off();
      onExteriorReady(null);
    };
  }, []);
  useEffect(
    () => () => {
      target.dispose();
      pmrem.dispose();
      own.current?.dispose();
    },
    [target, pmrem],
  );

  const roomId = room?.id;
  useEffect(() => {
    if (!enabled || !room) {
      const { scene, gl } = get();
      probeBox.probeOn.value = 0;
      gl.toneMappingExposure = evening ? 1.9 : 1;
      if (own.current && scene.environment === own.current.texture && base.current) scene.environment = base.current;
      invalidate();
      return;
    }
    const t = setTimeout(
      () => {
        rounds.current = 3;
        invalidate();
      },
      own.current ? 220 : 30,
    );
    return () => clearTimeout(t);
  }, [plan.items, plan.rooms, plan.openings, roomId, evening, enabled, version, plan.lampTone, plan.fittings]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(() => {
    if (!rounds.current || !room) return;
    const { scene, gl } = get();
    const first = rounds.current === 3;
    rounds.current--;
    if (scene.environment !== own.current?.texture) base.current = scene.environment;
    if (first) scene.environment = base.current;
    const [x, z] = interiorPoint(room);
    const box = roomBox(room);
    const H = room.height / 1000;
    camera.position.set(x / 1000, Math.min(1.35, H / 2), z / 1000);
    probeBox.probePos.value.copy(camera.position);
    probeBox.probeMin.value.set(box.x / 1000, 0, box.y / 1000);
    probeBox.probeMax.value.set((box.x + box.w) / 1000, H, (box.y + box.d) / 1000);
    if (first) probeBox.probeOn.value = 0;
    mirrorPause.on = true;
    withWholeRoom(() => camera.update(gl, scene));
    mirrorPause.on = false;
    const next = pmrem.fromCubemap(target.texture);
    scene.environment = next.texture;
    own.current?.dispose();
    own.current = next;
    probeBox.probeOn.value = 1;
    if (!rounds.current) expose(gl, target, evening);
    invalidate();
  }, -0.5);
  return null;
}

/**
 * Exposure like a camera's automatic: measured on the probe picture, so small dark bathrooms, bright living rooms and
 * evenings all come out well lit. Evenings stay a little darker than days.
 */
function expose(gl: THREE.WebGLRenderer, target: THREE.WebGLCubeRenderTarget, evening: boolean) {
  const n = 48;
  const at = (target.width - n) / 2;
  const buf = new Uint16Array(n * n * 4);
  let sum = 0;
  let count = 0;
  for (let face = 0; face < 6; face++) {
    if (face === 2) continue; // not the ceiling with its lamps
    gl.readRenderTargetPixels(target, at, at, n, n, buf, face);
    for (let i = 0; i < buf.length; i += 16) {
      const l = 0.2126 * THREE.DataUtils.fromHalfFloat(buf[i]) + 0.7152 * THREE.DataUtils.fromHalfFloat(buf[i + 1]) + 0.0722 * THREE.DataUtils.fromHalfFloat(buf[i + 2]);
      sum += Math.log(Math.max(l, 0.005));
      count++;
    }
  }
  const mean = Math.exp(sum / count);
  // adapts two thirds of the way: dark materials still look dark
  gl.toneMappingExposure = Math.min(2.6, Math.max(0.2, ((evening ? 0.34 : 0.62) / mean) ** 0.7 * (evening ? 0.8 : 1)));
}

/** Ambient occlusion, a little glow around lamps, filmic tones. */
function Effects({ evening, strong }: { evening: boolean; strong: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const get = useThree((s) => s.get);
  const composer = useRef<{ render: (dt?: number) => void; setSize: (w: number, h: number) => void } | null>(null);
  useEffect(() => {
    // pictures are taken at double resolution, whatever the screen shows
    sceneCapture.current = (opts) => {
      const { size, viewport } = get();
      const own: THREE.Object3D[] = [];
      if (opts?.hideOwn) scene.traverse((o) => void (o.name === OWN_PICTURE && o.visible && own.push(o)));
      for (const o of own) o.visible = false;
      const scale = Math.max(viewport.dpr, Math.min(2.5, 2200 / size.width));
      gl.setPixelRatio(scale);
      composer.current?.setSize(size.width, size.height);
      if (composer.current) composer.current.render(0.016);
      else gl.render(scene, camera);
      const url = gl.domElement.toDataURL("image/jpeg", 0.9);
      for (const o of own) o.visible = true;
      gl.setPixelRatio(viewport.dpr);
      composer.current?.setSize(size.width, size.height);
      get().invalidate();
      return url;
    };
    return () => {
      sceneCapture.current = null;
    };
  }, [gl, scene, camera, get]);
  return strong ? (
    <EffectComposer ref={composer as never} multisampling={4}>
      <N8AO
        // its transparency mode redraws the scene twice and switches the shading off behind glass
        ref={(p: unknown) => {
          const ao = p as { autoDetectTransparency: boolean; configuration: { transparencyAware: boolean } } | null;
          if (!ao) return;
          ao.autoDetectTransparency = false;
          ao.configuration.transparencyAware = false;
        }}
        aoRadius={0.5} distanceFalloff={0.7} intensity={3} quality="medium" halfRes />
      <Bloom mipmapBlur intensity={evening ? 0.5 : 0.12} luminanceThreshold={evening ? 1 : 1.4} luminanceSmoothing={0.3} radius={0.6} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  ) : null;
}

export function Light({ plan, mode, room, center, span, strong }: { plan: Plan; mode: CameraMode; room?: Room; center: [number, number]; span: number; strong: boolean }) {
  const evening = plan.lighting === "abend";
  const model = mode === "dollhouse";
  const windows = useMemo(() => (room ? windowsOf(plan, room) : []), [plan, room]);
  const roomCenter = useMemo<[number, number]>(() => {
    if (!room || mode !== "orbit") return center;
    const b = roomBox(room);
    return [(b.x + b.w / 2) / 1000, (b.y + b.d / 2) / 1000];
  }, [room, mode, center]);
  const roomSpan = room && mode === "orbit" ? Math.max(roomBox(room).w, roomBox(room).d) / 1000 : span;
  return (
    <>
      <hemisphereLight args={[evening ? "#4a3d30" : "#ffffff", evening ? "#1a140e" : "#d8d0c4", evening ? (model ? 2.2 : 0.15) : model ? 0.9 : 0.4]} />
      <Sun center={roomCenter} span={roomSpan} window={windows[0]} evening={evening} model={model} />
      {!model && !evening && <Skylight windows={windows} />}
      {!model && room && <CeilingLight room={room} evening={evening} tone={plan.lampTone} />}
      {/* soft light panels: the first light before the room's own reflections are ready, and the model view */}
      <Environment key={evening ? "a" : "t"} resolution={128} environmentIntensity={model ? (evening ? 0.35 : 0.7) : 0.82}>
        <color attach="background" args={[evening ? "#24211e" : "#8f8a82"]} />
        <Lightformer intensity={evening ? 0.4 : 2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer intensity={evening ? 0.3 : 1.2} color="#ffe9cc" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={evening ? 0.2 : 0.9} color="#e8f1ff" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
      </Environment>
      <RoomProbe plan={plan} room={room} evening={evening} enabled={!model} />
      <Effects evening={evening} strong={strong} />
    </>
  );
}
