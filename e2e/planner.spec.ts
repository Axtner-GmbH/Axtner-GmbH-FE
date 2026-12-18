import { expect, test, type Page } from "@playwright/test";
import { products, stylePackages } from "@/content/catalog";
import { DOOR_SWINGS, doorLeaf, opensInto, swingOf, swingPatch } from "@/lib/planner/doors";
import { autoFurnish } from "@/lib/planner/furnish";
import { openingsOnWall, pointInPolygon, rectRoom, walls, type Pt } from "@/lib/planner/geometry";
import { mainRoom, offered, offeredPackages } from "@/lib/planner/offer";
import { estimatePlan, estimateText, priceLabel, priceOf } from "@/lib/planner/price";
import { itemsInFront, planIssues } from "@/lib/planner/rooms";
import { parsePlan, SCHEMA_VERSION, type Plan } from "@/lib/planner/schema";
import { layoutProblems } from "@/lib/planner/space";
import { templates } from "@/lib/planner/templates";
import { barriers, eyeShot, insideSomething, walkStep } from "@/lib/planner/view";

const map = new Map(products.map((p) => [p.slug, p]));
const has = (plan: Plan, category: string) => plan.items.filter((i) => map.get(i.productSlug)?.category === category);
const URL = "/leistungen/planungshilfen/3d-planer";
const lastPlan = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("axtner-planner-last") ?? "null") as Plan | null);
const furniture = 'svg[role="application"] title';

// Headless browsers draw the 3D room in software: two scenes at once block each other for many seconds
test.describe.configure({ mode: "default", timeout: 120_000 });

