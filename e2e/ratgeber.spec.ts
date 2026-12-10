import { expect, test, type Page } from "@playwright/test";

/**
 * Ratgeber hub, pillar articles and Förderung hub (ArticleView template).
 * Runs in the "desktop" project only (the mobile project matches site.spec only),
 * so the sticky TOC aside (hidden below lg) is visible.
 */

async function rejectCookies(page: Page) {
  const btn = page.getByRole("button", { name: "Alle ablehnen" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

/** All @type values from every JSON-LD script on the page (handles arrays, @graph and array-valued @type). */
async function jsonLdTypes(page: Page): Promise<string[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(raw.length).toBeGreaterThan(0);
  const types: string[] = [];
  const collect = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(collect);
    if (!node || typeof node !== "object") return;
    const o = node as Record<string, unknown>;
    const t = o["@type"];
    if (typeof t === "string") types.push(t);
    else if (Array.isArray(t)) types.push(...t.filter((x): x is string => typeof x === "string"));
    if (o["@graph"]) collect(o["@graph"]);
  };
  for (const text of raw) {
    let parsed: unknown;
    expect(() => (parsed = JSON.parse(text)), `JSON-LD parses: ${text.slice(0, 80)}`).not.toThrow();
    collect(parsed);
  }
  return types;
}

const PAGES: { path: string; types: string[] }[] = [
  { path: "/ratgeber", types: ["CollectionPage", "BreadcrumbList"] },
  { path: "/ratgeber/waermepumpe", types: ["Article", "FAQPage", "BreadcrumbList"] },
  { path: "/ratgeber/heizung", types: ["Article", "FAQPage", "BreadcrumbList"] },
  { path: "/ratgeber/bad", types: ["Article", "FAQPage", "BreadcrumbList"] },
  { path: "/ratgeber/haustechnik", types: ["Article", "FAQPage", "BreadcrumbList"] },
  { path: "/foerderung", types: ["Article", "FAQPage", "BreadcrumbList"] },
];

const ARTICLES = PAGES.filter((p) => p.path !== "/ratgeber").map((p) => p.path);

for (const { path, types } of PAGES) {
  test(`SEO-Grundlagen: ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).trim().length).toBeGreaterThan(0);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    await expect(canonical).toHaveAttribute("href", new RegExp(`${path.replace(/\//g, "\\/")}$`));
    const found = await jsonLdTypes(page);
    for (const t of types) expect(found, `JSON-LD @type ${t} on ${path}`).toContain(t);
  });
}

for (const path of ARTICLES) {
  test(`Inhaltsverzeichnis verweist auf vorhandene H2: ${path}`, async ({ page }) => {
    await page.goto(path);
    const toc = page.getByRole("navigation", { name: "Inhaltsverzeichnis", exact: true });
    await expect(toc).toBeVisible();
    const hrefs = await toc.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThan(2);
    for (const href of hrefs) {
      await expect(page.locator(`h2[id="${href.slice(1)}"]`), `Ziel ${href}`).toHaveCount(1);
    }
  });

  test(`Quellen und FAQ: ${path}`, async ({ page }) => {
    await page.goto(path);
    await rejectCookies(page);

    const sources = page.locator('#quellen + ol a[href^="http"]');
    expect(await sources.count()).toBeGreaterThan(0);
    const rels = await sources.evaluateAll((as) => as.map((a) => a.getAttribute("rel") ?? ""));
    for (const rel of rels) expect(rel.split(/\s+/)).toContain("noopener");

    const faqButtons = page.locator("#faq + div button[aria-expanded]");
    expect(await faqButtons.count()).toBeGreaterThan(0);
    const first = faqButtons.first();
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await first.click();
    await expect(first).toHaveAttribute("aria-expanded", "true");
    const panelId = await first.getAttribute("aria-controls");
    await expect(page.locator(`[id="${panelId}"]`)).toBeVisible();
  });
}

test.describe("Inhaltsverzeichnis: Klick springt zur Überschrift", () => {
  // Reduced motion turns Lenis smooth scrolling off, so the anchor uses native browser navigation (hash + scroll).
  test.use({ reducedMotion: "reduce" });

  test("/ratgeber/waermepumpe", async ({ page }) => {
    await page.goto("/ratgeber/waermepumpe");
    await rejectCookies(page);
    const toc = page.getByRole("navigation", { name: "Inhaltsverzeichnis", exact: true });
    const link = toc.locator('a[href^="#"]').nth(2);
    const href = (await link.getAttribute("href"))!;
    const heading = page.locator(`h2[id="${href.slice(1)}"]`);
    await expect(heading).not.toBeInViewport();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(heading).toBeInViewport();
  });
});

test("Ungeprüfte Angaben sind auf /foerderung im Markup markiert (für den QA-Bericht, auf der Seite ausgeblendet)", async ({ page }) => {
  await page.goto("/foerderung");
  const marks = page.locator("[data-pruefen]");
  expect(await marks.count()).toBeGreaterThan(0);
  await expect(marks.first()).toContainText("PRÜFEN");
});

test("Unbekannter Ratgeber liefert 404", async ({ page }) => {
  const res = await page.goto("/ratgeber/gibt-es-nicht");
  expect(res?.status()).toBe(404);
});

test("Startseite verlinkt Ratgeber und Förderung", async ({ page }) => {
  await page.goto("/");
  // the Ratgeber teaser section was replaced by the situation picker and the Leistungen panels (docs/design/HOME-PLAN.md)
  const main = page.locator("main");
  await expect(main.locator('a[href="/ratgeber"]').first()).toBeAttached();
  await expect(main.locator('a[href*="foerderung"]').first()).toBeAttached();
});

// a11y smoke: @axe-core/playwright is not a dependency (package.json), so no axe scan here.
