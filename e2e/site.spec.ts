import { expect, test, type Page } from "@playwright/test";
import { getProducts } from "@/lib/data/adapters/mock";
import { BESCHREIBUNG_MAX, produktBeschreibung, produktTitel, TITEL_MAX } from "@/lib/produkte/meta";
import { isIndexable } from "@/lib/produkte/oeffentlich";

async function rejectCookies(page: Page) {
  // the banner appears after hydration: wait for it (it may also be absent, e.g. after an earlier choice)
  const btn = page.getByRole("button", { name: "Alle ablehnen" });
  await btn.waitFor({ state: "visible", timeout: 5000 }).then(() => btn.click(), () => {});
}

test("Produkte: Titel und Beschreibung passen in ein Suchergebnis und sind eindeutig", () => {
  const products = getProducts({}).filter(isIndexable);
  const titles = products.map(produktTitel);
  const texts = products.map(produktBeschreibung);
  expect(titles.filter((t) => t.length > TITEL_MAX)).toEqual([]);
  expect(texts.filter((t) => t.length > BESCHREIBUNG_MAX)).toEqual([]);
  expect(new Set(titles).size).toBe(titles.length);
  expect(new Set(texts).size).toBe(texts.length);
  // the brand stays in every title
  for (const p of products) expect(produktTitel(p), p.slug).toContain(p.brand);
});

test("Startseite: genau eine H1 und Hauptnavigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Wir planen und bauen");
  await expect(page.getByRole("link", { name: "Zum Seiteninhalt springen" })).toBeAttached();
});

test("Cookie-Banner: Ablehnen ist gleichwertig und Karte bleibt gesperrt", async ({ page }) => {
  await page.goto("/kontakt");
  await expect(page.getByRole("button", { name: "Alle akzeptieren" })).toBeVisible();
  await page.getByRole("button", { name: "Alle ablehnen" }).click();
  await expect(page.getByRole("button", { name: "Alle akzeptieren" })).toBeHidden();
  await expect(page.locator('iframe[src*="google.com/maps"]')).toHaveCount(0);
});

test("Kontaktformular: Pflichtfelder und erfolgreicher Versand", async ({ page }) => {
  await page.goto("/kontakt");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Kontaktformular" });
  await form.getByRole("button", { name: /Senden|Absenden|Nachricht/ }).click();
  await expect(form.getByText(/Bitte geben Sie Ihren Vornamen/)).toBeVisible();
  await form.getByLabel("Vorname").fill("Max");
  await form.getByLabel("Nachname").fill("Muster");
  await form.getByLabel("E-Mail").fill("max@example.org");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: /Senden|Absenden|Nachricht/ }).click();
  await expect(page.getByText("Vielen Dank!")).toBeVisible();
});

test("Bad-Budgetkalkulator zeigt einen Preisrahmen", async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/bad-budgetkalkulator");
  await rejectCookies(page);
  await expect(page.locator("h1")).toHaveText("Was kostet Ihr neues Bad?");
  const result = page.getByRole("heading", { name: "Ihr Preisrahmen zur Orientierung" });
  // Each answer auto-advances to the next question
  for (let i = 0; i < 12 && !(await result.isVisible()); i++) {
    const legend = await page.locator("form legend").first().textContent();
    await page.getByRole("radio").first().click({ force: true }); // auto-advance replaces the input, so check() would race
    await expect(page.locator("form legend").first()).not.toHaveText(legend ?? "", { timeout: 3000 }).catch(() => {});
  }
  await expect(result).toBeVisible();
  await expect(page.getByText(/\d{1,3}(\.\d{3})* €/).first()).toBeVisible();
});

test("Produkte: Filter über die URL", async ({ page }) => {
  await page.goto("/produkte?category=wc");
  await rejectCookies(page);
  await expect(page.getByRole("status").filter({ hasText: /von \d+ Produkten/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /WC/ }).first()).toBeVisible();
});

test("Alte URL leitet weiter, unbekannte URL liefert 404", async ({ page }) => {
  const res = await page.goto("/news/vigourderbyaquawash");
  expect(page.url()).toContain("/news/dusch-wc-nachruesten");
  expect(res?.status()).toBe(200);
  const missing = await page.goto("/diese-seite-gibt-es-nicht");
  expect(missing?.status()).toBe(404);
});

test.describe("Startseite", () => {
  test("alle Links der Startseite führen auf vorhandene Seiten", async ({ page, request }) => {
    test.setTimeout(180_000);
    await page.goto("/");
    const hrefs = await page.locator("main a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0]))]);
    expect(hrefs.length).toBeGreaterThan(20);
    const results = await Promise.all(hrefs.map(async (href) => [href, (await request.get(href)).status()] as const));
    expect(results.filter(([, status]) => status !== 200)).toEqual([]);
  });

  test("Situationswahl, Zeitleiste und Kurzformular funktionieren", async ({ page }) => {
    await page.goto("/");
    await rejectCookies(page); // on small screens the banner covers the form
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("link", { name: /Meine Heizung ist alt oder defekt/ })).toHaveAttribute("href", "/leistungen/planungshilfen/heizungsanfrage-assistent");
    await expect(page.getByRole("link", { name: /Es eilt/ })).toHaveAttribute("href", /^tel:/);

    const form = page.getByRole("form", { name: "Anfrage in zwei Schritten" });
    await form.scrollIntoViewIfNeeded();
    await form.getByRole("button", { name: "Weiter" }).click();
    await expect(form.locator("[aria-invalid='true']").first()).toBeVisible();
    await form.getByText("Heizung", { exact: true }).click();
    await form.getByLabel("Postleitzahl").fill("86825");
    await form.getByRole("button", { name: "Weiter" }).click();
    await form.getByLabel("Name").fill("Test Person");
    await form.getByLabel(/E-Mail oder Telefon/).fill("test@example.com");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Anfrage senden" }).click();
    await expect(page.getByText("Anfrage gesendet")).toBeVisible();
  });
});