/* ───────── rules of the planner, checked without a browser ───────── */
test.describe("Regeln", () => {
  test("Vorlagen öffnen eingerichtet, wie ihr Text es verspricht", () => {
    for (const t of templates) {
      const plan = t.build(t.id);
      expect(parsePlan(plan), t.name).not.toBeNull();
      expect(layoutProblems(plan, map), t.name).toEqual([]);
      expect(planIssues(plan, map), t.name).toEqual([]);
      // what the text names is in the plan
      const says = (w: RegExp) => w.test(t.description);
      if (says(/wanne/i)) expect(has(plan, "badewanne").length, t.name).toBeGreaterThan(0);
      if (says(/Dusche/)) expect(has(plan, "dusche").length, t.name).toBeGreaterThan(0);
      if (says(/Doppelwaschtisch/)) expect(has(plan, "waschtisch").some((i) => map.get(i.productSlug)!.width >= 1200), t.name).toBe(true);
    }
  });

  test("Ältere Planungen (Version 3) lassen sich öffnen", () => {
    const { floors, stairs, decals, images, fittings, lampTone, ...old } = templates[0].build("alt");
    expect([floors, stairs, decals, images, fittings, lampTone]).toBeTruthy();
    const plan = parsePlan({ ...old, schemaVersion: 3 });
    expect(plan?.schemaVersion).toBe(SCHEMA_VERSION);
    expect(plan?.floors).toEqual(["Erdgeschoss"]);
    expect(plan?.items).toHaveLength(old.items.length);
  });

  test("Automatisch einrichten passt sich der Raumgröße an und lässt Türen frei", () => {
    const room = (w: number, d: number): Plan => ({
      ...templates[0].build("x"),
      items: [],
      rooms: [{ ...templates[0].build("x").rooms[0], points: rectRoom(0, 0, w, d) }],
      openings: [{ id: "o1", roomId: "r1", wall: 2, kind: "door", offset: 800, width: 885, height: 2010, sill: 0 }],
    });
    for (const pkg of stylePackages.filter((p) => p.roomType === "bad")) {
      for (const [w, d] of [[2000, 2500], [4000, 4000]]) {
        const plan = room(w, d);
        let n = 0;
        plan.items = autoFurnish(plan, plan.rooms[0], pkg, map, () => `i${n++}`);
        expect(layoutProblems(plan, map), `${pkg.name} ${w}×${d}`).toEqual([]);
        expect(has(plan, "wc"), pkg.name).toHaveLength(1);
        // small rooms: shower or bathtub, depending on the style
        expect(has(plan, "dusche").length + has(plan, "badewanne").length, pkg.name).toBe(w === 4000 ? 2 : 1);
        if (w === 4000) {
          expect(has(plan, "badewanne"), pkg.name).toHaveLength(1);
          expect(has(plan, "waschtisch").some((i) => map.get(i.productSlug)!.width >= 1200), pkg.name).toBe(true);
        }
      }
    }
  });

  test("Türen öffnen in alle vier Richtungen, in jedem Raum und an jeder Wand", () => {
    const base = templates[0].build("x");
    for (const points of [rectRoom(0, 0, 3000, 3000), [...rectRoom(0, 0, 3000, 3000)].reverse()]) {
      const room = { ...base.rooms[0], points };
      for (const w of walls(room))
        for (const s of DOOR_SWINGS) {
          const door = { id: "d", roomId: room.id, wall: w.index, kind: "door" as const, offset: 1500, width: 900, height: 2010, sill: 0, ...swingPatch(room, w, s) };
          expect(swingOf(room, w, door)).toEqual(s);
          const { hinge, tip } = doorLeaf(room, w, door);
          const mid: Pt = [(hinge[0] + tip[0]) / 2, (hinge[1] + tip[1]) / 2];
          expect(pointInPolygon(mid, points as Pt[])).toBe(s.into === "innen");
          // left as seen from the middle of the room looking at the door (y points down in the plan)
          const look: Pt = [(w.a[0] + w.b[0]) / 2 - 1500, (w.a[1] + w.b[1]) / 2 - 1500];
          const cross = look[0] * (hinge[1] - 1500) - look[1] * (hinge[0] - 1500);
          expect(cross < 0 ? "links" : "rechts").toBe(s.side);
        }
    }
  });

  test("Öffnungsrichtung: Platzbedarf liegt dort, wohin die Tür aufgeht", () => {
    const home = templates.find((t) => t.mode === "wohnung")!.build("w");
    const door = home.openings.find((o) => o.id === "o6")!; // bathroom door to the hallway
    const bath = home.rooms.find((r) => r.id === "r5")!;
    const hall = home.rooms.find((r) => walls(r).some((w) => r.id !== "r5" && openingsOnWall(home, r, w).some((o) => o.id === "o6")))!;
    expect([opensInto(door, bath), opensInto(door, hall)]).toEqual([true, false]);
    expect([opensInto({ ...door, swing: "out" }, bath), opensInto({ ...door, swing: "out" }, hall)]).toEqual([false, true]);
    // a toilet 70 cm behind a door of 88 cm is in the way only when the door opens inwards
    const one = templates[0].build("x");
    const plan = { ...one, rooms: [{ ...one.rooms[0], points: rectRoom(0, 0, 3000, 3000) }], openings: [], items: [{ id: "i", productSlug: "regalwand", x: 1500, y: 1000, rotation: 0 }] };
    const block = new Map([["regalwand", { ...products[0], width: 600, depth: 600, height: 400, elevation: 0, mount: "floor" as const, shape: "toilet" as const }]]);
    const d = { id: "d", roomId: "r1", wall: 0, kind: "door" as const, offset: 1500, width: 885, height: 2010, sill: 0 };
    expect(itemsInFront(plan, d, block)).toHaveLength(1);
    expect(itemsInFront(plan, { ...d, swing: "out" }, block)).toHaveLength(0);
  });

  test("Preise: fehlende werden gezählt, keine Summe sieht vollständig aus", () => {
    const plan = templates[1].build("x");
    const catalog = { products, stylePackages, materials: [] };
    const est = estimatePlan(plan, catalog, map);
    expect(est.open).toBeGreaterThan(0);
    expect(est.complete).toBe(false);
    const text = estimateText(est);
    expect(text.title + text.note).toMatch(/nur \d+ von \d+ Positionen|noch keine Preise|keinen Preis/);
    const single = { ...plan, rooms: [], openings: [], items: plan.items.filter((i) => priceOf(map.get(i.productSlug)) > 0).slice(0, 1) };
    expect(estimatePlan(single, catalog, map).complete).toBe(true);
  });

  test("Angebot: keine Möbel und keine Küchen, auch nicht in alten Planungen", () => {
    const list = products.filter(offered).map((p) => p.slug);
    const gone = ["bett-180", "bett-90", "kleiderschrank-200", "sofa-3", "esstisch-160", "stuhl", "teppich", "pendelleuchte", "kueche-unterschrank-60", "kueche-oberschrank-60"];
    for (const slug of gone.filter((g) => g !== "pendelleuchte")) expect(map.has(slug), slug).toBe(false);
    for (const slug of gone) expect(list, slug).not.toContain(slug);
    for (const slug of ["regal", "pflanze", "deckenleuchte", "flachheizkoerper", "waschtisch-doppel-120"]) expect(list).toContain(slug);
    // every real product stays
    expect(products.filter((p) => !p.placeholder && !p.hidden && !offered(p))).toEqual([]);
    for (const slug of ["regal", "pflanze", "deckenleuchte"]) expect(priceLabel(map.get(slug))).toBe("Preis auf Anfrage");
    expect(priceLabel(map.get("flachheizkoerper"))).toContain("Beispielpreis");
    for (const type of ["wohnen", "schlafen", "kinder", "kueche", "flur"] as const) expect(offeredPackages(stylePackages, type)).toEqual([]);
    expect(stylePackages.every((s) => s.roomType === "bad" || s.roomType === "wc")).toBe(true);
    // a flat saved before: the furniture goes, the bathroom and the rooms stay
    const flat = templates.find((t) => t.mode === "wohnung")!.build("alt");
    const old = { ...flat, schemaVersion: 5, items: [...flat.items, { id: "x1", productSlug: "sofa-3", variant: "anthrazit", x: 480, y: 2100, rotation: -90 }, { id: "x2", productSlug: "kueche-unterschrank-60", variant: "weiss", x: 305, y: 4625, rotation: 0 }] };
    const opened = parsePlan(old)!;
    expect(opened.schemaVersion).toBe(SCHEMA_VERSION);
    expect(opened.rooms).toHaveLength(flat.rooms.length);
    expect(opened.items.map((i) => i.id)).toEqual(flat.items.map((i) => i.id));
    // 3D and the panels start in the bathroom
    expect(mainRoom(flat.rooms)?.type).toBe("bad");
    expect(autoFurnish(flat, flat.rooms.find((r) => r.type === "wohnen")!, stylePackages[0], map, () => "n")).toEqual([]);
    expect(offeredPackages(stylePackages, "bad").length).toBeGreaterThan(2);
    for (const t of templates) for (const i of t.build("x").items) expect(offered(map.get(i.productSlug)!), i.productSlug).toBe(true);
  });

  test("Augenhöhe steht in jedem Raum im Raum, Begehen endet an Wänden und führt durch Türen", () => {
    for (const t of templates) {
      const plan = t.build(t.id);
      const solid = barriers(plan, map);
      const xs = plan.rooms.flatMap((q) => q.points.map((p) => p[0] / 1000));
      const ys = plan.rooms.flatMap((q) => q.points.map((p) => p[1] / 1000));
      const box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      for (const r of plan.rooms) {
        const shot = eyeShot(plan, r, map, 1.5);
        expect(pointInPolygon(shot.from, r.points as Pt[]), `${t.name}, ${r.name}`).toBe(true);
        expect(insideSomething(solid, shot.from[0] / 1000, shot.from[1] / 1000), `${t.name}, ${r.name}`).toBe(false);
        // a long walk in many directions: never outside, and every room can be reached
        const pos = { x: shot.from[0] / 1000, z: shot.from[1] / 1000 };
        const seen = new Set<string>();
        let outside = 0;
        // repeatable random directions
        let seed = 7;
        let a = 0;
        for (let i = 0; i < 40_000; i++) {
          if (i % 35 === 0) {
            seed = (seed * 48271) % 2147483647;
            a = (seed / 2147483647) * Math.PI * 2;
          }
          walkStep(solid, pos, Math.cos(a) * 0.12, Math.sin(a) * 0.12);
          if (pos.x < box[0] || pos.x > box[1] || pos.z < box[2] || pos.z > box[3]) outside++;
          const here = plan.rooms.find((q) => pointInPolygon([pos.x * 1000, pos.z * 1000], q.points as Pt[]));
          if (here) seen.add(here.id);
        }
        expect(outside, `${t.name}, ab ${r.name}`).toBe(0);
        expect(seen.size, `${t.name}, ab ${r.name}`).toBe(plan.rooms.length);
      }
    }
  });
});

