import { expect, test } from "@playwright/test";

// Headless browsers draw the 3D room in software: two scenes at once block each other for many seconds
test.describe.configure({ mode: "default", timeout: 120_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/3d-planer");
  // The banner appears after hydration: wait for it, otherwise it can cover the planner's dialogs later
  await page.getByRole("button", { name: "Alle ablehnen" }).click();
  await expect(page.getByRole("dialog", { name: "Privatsphäreeinstellungen" })).toBeHidden();
});

test("Startbildschirm ist nie leer", async ({ page }) => {
  await expect(page.locator("h1")).toHaveText("3D-Planer für Bad und Wohnung");
  await expect(page.getByRole("button", { name: /Bad planen/ })).toBeVisible();
});

test("Vorlage laden, automatisch einrichten, speichern und per Code wieder laden", async ({ page }) => {
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await expect(page.getByRole("application", { name: /Grundriss-Editor/ })).toBeVisible();

  await page.getByRole("button", { name: /Einrichten/ }).first().click();
  await page.getByRole("button", { name: "Modern", exact: true }).click();
  const items = page.locator('svg[role="application"] title');
  await expect.poll(() => items.count()).toBeGreaterThan(3);

  await page.getByRole("button", { name: "Speichern" }).click();
  const dialog = page.getByRole("dialog", { name: "Planung gespeichert" });
  await expect(dialog).toBeVisible();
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
  await page.getByRole("button", { name: /^WC Geberit One/ }).first().click();
  const items = page.locator('svg[role="application"] title');
  await expect(items).toHaveCount(1);
  await page.getByRole("button", { name: /Rückgängig/ }).click();
  await expect(items).toHaveCount(0);
  await page.getByRole("button", { name: /Wiederholen/ }).click();
  await expect(items).toHaveCount(1);
});

test("Tür und Fenster: fehlende werden gemeldet, gesetzt und in 3D per Klick platziert", async ({ page }) => {
  test.slow();
  await page.getByRole("button", { name: "Raum anlegen" }).click();
  await page.getByRole("button", { name: /Offene Punkte/ }).click();
  await page.getByRole("button", { name: "Automatisch setzen" }).first().click();
  await expect(page.getByText("Bad: Es fehlt eine Tür.")).toHaveCount(0);
  await page.getByRole("button", { name: "Selbst setzen" }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 20_000 });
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
  await page.getByRole("button", { name: /Wohnung planen/ }).click();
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

test("3D Ansicht und PDF-Export", async ({ page }) => {
  await page.getByRole("button", { name: /Kompaktes Bad/ }).click();
  await page.getByRole("button", { name: "3d", exact: true }).click();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 20_000 });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});
