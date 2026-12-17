import type { PlannerMaterial } from "@/lib/data/types";
import type { Plan } from "./schema";
import { templates } from "./templates";

/**
 * Choices made in the small bathroom on the homepage (MiniBad.tsx): /3d-planer?fliese=…&armatur=…&licht=…
 * The wall tiles there are neutral colour tones, so they exist here as coverings of their own, without a price.
 */
const tile = (id: string, name: string, color: string, accent: string): PlannerMaterial => ({ id, name, type: "tile", color, accent, roughness: 0.45, tileSize: [0.6, 0.3], pricePerM2: 0 });
export const START_MATERIALS: PlannerMaterial[] = [
  tile("fliese-kalkstein", "Fliese Kalkstein", "#e4ddd0", "#cfc7b8"),
  tile("fliese-schiefer", "Fliese Schiefer", "#6b6f69", "#555952"),
  tile("fliese-salbei", "Fliese Salbei", "#a9b5a0", "#93a08a"),
  tile("fliese-terrakotta", "Fliese Terrakotta", "#c68f6f", "#ac7758"),
];

const FLIESE: Record<string, string> = { kalk: "fliese-kalkstein", schiefer: "fliese-schiefer", salbei: "fliese-salbei", terrakotta: "fliese-terrakotta" };
const FITTINGS = ["chrom", "schwarz", "messing"] as const;
const LIGHT = ["warm", "neutral"] as const;

export const FITTING_LABELS: Record<Plan["fittings"], string> = { chrom: "Chrom", schwarz: "Schwarz matt", messing: "Messing gebürstet" };
/** Same tones as in the small bathroom on the homepage. */
export const FITTING_COLORS: Record<Plan["fittings"], string> = { chrom: "#e6e8ea", schwarz: "#1c1b19", messing: "#b58d55" };
export const LAMP_LABELS: Record<Plan["lampTone"], string> = { warm: "Warm, 2700 K", neutral: "Neutral, 4000 K" };

export type StartChoices = { wallMaterial?: string; fittings?: Plan["fittings"]; lampTone?: Plan["lampTone"] };

/** Reads the choices from the address; unknown values are ignored. Null when there is nothing usable. */
export function readChoices(params: URLSearchParams): StartChoices | null {
  const own = (o: Record<string, string>, k: string | null) => (k !== null && Object.hasOwn(o, k) ? o[k] : undefined);
  const wallMaterial = own(FLIESE, params.get("fliese"));
  const fittings = FITTINGS.find((f) => f === params.get("armatur"));
  const lampTone = LIGHT.find((l) => l === params.get("licht"));
  return wallMaterial || fittings || lampTone ? { wallMaterial, fittings, lampTone } : null;
}

/** A furnished bathroom with the chosen tile, tap finish and light. Warm light starts in the evening, where it shows. */
export function choicePlan(id: string, c: StartChoices): Plan {
  const plan = templates.find((t) => t.id === "bad-kompakt")!.build(id);
  return {
    ...plan,
    name: "Mein neues Bad",
    rooms: plan.rooms.map((r) => ({ ...r, wallMaterial: c.wallMaterial ?? r.wallMaterial })),
    fittings: c.fittings ?? plan.fittings,
    lampTone: c.lampTone ?? plan.lampTone,
    lighting: c.lampTone === "warm" ? "abend" : "tag",
  };
}

/** The choices in words. */
export const choiceText = (c: StartChoices) =>
  [START_MATERIALS.find((m) => m.id === c.wallMaterial)?.name, c.fittings && `Armaturen ${FITTING_LABELS[c.fittings]}`, c.lampTone && `Licht ${c.lampTone === "warm" ? "warm" : "neutral"}`].filter(Boolean).join(", ");
