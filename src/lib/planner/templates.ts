import { rectRoom } from "./geometry";
import { SCHEMA_VERSION, type Plan } from "./schema";

/**
 * Starting points on the start screen (Frappe: "Planner Template"). They open furnished exactly as their description
 * says; e2e/planner.spec.ts checks every one for collisions, blocked doors and missing fixtures.
 */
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
  floors: ["Erdgeschoss"],
  stairs: [],
  decals: [],
  images: {},
  fittings: "chrom",
  lampTone: "warm",
});

export const templates: Template[] = [
  {
    id: "bad-kompakt",
    name: "Kompaktes Bad",
    mode: "bad",
    description: "2,0 × 2,5 m, mit Dusche, Waschtisch und WC",
    build: (id) => ({
      ...base(id, "Kompaktes Bad", "bad"),
      rooms: [{ id: "r1", name: "Bad", type: "bad", points: rectRoom(0, 0, 2000, 2500), height: 2500, floorMaterial: "fliese-anthrazit-60", wallMaterial: "fliese-weiss-60" }],
      openings: [
        { id: "o1", roomId: "r1", wall: 2, kind: "door", offset: 1400, width: 800, height: 2010, sill: 0 },
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 1000, width: 800, height: 900, sill: 1100 },
      ],
      items: [
        { id: "i1", productSlug: "duschabtrennungen-ecke-ronal-bathrooms-oriana", variant: "silber-hochglanz", x: 1545, y: 2045, rotation: 180 },
        { id: "i2", productSlug: "waschtischunterschraenke-mit-aufsatzschale-geberit-caluna", variant: "weiß-lackiert-hochglänzend", x: 243, y: 388, rotation: -90 },
        { id: "i3", productSlug: "wcs-geberit-one", variant: "weiß", x: 1725, y: 385, rotation: 90 },
        { id: "i4", productSlug: "spiegel-emco-pure", variant: "standard", x: 21, y: 400, rotation: -90 },
        { id: "i5", productSlug: "badheizkoerper-cosmo-piato-spa", variant: "ral-9016-verkehrsweiß-glänzend", x: 1949, y: 1300, rotation: 90 },
        { id: "i6", productSlug: "einbauspot", variant: "weiss", x: 1000, y: 1042, rotation: 90 },
      ],
    }),
  },
  {
    id: "bad-familie",
    name: "Familienbad",
    mode: "bad",
    description: "3,0 × 3,2 m, mit Wanne, Dusche, Doppelwaschtisch und WC",
    build: (id) => ({
      ...base(id, "Familienbad", "bad"),
      rooms: [{ id: "r1", name: "Bad", type: "bad", points: rectRoom(0, 0, 3000, 3200), height: 2500, floorMaterial: "eiche-natur", wallMaterial: "fliese-sand-30" }],
      openings: [
        { id: "o1", roomId: "r1", wall: 3, kind: "door", offset: 2400, width: 885, height: 2010, sill: 0 },
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 1500, width: 1200, height: 1200, sill: 900 },
      ],
      items: [
        { id: "i1", productSlug: "freistehende-badewannen-knief-fresh", variant: "weiß-glänzend", x: 2095, y: 460, rotation: 0 },
        { id: "i2", productSlug: "duschabtrennungen-walk-in-ronal-bathrooms-easy-2-0", variant: "silber-hochglanz", x: 455, y: 2595, rotation: -90 },
        { id: "i3", productSlug: "waschtisch-doppel-120", variant: "eiche", x: 2750, y: 2580, rotation: 90 },
        { id: "i4", productSlug: "wcs-geberit-one", variant: "weiß", x: 1700, y: 2925, rotation: 180 },
        { id: "i5", productSlug: "spiegel-emco-pure", variant: "standard", x: 2979, y: 2580, rotation: 90 },
        { id: "i6", productSlug: "badheizkoerper-cosmo-piato-spa", variant: "ral-9016-verkehrsweiß-glänzend", x: 2948, y: 1560, rotation: 90 },
        { id: "i7", productSlug: "deckenleuchte", variant: "weiss", x: 1500, y: 1600, rotation: 90 },
      ],
    }),
  },
  {
    id: "bad-l",
    name: "Bad in L-Form",
    mode: "bad",
    description: "3,4 × 3,0 m, mit Wanne, Dusche, Waschtisch und WC",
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
        { id: "o2", roomId: "r1", wall: 0, kind: "window", offset: 2750, width: 1000, height: 1100, sill: 1000 },
      ],
      items: [
        { id: "i1", productSlug: "einbau-badewannen-villeroy-boch-empora-2-0", variant: "weiß-alpin", x: 3020, y: 855, rotation: 90 },
        { id: "i2", productSlug: "duschabtrennungen-ecke-ronal-bathrooms-oriana", variant: "silber-hochglanz", x: 455, y: 455, rotation: 0 },
        { id: "i3", productSlug: "waschtisch-sets-burgbad-eqio", variant: "eiche-dekor-cashmere", x: 1500, y: 250, rotation: 0 },
        { id: "i4", productSlug: "wcs-geberit-one", variant: "weiß", x: 275, y: 1900, rotation: -90 },
        { id: "i5", productSlug: "spiegel-emco-round", variant: "schwarz", x: 1500, y: 22, rotation: 0 },
        { id: "i6", productSlug: "bild-90", variant: "schwarz", x: 2600, y: 1780, rotation: 180 },
        { id: "i7", productSlug: "deckenleuchte", variant: "weiss", x: 850, y: 1000, rotation: 0 },
      ],
    }),
  },
  {
    id: "wohnung-2zi",
    name: "2-Zimmer-Wohnung",
    mode: "wohnung",
    description: "ca. 58 m², Wohnen, Schlafen, Küche, Bad und Flur",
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
      items: [
        { id: "i1", productSlug: "sofa-3", variant: "anthrazit", x: 480, y: 2100, rotation: -90 },
        { id: "i2", productSlug: "esstisch-160", variant: "eiche", x: 3900, y: 1500, rotation: 90 },
        { id: "i3", productSlug: "stuhl", variant: "eiche", x: 3170, y: 1120, rotation: 270 },
        { id: "i4", productSlug: "stuhl", variant: "eiche", x: 3170, y: 1880, rotation: 270 },
        { id: "i5", productSlug: "stuhl", variant: "eiche", x: 4630, y: 1120, rotation: 90 },
        { id: "i6", productSlug: "stuhl", variant: "eiche", x: 4630, y: 1880, rotation: 90 },
        { id: "i7", productSlug: "regal", variant: "eiche", x: 130, y: 2100, rotation: -90 },
        { id: "i8", productSlug: "teppich", variant: "sand", x: 1200, y: 2100, rotation: 0 },
        { id: "i9", productSlug: "pendelleuchte", variant: "sand", x: 3900, y: 1500, rotation: 0 },
        { id: "i10", productSlug: "bett-180", variant: "sand", x: 7665, y: 2100, rotation: 90 },
        { id: "i11", productSlug: "kleiderschrank-200", variant: "eiche", x: 5425, y: 1005, rotation: -90 },
        { id: "i12", productSlug: "pflanze", variant: "weiss", x: 8465, y: 255, rotation: 90 },
        { id: "i13", productSlug: "deckenleuchte", variant: "weiss", x: 6920, y: 2100, rotation: 90 },
        { id: "i14", productSlug: "kueche-unterschrank-60", variant: "weiss", x: 305, y: 4625, rotation: 0 },
        { id: "i15", productSlug: "kueche-unterschrank-60", variant: "weiss", x: 905, y: 4625, rotation: 0 },
        { id: "i16", productSlug: "kueche-unterschrank-60", variant: "weiss", x: 1505, y: 4625, rotation: 0 },
        { id: "i17", productSlug: "kueche-oberschrank-60", variant: "weiss", x: 305, y: 4500, rotation: 0 },
        { id: "i18", productSlug: "kueche-oberschrank-60", variant: "weiss", x: 905, y: 4500, rotation: 0 },
        { id: "i19", productSlug: "kueche-oberschrank-60", variant: "weiss", x: 1505, y: 4500, rotation: 0 },
        { id: "i20", productSlug: "einbauspot", variant: "weiss", x: 1300, y: 5620, rotation: 0 },
        { id: "i21", productSlug: "duschabtrennungen-walk-in-ronal-bathrooms-easy-2-0", variant: "silber-hochglanz", x: 8265, y: 4925, rotation: 90 },
        { id: "i22", productSlug: "waschtischunterschraenke-mit-aufsatzschale-geberit-caluna", variant: "weiß-lackiert-hochglänzend", x: 8478, y: 6533, rotation: 90 },
        { id: "i23", productSlug: "wcs-geberit-one", variant: "weiß", x: 6625, y: 4595, rotation: 0 },
        { id: "i24", productSlug: "spiegel-emco-pure", variant: "standard", x: 8699, y: 6520, rotation: 90 },
        { id: "i25", productSlug: "badheizkoerper-cosmo-piato-spa", variant: "ral-9016-verkehrsweiß-glänzend", x: 8669, y: 5820, rotation: 90 },
        { id: "i26", productSlug: "einbauspot", variant: "weiss", x: 7480, y: 5620, rotation: 90 },
      ],
    }),
  },
];

export function emptyPlan(id: string, mode: Plan["mode"]): Plan {
  return base(id, mode === "bad" ? "Mein neues Bad" : "Meine Wohnung", mode);
}
