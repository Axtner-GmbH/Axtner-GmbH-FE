import { rectRoom } from "./geometry";
import { SCHEMA_VERSION, type Plan } from "./schema";

/** Starting points on the start screen (Frappe: "Planner Template"). */
export type Template = { id: string; name: string; mode: Plan["mode"]; description: string; build: (id: string) => Plan };

const base = (id: string, name: string, mode: Plan["mode"]): Plan => ({
  schemaVersion: SCHEMA_VERSION,
  id,
  name,
  mode,
  rooms: [],
  openings: [],
  items: [],
  lighting: "tag",
});

export const templates: Template[] = [
  {
    id: "bad-kompakt",
    name: "Kompaktes Bad",
    mode: "bad",
    description: "2,0 × 2,5 m · Dusche, WC, Waschtisch",
    build: (id) => ({
      ...base(id, "Kompaktes Bad", "bad"),
      rooms: [{ id: "r1", name: "Bad", type: "bad", points: rectRoom(0, 0, 2000, 2500), height: 2500, floorMaterial: "fliese-anthrazit-60", wallMaterial: "fliese-weiss-60" }],
      openings: [
        { id: "o1", roomId: "r1", wall: 2, kind: "door", offset: 1400, width: 800, height: 2010, sill: 0 },
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 1000, width: 800, height: 900, sill: 1100 },
      ],
    }),
  },
  {
    id: "bad-familie",
    name: "Familienbad",
    mode: "bad",
    description: "3,0 × 3,2 m · Wanne, Dusche, Doppelwaschtisch",
    build: (id) => ({
      ...base(id, "Familienbad", "bad"),
      rooms: [{ id: "r1", name: "Bad", type: "bad", points: rectRoom(0, 0, 3000, 3200), height: 2500, floorMaterial: "eiche-natur", wallMaterial: "fliese-sand-30" }],
      openings: [
        { id: "o1", roomId: "r1", wall: 3, kind: "door", offset: 2400, width: 885, height: 2010, sill: 0 },
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 1500, width: 1200, height: 1200, sill: 900 },
      ],
    }),
  },
  {
    id: "bad-l",
    name: "Bad in L-Form",
    mode: "bad",
    description: "L-förmiger Grundriss mit Nische",
    build: (id) => ({
      ...base(id, "Bad in L-Form", "bad"),
      rooms: [
        {
          id: "r1",
          name: "Bad",
          type: "bad",
          points: [
            [0, 0],
            [3400, 0],
            [3400, 1800],
            [1800, 1800],
            [1800, 3000],
            [0, 3000],
          ],
          height: 2600,
          floorMaterial: "travertin",
          wallMaterial: "farbe-greige",
        },
      ],
      openings: [
        { id: "o1", roomId: "r1", wall: 4, kind: "door", offset: 900, width: 885, height: 2010, sill: 0 },
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 2400, width: 1000, height: 1100, sill: 1000 },
      ],
    }),
  },
  {
    id: "wohnung-2zi",
    name: "2-Zimmer-Wohnung",
    mode: "wohnung",
    description: "ca. 58 m² · Wohnen, Schlafen, Küche, Bad, Flur",
    build: (id) => ({
      ...base(id, "2-Zimmer-Wohnung", "wohnung"),
      rooms: [
        { id: "r1", name: "Wohnzimmer", type: "wohnen", points: rectRoom(0, 0, 5000, 4200), height: 2500, floorMaterial: "eiche-natur", wallMaterial: "farbe-weiss" },
        { id: "r2", name: "Schlafzimmer", type: "schlafen", points: rectRoom(5120, 0, 3600, 4200), height: 2500, floorMaterial: "eiche-hell", wallMaterial: "farbe-greige" },
        { id: "r3", name: "Küche", type: "kueche", points: rectRoom(0, 4320, 2600, 2600), height: 2500, floorMaterial: "fliese-sand-30", wallMaterial: "farbe-weiss" },
        { id: "r4", name: "Flur", type: "flur", points: rectRoom(2720, 4320, 3400, 2600), height: 2500, floorMaterial: "eiche-natur", wallMaterial: "farbe-weiss" },
        { id: "r5", name: "Bad", type: "bad", points: rectRoom(6240, 4320, 2480, 2600), height: 2500, floorMaterial: "fliese-weiss-60", wallMaterial: "fliese-weiss-60" },
      ],
      openings: [
        { id: "o1", roomId: "r1", wall: 0, kind: "window", offset: 2500, width: 1800, height: 1400, sill: 800 },
        { id: "o2", roomId: "r2", wall: 0, kind: "window", offset: 1800, width: 1200, height: 1400, sill: 800 },
        { id: "o3", roomId: "r4", wall: 0, kind: "door", offset: 1300, width: 885, height: 2010, sill: 0 },
        { id: "o4", roomId: "r4", wall: 2, kind: "door", offset: 1300, width: 1000, height: 2010, sill: 0 },
        { id: "o5", roomId: "r3", wall: 1, kind: "door", offset: 1300, width: 885, height: 2010, sill: 0 },
        { id: "o6", roomId: "r5", wall: 3, kind: "door", offset: 1300, width: 885, height: 2010, sill: 0 },
        { id: "o8", roomId: "r3", wall: 2, kind: "window", offset: 1300, width: 1200, height: 1100, sill: 1000 },
        { id: "o9", roomId: "r5", wall: 2, kind: "window", offset: 1240, width: 1000, height: 900, sill: 1200 },
        { id: "o7", roomId: "r2", wall: 2, kind: "door", offset: 3100, width: 885, height: 2010, sill: 0 },
      ],
    }),
  },
];

export function emptyPlan(id: string, mode: Plan["mode"]): Plan {
  return base(id, mode === "bad" ? "Mein neues Bad" : "Meine Wohnung", mode);
}
