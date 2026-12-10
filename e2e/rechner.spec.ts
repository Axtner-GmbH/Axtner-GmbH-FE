import { expect, test, type Page } from "@playwright/test";

/** /rechner hub and calculators: SEO basics, structured data and two calculations. Runs in the "desktop" project. */

async function rejectCookies(page: Page) {
  const btn = page.getByRole("button", { name: "Alle ablehnen" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

/** All @type values from every JSON-LD script on the page. */
async function jsonLdTypes(page: Page): Promise<string[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types: string[] = [];
  const collect = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(collect);
    if (!node || typeof node !== "object") return;
    const t = (node as Record<string, unknown>)["@type"];
    if (typeof t === "string") types.push(t);
    else if (Array.isArray(t)) types.push(...t.filter((x): x is string => typeof x === "string"));
  };
  for (const text of raw) collect(JSON.parse(text));
  return types;
}

const PAGES: { path: string; types: string[] }[] = [
  { path: "/rechner", types: ["CollectionPage", "BreadcrumbList"] },
  { path: "/rechner/waermepumpe-kosten", types: ["WebApplication", "BreadcrumbList", "FAQPage"] },
  { path: "/rechner/heizungsfoerderung", types: ["WebApplication", "BreadcrumbList", "FAQPage"] },
  { path: "/rechner/heizkostenvergleich", types: ["WebApplication", "BreadcrumbList", "FAQPage"] },
  { path: "/rechner/fliesenbedarf", types: ["WebApplication", "BreadcrumbList", "FAQPage"] },
  { path: "/rechner/heizlast-schaetzung", types: ["WebApplication", "BreadcrumbList", "FAQPage"] },
];

for (const { path, types } of PAGES) {
  test(`Rechner SEO-Grundlagen: ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path.replace(/\//g, "\\/")}$`));
    const found = await jsonLdTypes(page);
    for (const t of types) expect(found, `JSON-LD @type ${t} on ${path}`).toContain(t);
  });
}

test("WebApplication-Daten: kostenlos und Kategorie", async ({ page }) => {
  await page.goto("/rechner/fliesenbedarf");
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  const app = raw
    .flatMap((t) => [JSON.parse(t)].flat())
    .find((n: Record<string, unknown>) => n["@type"] === "WebApplication") as Record<string, unknown> & { offers: { price: number } };
  expect(app.applicationCategory).toBe("UtilitiesApplication");
  expect(app.offers.price).toBe(0);
});

test("Rechner-Hub verlinkt alle Rechner und den Bad-Budgetkalkulator", async ({ page }) => {
  await page.goto("/rechner");
  for (const href of [
    "/rechner/waermepumpe-kosten",
    "/rechner/heizungsfoerderung",
    "/rechner/heizkostenvergleich",
    "/rechner/fliesenbedarf",
    "/rechner/heizlast-schaetzung",
    "/leistungen/planungshilfen/bad-budgetkalkulator",
  ]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeAttached();
  }
});

test("Fliesenbedarf: 3 × 2 m Boden, Fliese 30 × 60 cm, 10 % Verschnitt = 37 Fliesen", async ({ page }) => {
  await page.goto("/rechner/fliesenbedarf");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Fliesenbedarf-Rechner" });
  await form.getByLabel("Raumlänge").fill("3");
  await form.getByLabel("Raumbreite").fill("2");
  await form.getByLabel("Wände fliesen").uncheck();
  await form.getByLabel("Fliesenlänge").fill("30");
  await form.getByLabel("Fliesenbreite").fill("60");
  await form.getByLabel("Verschnitt").fill("10");
  // 3 × 2 = 6 m² × 1,1 = 6,6 m² ÷ 0,18 m² = 36,67 → 37
  await expect(page.locator('[data-result="fliesen"]')).toHaveText("37");
  await form.getByLabel("Fliesen pro Paket").fill("8");
  await expect(page.locator('[data-result="pakete"]')).toHaveText("5");
});

test("Heizungsförderung: Ergebnis erscheint nach Eingabe der Kosten", async ({ page }) => {
  await page.goto("/rechner/heizungsfoerderung");
  await rejectCookies(page);
  await expect(page.locator('[data-result="zuschuss"]')).toHaveCount(0);
  await page.getByRole("form", { name: "Heizungsförderung-Rechner" }).getByLabel("Kosten der neuen Heizung inkl. Einbau").fill("20.000");
  await expect(page.locator('[data-result="zuschuss"]')).toHaveText(/^\d{1,3}(\.\d{3})*\s€$/);
  await expect(page.getByText(/Unverbindliche Schätzung, Stand \d{2}\/\d{4}/)).toBeVisible();
});

test("Ungeprüfte Rechnerwerte sind sichtbar markiert", async ({ page }) => {
  await page.goto("/rechner/heizkostenvergleich");
  expect(await page.locator("[data-pruefen]").count()).toBeGreaterThan(0);
});
