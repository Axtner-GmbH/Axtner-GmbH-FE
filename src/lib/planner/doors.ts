import { inwardNormal, type Pt, type Wall } from "./geometry";
import type { Opening, Room } from "./schema";

/** How a door opens, as seen by someone standing in the door's own room and looking at it. */
export type DoorSwing = { side: "links" | "rechts"; into: "innen" | "aussen" };
export const DOOR_SWINGS: DoorSwing[] = [
  { side: "links", into: "innen" },
  { side: "rechts", into: "innen" },
  { side: "links", into: "aussen" },
  { side: "rechts", into: "aussen" },
];

/** Looking at the wall from inside, its start is on the left (depends on which way round the room was drawn). */
const startIsLeft = (room: Room, w: Wall) => {
  const n = inwardNormal(room, w);
  return -Math.sin(w.angle) * n[0] + Math.cos(w.angle) * n[1] > 0;
};

export const swingOf = (room: Room, w: Wall, o: Opening): DoorSwing => ({
  side: (o.hinge !== "end") === startIsLeft(room, w) ? "links" : "rechts",
  into: o.swing === "out" ? "aussen" : "innen",
});
export const swingPatch = (room: Room, w: Wall, s: DoorSwing): Pick<Opening, "hinge" | "swing"> => ({
  hinge: (s.side === "links") === startIsLeft(room, w) ? "start" : "end",
  swing: s.into === "aussen" ? "out" : "in",
});

/** Does the leaf swing into `room`? `o` as given by openingsOnWall, so it can belong to the room next door. */
export const opensInto = (o: Opening, room: Room) => (o.roomId === room.id) === (o.swing !== "out");

/**
 * The door as drawn in a floor plan: hinge, tip of the open leaf and the closed end, `shift` mm into the room from the
 * wall's line. `sweep` is the flag for an SVG arc from the tip to the closed end (y down).
 */
export function doorLeaf(room: Room, w: Wall, o: Opening, shift = 0): { hinge: Pt; tip: Pt; end: Pt; sweep: 0 | 1 } {
  const n = inwardNormal(room, w);
  const d: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
  const at = (along: number): Pt => [w.a[0] + d[0] * along + n[0] * shift, w.a[1] + d[1] * along + n[1] * shift];
  const flip = o.hinge === "end";
  const out = o.swing === "out" ? -1 : 1;
  const hinge = at(o.offset + ((flip ? 1 : -1) * o.width) / 2);
  const end = at(o.offset + ((flip ? -1 : 1) * o.width) / 2);
  const tip: Pt = [hinge[0] + n[0] * o.width * out, hinge[1] + n[1] * o.width * out];
  const turn = (tip[0] - hinge[0]) * (end[1] - hinge[1]) - (tip[1] - hinge[1]) * (end[0] - hinge[0]);
  return { hinge, tip, end, sweep: turn > 0 ? 1 : 0 };
}
