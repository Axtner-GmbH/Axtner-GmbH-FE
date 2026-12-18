"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useReducedMotion } from "@/lib/motion/hooks";
import { planBounds, pointInPolygon, type Pt } from "@/lib/planner/geometry";
import type { Plan } from "@/lib/planner/schema";
import { bestShots } from "@/lib/planner/shapes";
import { mainRoom } from "@/lib/planner/offer";
import { usePlanner } from "@/lib/planner/store";
import { barriers, EYE, eyeShot, walkStep } from "@/lib/planner/view";
import { focusTarget, wakeScene, walkStick, type CameraMode } from "./shared";

/** Vertical field of view: wider on upright phone screens, so a small room still fits. */
const fovFor = (aspect: number) => (aspect < 1 ? 76 : aspect < 1.3 ? 68 : 62);
const move = new THREE.Vector3();
const fwd = new THREE.Vector3();
const side = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/* ───────── camera rigs ───────── */
/** Mouse-look in walk mode: radians per pixel dragged (smaller = the view turns less per mouse movement). */
const LOOK_SPEED = 0.0022;
export function CameraRig({ plan, mode, viewRoom }: { plan: Plan; mode: CameraMode; viewRoom: string | undefined }) {
  const invalidate = useThree((s) => s.invalidate);
  const presenting = usePlanner((s) => s.presenting);
  const reframe = usePlanner((s) => s.reframe);
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  const controls = useRef<OrbitControlsImpl>(null);
  const reduced = useReducedMotion();
  const b = planBounds(plan);
  const center = useMemo(() => new THREE.Vector3((b.minX + b.maxX) / 2000, 1, (b.minY + b.maxY) / 2000), [b.minX, b.maxX, b.minY, b.maxY]);
  const span = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 1000;
  const fly = useRef<{
    from: THREE.Vector3;
    to: THREE.Vector3;
    t: number;
  } | null>(null);
  const keys = useRef(new Set<string>());
  const look = useRef({ yaw: 0, pitch: 0, pointer: -1, x: 0, y: 0 });
  const productMap = usePlanner((s) => s.productMap);
  const solid = useMemo(() => (mode === "walk" ? barriers(plan, productMap) : null), [mode, plan, productMap]);

  useEffect(() => {
    wakeScene.current = invalidate;
    return () => {
      wakeScene.current = null;
    };
  }, [invalidate]);

  const skipFly = useRef(false);
  const lastKey = useRef("");
  const started = useRef(false);

  // Target positions per mode
  useEffect(() => {
    const key = `${mode}|${plan.id}|${usePlanner.getState().level}|${presenting}|${reframe}`;
    const roomOnly = lastKey.current === key;
    lastKey.current = key;
    // the visitor moved into another room on their own: do not pull the camera back
    if (roomOnly && (mode === "walk" || skipFly.current)) {
      skipFly.current = false;
      return;
    }
    const camera = get().camera;
    const firstRoom = plan.rooms.find((r) => r.id === usePlanner.getState().viewRoom) ?? mainRoom(plan.rooms)!;
    const aspect = get().size.width / Math.max(1, get().size.height);
    const fov = mode === "dollhouse" ? 38 : presenting ? 58 : fovFor(aspect);
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
    invalidate();
    if (presenting && mode === "orbit") {
      fly.current = null;
      return;
    }
    // eye level: a person standing in the room, facing the side with the most to see
    const wide = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * aspect);
    const shot = firstRoom && mode !== "dollhouse" ? eyeShot(plan, firstRoom, usePlanner.getState().productMap, wide) : null;
    if (mode === "walk") {
      if (shot) camera.position.set(shot.from[0] / 1000, EYE, shot.from[1] / 1000);
      else camera.position.set(center.x, EYE, center.z);
      look.current.yaw = shot ? Math.atan2(-(shot.to[0] - shot.from[0]), -(shot.to[1] - shot.from[1])) : 0;
      look.current.pitch = -0.12;
      return;
    }
    let to: THREE.Vector3;
    let target = center.clone();
    if (mode === "dollhouse") {
      target.y = 0.6;
      to = new THREE.Vector3(center.x + span * 0.95, span * 1.7 + 2.4, center.z + span * 1.3);
    } else {
      to = new THREE.Vector3(shot ? shot.from[0] / 1000 : center.x, EYE, shot ? shot.from[1] / 1000 : center.z);
      // the point the view turns around lies close in front of the eyes, so turning the view stays in the room
      const ahead = shot ? Math.hypot(shot.to[0] - shot.from[0], shot.to[1] - shot.from[1]) / 1000 : 1;
      const reach = Math.min(1.1, ahead * 0.5) / Math.max(0.001, ahead);
      target = shot ? new THREE.Vector3(to.x + (shot.to[0] / 1000 - to.x) * reach, EYE - 0.16 * Math.min(1.1, ahead * 0.5), to.z + (shot.to[1] / 1000 - to.z) * reach) : new THREE.Vector3(to.x, EYE - 0.1, to.z - 1);
    }
    controls.current?.target.copy(target);
    const first = !started.current;
    started.current = true;
    // the first picture is there at once; later changes travel
    if (reduced || (first && mode === "orbit")) {
      fly.current = null;
      camera.position.copy(to);
      controls.current?.update();
    } else fly.current = { from: camera.position.clone(), to, t: 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, plan.id, viewRoom, presenting, reframe]); // a new storey always brings a new viewRoom

  // Map mode keys: W A S D (and arrows when nothing is selected) move the view over the floor, Q / E rotate
  useEffect(() => {
    if (mode === "walk") return;
    const held = keys.current;
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select, [role=application]") || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k.startsWith("arrow") && usePlanner.getState().selection?.kind === "item") return;
      if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k)) {
        keys.current.add(k);
        invalidate();
      }
    };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", blur);
      held.clear();
    };
  }, [mode, invalidate]);

  // Walk mode input
  useEffect(() => {
    if (mode !== "walk") return;
    const el = gl.domElement;
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      keys.current.add(e.key.toLowerCase());
      invalidate();
    };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    // one finger looks around while another one uses the joystick
    const pd = (e: PointerEvent) => {
      if (look.current.pointer < 0) Object.assign(look.current, { pointer: e.pointerId, x: e.clientX, y: e.clientY });
    };
    const pm = (e: PointerEvent) => {
      const l = look.current;
      if (l.pointer !== e.pointerId) return;
      l.yaw -= (e.clientX - l.x) * LOOK_SPEED;
      l.pitch = Math.max(-1.2, Math.min(1.2, l.pitch - (e.clientY - l.y) * LOOK_SPEED));
      l.x = e.clientX;
      l.y = e.clientY;
      invalidate();
    };
    const pu = (e: PointerEvent) => {
      if (look.current.pointer === e.pointerId) look.current.pointer = -1;
    };
    const held = keys.current;
    const blur = () => held.clear();
    const l0 = look.current;
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", blur);
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    window.addEventListener("pointercancel", pu);
    return () => {
      held.clear();
      l0.pointer = -1;
      walkStick.x = walkStick.y = 0;
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointercancel", pu);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, [mode, gl, invalidate]);

  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  const ease2 = (t: number) => t * t * (3 - 2 * t);
  const tour = useRef(0);
  useEffect(() => {
    tour.current = 0;
    invalidate();
  }, [presenting, invalidate]);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05); // frames are drawn on demand: the first one after a pause must not jump
    const stick = mode === "walk" && (walkStick.x !== 0 || walkStick.y !== 0);
    if (focusTarget.current || fly.current || keys.current.size || stick || presenting) invalidate();
    // Presentation: slow travelling shots through every room, one after another
    if (presenting && mode === "orbit") {
      const SHOT = 7;
      const room = plan.rooms.find((r) => r.id === viewRoom) ?? mainRoom(plan.rooms)!;
      if (!room) return;
      const shots = bestShots(plan, room, usePlanner.getState().productMap).slice(0, 2);
      tour.current += dt;
      const n = Math.floor(tour.current / SHOT);
      if (n >= shots.length) {
        tour.current = 0;
        const i = plan.rooms.indexOf(room);
        usePlanner.getState().setViewRoom(plan.rooms[(i + 1) % plan.rooms.length].id);
        return;
      }
      const s = shots[n];
      const t = reduced ? 0.5 : ease2((tour.current % SHOT) / SHOT);
      const dir = new THREE.Vector3(s.to[0] - s.from[0], 0, s.to[1] - s.from[1]).normalize();
      side.set(-dir.z, 0, dir.x);
      camera.position.set(s.from[0] / 1000, 1.45 + t * 0.12, s.from[1] / 1000).addScaledVector(side, (t - 0.5) * 0.7).addScaledVector(dir, t * 0.25);
      controls.current?.target.set(s.to[0] / 1000, 1.05, s.to[1] / 1000);
      camera.lookAt(s.to[0] / 1000, 1.05, s.to[1] / 1000);
      return;
    }
    // Glide the orbit target (and camera with it) to a double-clicked point
    const ft = focusTarget.current;
    const ctl = controls.current;
    if (ft && ctl && mode !== "walk") {
      const k = reduced ? 1 : 1 - Math.pow(0.001, dt);
      const step = ft.clone().sub(ctl.target).multiplyScalar(k);
      ctl.target.add(step);
      camera.position.add(step);
      ctl.update();
      if (ft.distanceTo(ctl.target) < 0.005) focusTarget.current = null;
    }
    // Fly-in
    if (fly.current && mode !== "walk") {
      const f = fly.current;
      f.t = Math.min(1, f.t + dt / 1.1);
      camera.position.lerpVectors(f.from, f.to, ease(f.t));
      controls.current?.update();
      if (f.t >= 1) fly.current = null;
    }
    // Map mode: move target + camera together over the floor
    if (mode !== "walk" && controls.current && keys.current.size) {
      const k = keys.current;
      const ctl = controls.current;
      fwd.subVectors(ctl.target, camera.position).setY(0);
      if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1);
      fwd.normalize();
      side.set(-fwd.z, 0, fwd.x);
      const speed = (k.has("shift") ? 6 : 2.5) * dt;
      move.set(0, 0, 0);
      if (k.has("w") || k.has("arrowup")) move.addScaledVector(fwd, speed);
      if (k.has("s") || k.has("arrowdown")) move.addScaledVector(fwd, -speed);
      if (k.has("a") || k.has("arrowleft")) move.addScaledVector(side, -speed);
      if (k.has("d") || k.has("arrowright")) move.addScaledVector(side, speed);
      if (move.lengthSq()) {
        fly.current = null;
        ctl.target.add(move);
        camera.position.add(move);
      }
      if (k.has("q") || k.has("e")) {
        const ang = (k.has("q") ? 1 : -1) * 1.2 * dt;
        camera.position.sub(ctl.target).applyAxisAngle(UP, ang).add(ctl.target);
      }
      ctl.update();
    }
    // Walk
    if (mode === "walk") {
      const l = look.current;
      camera.rotation.set(l.pitch, l.yaw, 0, "YXZ");
      const k = keys.current;
      if (!solid || (!k.size && !stick)) return;
      const speed = (k.has("shift") ? 3 : 1.4) * dt;
      fwd.set(-Math.sin(l.yaw), 0, -Math.cos(l.yaw));
      side.set(-fwd.z, 0, fwd.x);
      const ahead = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0) + walkStick.y;
      const across = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0) + walkStick.x;
      if (!ahead && !across) return;
      const len = Math.max(1, Math.hypot(ahead, across));
      walkStep(solid, camera.position, ((fwd.x * ahead + side.x * across) * speed) / len, ((fwd.z * ahead + side.z * across) * speed) / len);
      camera.position.y = EYE;
      const here = plan.rooms.find((r) => pointInPolygon([camera.position.x * 1000, camera.position.z * 1000], r.points as Pt[]));
      if (here) usePlanner.getState().setViewRoom(here.id);
    }
  }, -2);

  if (mode === "walk") return null;
  return (
    // Left drag rotates, right drag (or Shift + drag) slides the view over the floor, the wheel zooms towards the cursor.
    // Touch: one finger rotates, two fingers move and zoom.
    <OrbitControls
      ref={controls}
      enabled={!presenting}
      makeDefault
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.45}
      panSpeed={0.6}
      zoomSpeed={0.7}
      screenSpacePanning={false}
      zoomToCursor
      maxPolarAngle={mode === "dollhouse" ? Math.PI / 2.4 : Math.PI / 1.9}
      minDistance={0.3}
      maxDistance={span * 3 + 8}
      onStart={() => {
        fly.current = null;
        focusTarget.current = null;
      }}
      onChange={() => {
        // keep the view over the plan (1.5 m margin) and the target near the floor
        const ctl = controls.current;
        if (!ctl) return;
        const t = ctl.target;
        // walking the view into another room shows that room
        if (mode === "orbit" && !presenting) {
          const inside = plan.rooms.find((r) => pointInPolygon([t.x * 1000, t.z * 1000], r.points as Pt[]));
          if (inside && inside.id !== viewRoom) {
            fly.current = null;
            skipFly.current = true;
            usePlanner.getState().setViewRoom(inside.id);
          }
        }
        const cx = Math.max(b.minX / 1000 - 1.5, Math.min(b.maxX / 1000 + 1.5, t.x));
        const cz = Math.max(b.minY / 1000 - 1.5, Math.min(b.maxY / 1000 + 1.5, t.z));
        const cy = Math.max(0, Math.min(2.4, t.y));
        if (cx !== t.x || cz !== t.z || cy !== t.y) {
          const cam = get().camera;
          cam.position.x += cx - t.x;
          cam.position.z += cz - t.z;
          cam.position.y += cy - t.y;
          t.set(cx, cy, cz);
        }
      }}
    />
  );
}

