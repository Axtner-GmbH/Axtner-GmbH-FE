import type { PlannerMaterial } from "@/lib/data/types";

/** Wall tiles of the small bathroom on the homepage (MiniBad.tsx): neutral colour tones, without a price. */
const tile = (id: string, name: string, color: string, accent: string): PlannerMaterial => ({
  id,
  name,
  type: "tile",
  color,
  accent,
  roughness: 0.45,
  tileSize: [0.6, 0.3],
  look: { shape: "rechteck", patterns: ["gerade", "halb", "drittel", "hochkant", "fischgraet"] },
  pricePerM2: 0,
});
export const START_MATERIALS: PlannerMaterial[] = [
  tile("fliese-kalkstein", "Fliese Kalkstein", "#e4ddd0", "#cfc7b8"),
  tile("fliese-schiefer", "Fliese Schiefer", "#6b6f69", "#555952"),
  tile("fliese-salbei", "Fliese Salbei", "#a9b5a0", "#93a08a"),
  tile("fliese-terrakotta", "Fliese Terrakotta", "#c68f6f", "#ac7758"),
];
