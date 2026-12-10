import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/3d-planer");
  const reject = page.getByRole("button", { name: "Alle ablehnen" });
  if (await reject.isVisible().catch(() => false)) await reject.click();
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
  await page.getByRole("button", { name: /Wand-WC/ }).first().click();
  const items = page.locator('svg[role="application"] title');
  await expect(items).toHaveCount(1);
  await page.getByRole("button", { name: /Rückgängig/ }).click();
  await expect(items).toHaveCount(0);
  await page.getByRole("button", { name: /Wiederholen/ }).click();
  await expect(items).toHaveCount(1);
});

test("3D Ansicht und PDF-Export", async ({ page }) => {
  await page.getByRole("button", { name: /Kompaktes Bad/ }).click();
  await page.getByRole("button", { name: "3d", exact: true }).click();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 20_000 });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});
