import { expect, test } from "@playwright/test";
import { materials } from "@/content/catalog";
import { coveringName, coveringRef, parseCovering, tileNeeds } from "@/lib/planner/covering";
import { pointInPolygon, type Pt } from "@/lib/planner/geometry";
import { parsePlan } from "@/lib/planner/schema";
import { templates } from "@/lib/planner/templates";
import { layoutTiles, pieceOutline, shapePoints, type LayMaterial, type Layout, type TileShape } from "@/lib/tiles/layout";
import { findTile, fitOutline, GRID } from "@/lib/tiles/outline";

/** How many pieces lie over each of many points of the repeat: 1 everywhere = no gap and no overlap. */
function cover(l: Layout, shapes: TileShape[]) {
  const [W, H] = l.size;
  const outlines: [number, number][][] = [];
  for (const p of l.pieces)
    for (const ox of [-2, -1, 0, 1, 2]) for (const oy of [-2, -1, 0, 1, 2]) outlines.push(pieceOutline({ ...p, cx: p.cx + ox * W, cy: p.cy + oy * H }, shapes[p.face]));
  let gaps = 0;
  let doubles = 0;
  const N = 41;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const at: Pt = [((i + 0.437) / N) * W, ((j + 0.291) / N) * H];
      const n = outlines.filter((o) => pointInPolygon(at, o as Pt[])).length;
      if (n === 0) gaps++;
      if (n > 1) doubles++;
    }
  return { gaps: gaps / N / N, doubles: doubles / N / N };
}
const tile = (w: number, h: number, look?: LayMaterial["look"]): LayMaterial => ({ id: "t", name: "T", type: "tile", tileSize: [w, h], look });
const mask = (inside: (x: number, y: number) => boolean) => {
  const m = new Uint8Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) m[y * GRID + x] = inside((x + 0.5) / GRID - 0.5, (y + 0.5) / GRID - 0.5) ? 1 : 0;
  return m;
};
const polygon = (p: [number, number][]) => (x: number, y: number) => pointInPolygon([x, y], p as Pt[]);

