import * as THREE from "three";
import { shadowOnly } from "@/lib/three/surfaces";

export type CameraMode = "orbit" | "dollhouse" | "walk";

/** Name of meshes showing the visitor's own pictures: left out of images that go to an outside service. */
export const OWN_PICTURE = "eigenes-bild";

/** Light colour of the room's lamps: about 2700 K and 4000 K as they look to an adapted eye. */
export const LAMP_COLOR = { warm: "#ffd8ab", neutral: "#fff4e8" };

/** Joystick of the walk mode, −1 to 1 (x = sideways, y = forwards). Read by the camera in every frame. */
export const walkStick = { x: 0, y: 0 };
/** Asks the scene for a new frame from outside the canvas (set by the camera). */
export const wakeScene: { current: (() => void) | null } = { current: null };

/** Set to a point to glide the orbit camera's target there (double-click on an item or floor). */
export const focusTarget: { current: THREE.Vector3 | null } = { current: null };
export const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/**
 * Cut-away: walls and ceilings between the camera and the room are not drawn but still cast their shadow,
 * so daylight keeps coming in through the windows only. Reflections need the complete room, so mirrors and the
 * reflection probe switch everything back on while they render.
 */
/** The model view has no ceiling and is lit from above: there, hidden walls are gone completely. */
export const cut = { shadows: true };
type Part = { solid: THREE.Object3D; extra?: THREE.Object3D; hidden: boolean };
export const parts = new Map<string, Part>();

function apply(p: Part, hidden: boolean) {
  p.solid.visible = !hidden || cut.shadows;
  p.solid.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (hidden && m.material !== shadowOnly) {
      m.userData.mat = m.material;
      m.material = shadowOnly;
    } else if (!hidden && m.material === shadowOnly && m.userData.mat) m.material = m.userData.mat;
  });
  if (p.extra) p.extra.visible = !hidden;
}
export function setHidden(key: string, hidden: boolean) {
  const p = parts.get(key);
  if (!p) return;
  p.hidden = hidden;
  apply(p, hidden);
}
export const isHidden = (key: string) => !!parts.get(key)?.hidden;

/** Runs `fn` with the complete room visible. */
export function withWholeRoom(fn: () => void) {
  for (const p of parts.values()) if (p.hidden) apply(p, false);
  try {
    fn();
  } finally {
    for (const p of parts.values()) if (p.hidden) apply(p, true);
  }
}