test.describe("Im Browser", () => {
test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  // The banner appears after hydration: wait for it, otherwise it can cover the planner's dialogs later
  await page.getByRole("button", { name: "Alle ablehnen" }).click();
  await expect(page.getByRole("dialog", { name: "Privatsphäreeinstellungen" })).toBeHidden();
});

test("Startbildschirm ist nie leer", async ({ page }) => {
  await expect(page.locator("h1")).toHaveText("3D-Badplaner");
  await expect(page.getByRole("button", { name: /Bad planen/ })).toBeVisible();
});

test("Vorlage laden, automatisch einrichten, speichern und per Code wieder laden", async ({ page }) => {
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await expect(page.getByRole("application", { name: /Grundriss-Editor/ })).toBeVisible();

  await page.getByRole("button", { name: /Einrichten/ }).first().click();
  await page.getByRole("button", { name: "Modern", exact: true }).click();
  const items = page.locator('svg[role="application"] title');
  await expect.poll(() => items.count()).toBeGreaterThan(3);

  await page.getByRole("button", { name: "Speichern", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Planung gespeichert" });
  // the first save compiles the server action in development
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  const code = (await dialog.locator(".font-mono").textContent())!.trim();
  expect(code).toMatch(/^[A-Z2-9]{6}$/);
  await dialog.getByRole("button", { name: "Schließen" }).click();

  // Autosave: reload offers to continue
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByRole("button", { name: /Familienbad weiterplanen/ })).toBeVisible();

  // Load by code
  await page.getByLabel("Planungscode").fill(code);
  await page.getByRole("button", { name: "Laden", exact: true }).click();
  await expect(page.getByRole("application", { name: /Grundriss-Editor/ })).toBeVisible();
  await expect.poll(() => page.locator('svg[role="application"] title').count()).toBeGreaterThan(3);
});

test("Rückgängig und Wiederholen", async ({ page }) => {
  await page.getByRole("button", { name: /Kompaktes Bad/ }).click();
  await page.getByRole("button", { name: /Einrichten/ }).first().click();
  // the template opens furnished
  const items = page.locator(furniture);
  const before = await items.count();
  expect(before).toBeGreaterThan(3);
  await page.getByRole("button", { name: /^WC Geberit One/ }).first().click();
  await expect(items).toHaveCount(before + 1);
  await page.getByRole("button", { name: /Rückgängig/ }).click();
  await expect(items).toHaveCount(before);
  await page.getByRole("button", { name: /Wiederholen/ }).click();
  await expect(items).toHaveCount(before + 1);
});

test("Tür und Fenster: fehlende werden gemeldet, gesetzt und in 3D per Klick platziert", async ({ page }) => {
  test.slow();
  await page.getByRole("button", { name: "Raum anlegen" }).click();
  await page.getByRole("button", { name: /Offene Punkte/ }).click();
  await page.getByRole("button", { name: "Automatisch setzen" }).first().click();
  await expect(page.getByText("Bad: Es fehlt eine Tür.")).toHaveCount(0);
  await page.getByRole("button", { name: "Selbst setzen" }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Klicken Sie auf die Wand")).toBeVisible();
  // one of the two visible walls is free
  await page.waitForTimeout(4000);
  const b = (await canvas.boundingBox())!;
  for (const x of [0.72, 0.3]) {
    if (!(await page.getByText("Klicken Sie auf die Wand").isVisible())) break;
    await page.mouse.move(b.x + b.width * x, b.y + b.height * 0.45);
    await page.mouse.click(b.x + b.width * x, b.y + b.height * 0.45);
    await page.waitForTimeout(800);
  }
  await expect(page.getByRole("button", { name: /Offene/ })).toHaveCount(0);
});

test("Neue Räume docken an und teilen sich eine Wand", async ({ page }) => {
  await page.getByRole("button", { name: /Ganze Wohnung planen/ }).click();
  const tools = page.getByRole("complementary", { name: "Werkzeuge" });
  const add = tools.getByRole("button", { name: "+ Raum hinzufügen" });
  for (const type of ["Flur", "Bad", "Schlafzimmer"]) {
    await tools.getByLabel("Raumtyp").first().selectOption({ label: type });
    await add.click();
  }
  await page.waitForTimeout(800); // autosave
  const gaps = await page.evaluate(() => {
    const plan = JSON.parse(localStorage.getItem("axtner-planner-last")!) as { rooms: { points: [number, number][] }[] };
    const box = plan.rooms.map((r) => ({ x0: Math.min(...r.points.map((p) => p[0])), x1: Math.max(...r.points.map((p) => p[0])), y0: Math.min(...r.points.map((p) => p[1])), y1: Math.max(...r.points.map((p) => p[1])) }));
    return box.map((a, i) => Math.min(...box.filter((_, j) => j !== i).map((b) => Math.max(b.x0 - a.x1, a.x0 - b.x1, b.y0 - a.y1, a.y0 - b.y1))));
  });
  expect(gaps).toEqual([120, 120, 120]);
});

test("3D-Ansicht und PDF-Export", async ({ page }) => {
  await page.getByRole("button", { name: /Kompaktes Bad/ }).click();
  await page.getByRole("button", { name: "3D", exact: true }).click();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 60_000 });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF", exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});

test("Ein Klick auf ein Objekt in 3D wählt das Objekt, nicht die Wand dahinter", async ({ page }) => {
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await page.getByRole("button", { name: "3D", exact: true }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(5000);
  const b = (await canvas.boundingBox())!;
  // the name appears over the object under the pointer
  const label = page.locator("span.w-max", { hasText: "Doppelwaschtisch" });
  for (const [x, y] of [[0.36, 0.68], [0.4, 0.64], [0.32, 0.66], [0.42, 0.68], [0.36, 0.74]]) {
    await page.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 3 });
    // drawn in software the scene answers slowly
    if (!(await label.waitFor({ timeout: 4000 }).then(() => true, () => false))) continue;
    await page.mouse.down();
    await page.mouse.up();
    break;
  }
  const tools = page.getByRole("complementary", { name: "Werkzeuge" });
  await expect(tools.getByRole("heading", { name: "Gewähltes Objekt" })).toBeVisible();
  await expect(tools).toContainText("Doppelwaschtisch");
});

test("Preisangabe nennt fehlende Preise in Ansehen und Anfrage", async ({ page }) => {
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await page.getByRole("button", { name: /Anfrage/ }).first().click();
  const note = page.locator("[data-price]");
  await expect(note).toContainText(/nur \d+ von \d+ Positionen/);
  await expect(note).toContainText("Beispielpreise");
});

test("Auswahl von der Startseite wird übernommen, ohne eine vorhandene Planung zu ersetzen", async ({ page }) => {
  const link = `${URL}?fliese=salbei&armatur=messing&licht=warm`;
  await page.goto(link);
  await expect(page.getByRole("application", { name: /Grundriss-Editor/ })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${URL}$`));
  await expect.poll(async () => (await lastPlan(page))?.fittings).toBe("messing");
  const first = (await lastPlan(page))!;
  expect(first.rooms[0].wallMaterial).toBe("fliese-salbei");
  expect(first.lampTone).toBe("warm");
  expect(first.items.length).toBeGreaterThan(3);

  // second visit with other choices: the planner asks first
  await page.goto(`${URL}?fliese=schiefer&armatur=unsinn&licht=neutral`);
  const ask = page.getByRole("dialog", { name: "Neues Bad beginnen?" });
  await expect(ask).toBeVisible();
  expect((await lastPlan(page))!.id).toBe(first.id);
  await ask.getByRole("button", { name: "Neues Bad mit dieser Auswahl" }).click();
  await expect.poll(async () => (await lastPlan(page))?.rooms[0].wallMaterial).toBe("fliese-schiefer");
  // an unknown value is ignored, and the earlier plan is still offered
  expect((await lastPlan(page))!.fittings).toBe("chrom");
  await page.getByRole("button", { name: "Neu", exact: true }).click();
  await expect(page.getByText("Davor bearbeitet")).toBeVisible();
});

test("Link mit Planungscode öffnet die gespeicherte Planung", async ({ page }) => {
  await page.getByRole("button", { name: /Bad in L-Form/ }).click();
  await page.getByRole("button", { name: "Speichern", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Planung gespeichert" });
  const code = (await dialog.locator(".font-mono").textContent())!.trim();
  await page.goto("/impressum");
  // choices in the same link never replace the shared plan
  await page.goto(`${URL}?fliese=salbei#u=${code}`);
  await expect(page.getByLabel("Name der Planung")).toHaveValue("Bad in L-Form");
  await expect.poll(async () => (await lastPlan(page))?.rooms[0].wallMaterial).not.toBe("fliese-salbei");
});

test("Sticker an die Wand: setzen, ändern, rückgängig, gespeichert", async ({ page }) => {
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await page.getByRole("button", { name: "Zweig", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Gewähltes Wandbild" })).toBeVisible();
  await page.getByLabel("Breite").fill("40");
  await page.getByLabel("Breite").press("Enter");
  await expect.poll(async () => (await lastPlan(page))?.decals[0]?.width).toBe(400);
  await page.getByRole("button", { name: /Rückgängig/ }).click();
  await page.getByRole("button", { name: /Rückgängig/ }).click();
  await expect.poll(async () => (await lastPlan(page))?.decals.length).toBe(0);
});

test("Zwei Stockwerke mit Treppe", async ({ page }) => {
  await page.getByRole("button", { name: /2-Zimmer-Wohnung/ }).click();
  await page.getByRole("button", { name: /Grundriss/ }).first().click();
  await page.getByRole("button", { name: "Treppe mit Wendung" }).click();
  await page.getByRole("button", { name: "+ Stockwerk" }).click();
  const tools = page.getByRole("complementary", { name: "Werkzeuge" });
  await tools.getByRole("button", { name: "+ Raum hinzufügen" }).click();
  await expect.poll(async () => (await lastPlan(page))?.rooms.filter((r) => r.level === 1).length).toBe(1);
  const plan = (await lastPlan(page))!;
  expect(plan.floors).toEqual(["Erdgeschoss", "Obergeschoss"]);
  expect(plan.stairs).toHaveLength(1);
  // stairs are no product and cost nothing in the estimate
  expect(plan.items.some((i) => i.productSlug.startsWith("treppe"))).toBe(false);
  await page.getByRole("group", { name: "Stockwerk", exact: true }).getByRole("button", { name: "Erdgeschoss" }).click();
  await expect(page.locator(`svg[role="application"] text`, { hasText: "Wohnzimmer" })).toBeVisible();
});
});

test("Öffnungsrichtung einer Tür ändern, rückgängig, gespeichert", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await page.getByRole("button", { name: /Ausbau/ }).first().click();
  const box = (await page.locator("g:has(> [data-door]) > line").last().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const pick = page.getByRole("complementary", { name: "Werkzeuge" }).getByRole("group", { name: "Öffnungsrichtung" });
  const door = page.locator("[data-door]");
  const before = await door.getAttribute("d");
  await expect(pick.locator('[aria-pressed="true"]')).toHaveCount(1);
  const seen = new Set<string | null>();
  for (const side of ["links", "rechts"])
    for (const into of ["innen", "außen"]) {
      const b = pick.getByRole("button", { name: `Scharnier ${side}, nach ${into}` });
      await b.click();
      await expect(b).toHaveAttribute("aria-pressed", "true");
      seen.add(await door.getAttribute("d"));
    }
  expect(seen.size).toBe(4);
  expect(seen.has(before)).toBe(true);
  await expect.poll(async () => (await lastPlan(page))?.openings.find((o) => o.kind === "door")?.swing).toBe("out");
  await page.getByRole("button", { name: "Rückgängig" }).click();
  await expect(door).toHaveAttribute("data-door", /-in$/);
});