test.describe("Fliesen verlegen", () => {
  test("Jedes Muster füllt die Fläche ohne Lücke und ohne Überlappung", () => {
    const patterns = ["gerade", "halb", "drittel", "wild", "hochkant", "diagonal", "fischgraet"] as const;
    for (const [w, h] of [[0.6, 0.3], [0.15, 0.075], [0.3, 0.6], [1.2, 0.2]])
      for (const p of patterns) expect(cover(layoutTiles(tile(w, h, { shape: "rechteck", patterns: [...patterns] }), p), ["rechteck"]), `${p} ${w}×${h}`).toEqual({ gaps: 0, doubles: 0 });
    for (const [shape, w, h] of [["sechseck", 0.2, 0.23], ["sechseck", 0.23, 0.2], ["raute", 0.1, 0.17], ["schuppe", 0.1, 0.1]] as const) {
      const c = cover(layoutTiles(tile(w, h, { shape })), [shape]);
      expect(c.gaps + c.doubles, `${shape} ${w}×${h}`).toBeLessThan(0.01);
    }
  });

  test("Achteck mit Einleger füllt die Fläche", () => {
    const d = 0.2 * (1 - 1 / (1 + Math.SQRT2)) ; // diagonal of the small square between four octagons
    const look = { shape: "teile" as const, repeat: [0.2, 0.2] as [number, number], parts: [
      { shape: "achteck" as const, width: 0.2, height: 0.2, x: 0, y: 0 },
      { shape: "raute" as const, width: d, height: d, x: 0.2 - d / 2, y: 0.2 - d / 2 },
    ] };
    const c = cover(layoutTiles(tile(0.2, 0.2, look)), ["achteck", "raute"]);
    expect(c.gaps + c.doubles).toBeLessThan(0.01);
  });

  test("Passform unregelmäßiger Umrisse wird gefunden", () => {
    const fits: [string, (x: number, y: number) => boolean][] = [
      ["Sechseck", polygon(shapePoints("sechseck"))],
      ["Schuppe", polygon(shapePoints("schuppe"))],
      ["Dreieck", polygon([[0, -0.5], [0.5, 0.5], [-0.5, 0.5]])],
      ["Winkel", (x, y) => x < 0 || y > 0],
      ["Verzahnte Matte", (x, y) => (Math.floor((y + 0.5) * 4) % 2 ? x >= -0.4 : x < 0.4)],
    ];
    for (const [name, inside] of fits) expect(fitOutline(mask(inside))?.coverage, name).toBeGreaterThan(0.97);
    // round tiles cannot close the surface; the rest is joint
    const round = fitOutline(mask((x, y) => x * x + y * y < 0.25))!.coverage;
    expect(round).toBeGreaterThan(0.88);
    expect(round).toBeLessThan(0.94);
    expect(fitOutline(new Uint8Array(GRID * GRID))).toBeNull();
  });

  test("Fliese wird vor einfarbigem und transparentem Hintergrund erkannt", () => {
    const W = 40;
    const picture = (bg: number[], px: (x: number, y: number) => number[]) =>
      Array.from({ length: W * W }, (_, i) => (Math.hypot((i % W) - 20, Math.floor(i / W) - 20) < 14 ? px(i % W, Math.floor(i / W)) : bg)).flat();
    const blue = () => [40, 90, 120, 255];
    expect(findTile(picture([255, 255, 255, 255], blue), W, W).found).toBe("hintergrund");
    expect(findTile(picture([0, 0, 0, 0], blue), W, W).found).toBe("transparent");
    // a white spot inside the tile belongs to the tile
    const spot = findTile(picture([255, 255, 255, 255], (x, y) => (Math.hypot(x - 20, y - 20) < 3 ? [255, 255, 255, 255] : blue())), W, W);
    expect(spot.keep[20 * W + 20]).toBe(1);
    expect(findTile(picture([255, 255, 255, 255], () => [250, 250, 250, 255]), W, W).found).toBe("nichts");
  });

  test("Muster und Fugenfarbe stecken im Belag und ältere Planungen bleiben gültig", () => {
    const ref = coveringRef({ id: "metro-weiss", pattern: "fischgraet", grout: "#8f8e8a" });
    expect(parseCovering(ref)).toEqual({ id: "metro-weiss", pattern: "fischgraet", grout: "#8f8e8a" });
    expect(coveringRef(parseCovering("metro-weiss"))).toBe("metro-weiss");
    expect(parseCovering("metro-weiss~unsinn~rot")).toEqual({ id: "metro-weiss" });
    expect(coveringName(materials, ref)).toContain("Fischgrät, Fuge Grau");
    const plan = templates[0].build("x");
    expect(parsePlan({ ...plan, rooms: plan.rooms.map((r) => ({ ...r, wallMaterial: ref })) })?.rooms[0].wallMaterial).toBe(ref);
  });

  test("Fliesenbedarf: Fläche ohne Öffnungen, mit Verschnitt", () => {
    const base = templates[0].build("x"); // 2,00 × 2,50 m, 2,50 m high
    const plan = { ...base, rooms: [{ ...base.rooms[0], floorMaterial: "fliese-weiss-60", wallMaterial: "farbe-weiss", wallMaterials: undefined }] };
    const [floor, ...rest] = tileNeeds(plan, materials);
    expect(rest).toEqual([]); // paint is no tile
    expect(floor.m2).toBeCloseTo(5.5, 5);
    expect(floor.pieces).toBe(Math.ceil(5.5 / 0.36));
    const holes = plan.openings.reduce((s, o) => s + (o.width * o.height) / 1e6, 0);
    const wall = tileNeeds({ ...plan, rooms: [{ ...plan.rooms[0], wallMaterial: "metro-weiss" }] }, materials).find((n) => n.key === "metro-weiss")!;
    expect(wall.m2).toBeCloseTo((22.5 - holes) * 1.1, 1);
  });
});

test("Verlegemuster und Fugenfarbe im Planer wählen", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/leistungen/planungshilfen/3d-planer");
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await page.getByRole("button", { name: /Ausbau/ }).first().click();
  const tools = page.getByRole("complementary", { name: "Werkzeuge" });
  const walls = tools.getByRole("group", { name: /^Wände/ });
  await walls.getByRole("button", { name: "Metro-Fliese Weiß 7,5 × 15" }).click();
  await walls.getByRole("button", { name: "Fischgrät" }).click();
  await walls.getByRole("button", { name: "Fuge Anthrazit" }).click();
  const ref = "metro-weiss~fischgraet~45443f";
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("axtner-planner-last") ?? "null")?.rooms[0].wallMaterial)).toBe(ref);
  await expect(tools.locator("[data-tile-needs]")).toContainText("Metro-Fliese Weiß 7,5 × 15, Fischgrät, Fuge Anthrazit");
  await expect(tools.locator("[data-tile-needs]")).toContainText(/\d+ Stück/);
  // another tile starts with its own pattern again
  await walls.getByRole("button", { name: "Travertin" }).click();
  await expect(walls.getByRole("button", { name: "Fischgrät" })).toHaveCount(0);
});
