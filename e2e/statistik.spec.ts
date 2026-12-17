import { expect, test, type Page } from "@playwright/test";

/**
 * Heatmap (components/analytics/HeatmapTracker.tsx → /api/track → Frappe app oekovolt_heatmap).
 * The test captures what the browser sends; /api/track is answered by the test (no Frappe needed).
 * Requests sent while a document unloads cannot be intercepted by Playwright, so the flow uses client-side
 * navigation (fetch keepalive); the beacon on hiding the tab is checked with a wrapper around sendBeacon.
 */
type Payload = {
  pfad: string;
  klicks: { sel: string; rx: number; ry: number; name?: string; art?: string; ziel?: string }[];
  scroll: number;
  folge?: boolean;
  kanal?: string;
  dauer?: number;
  hoehe?: number;
  abschnitte?: { id: string; von: number; bis: number; sek?: number }[];
  formular?: { formular: string; feld?: string; ereignis: string }[];
  ausstieg?: { art: string; abschnitt?: string };
};

async function capture(page: Page) {
  const payloads: Payload[] = [];
  await page.context().route("**/api/track", async (route) => {
    payloads.push(JSON.parse(route.request().postData() ?? "{}"));
    await route.fulfill({ status: 204 });
  });
  return payloads;
}

test("Ohne Zustimmung „Statistik“ wird nichts gesendet", async ({ page }) => {
  const payloads = await capture(page);
  await page.goto("/kontakt");
  await page.getByRole("button", { name: "Alle ablehnen" }).click();
  await page.locator("input[name=vorname]").first().focus();
  await page.mouse.wheel(0, 4000);
  await page.locator('a[href="/impressum"]').first().click();
  await page.waitForURL("**/impressum");
  await page.waitForTimeout(3000);
  expect(payloads).toHaveLength(0);
});

test("Mit Zustimmung: Klicks, Lesetiefe, Abschnitte, Formular und Ausstieg werden je Seitenaufruf gesendet", async ({ page }) => {
  test.setTimeout(120_000);
  const payloads = await capture(page);
  await page.goto("/kontakt?utm_medium=newsletter");
  await page.getByRole("button", { name: "Alle akzeptieren" }).click();

  // a form started but left: abandoned at the last field, never with its value
  await page.locator("input[name=vorname]").first().fill("Erika");
  await page.locator("input[name=email]").first().fill("erika@example.org");
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(2500);

  await page.locator('a[href="/impressum"]').first().click();
  await page.waitForURL("**/impressum");
  await expect.poll(() => payloads.length, { timeout: 10_000 }).toBeGreaterThan(0);

  const p = payloads[0];
  expect(p.pfad).toBe("/kontakt");
  expect(p.kanal).toBe("E-Mail");
  expect(p.scroll).toBeGreaterThanOrEqual(90);
  expect(p.dauer).toBeGreaterThan(0);
  expect(p.hoehe).toBeGreaterThan(0);
  expect(p.ausstieg?.art).toBe("intern");
  const link = p.klicks.find((k) => k.ziel === "/impressum");
  expect(link?.art).toBe("link");
  expect(link?.sel.length).toBeGreaterThan(0);
  const ereignisse = (p.formular ?? []).map((f) => f.ereignis);
  expect(ereignisse).toContain("start");
  expect(ereignisse).toContain("fokus");
  expect(ereignisse).toContain("abbruch");
  expect(JSON.stringify(p)).not.toContain("Erika");
  expect(JSON.stringify(p)).not.toContain("example.org");
  // the selector of the click finds an element again on the page it was made on
  await page.goBack();
  await page.waitForURL("**/kontakt**");
  await expect(page.locator(link!.sel)).toHaveCount(1);
});

test("Beim Verbergen des Tabs geht der Seitenaufruf als Beacon (text/plain) an /api/track", async ({ page }) => {
  await page.addInitScript(() => {
    const orig = navigator.sendBeacon.bind(navigator);
    (window as unknown as { __beacons: Promise<unknown>[] }).__beacons = [];
    navigator.sendBeacon = (url, data) => {
      const w = window as unknown as { __beacons: Promise<unknown>[] };
      if (String(url).includes("/api/track") && data instanceof Blob) {
        w.__beacons.push(
          data.text().then((t) => fetch(String(url), { method: "POST", body: t, headers: { "content-type": data.type } }).then((r) => ({ status: r.status, type: data.type, body: JSON.parse(t) }))),
        );
        return true;
      }
      return orig(url, data);
    };
  });
  await page.goto("/ueber-uns");
  await page.getByRole("button", { name: "Alle akzeptieren" }).click();
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const res = await page.evaluate(() => Promise.all((window as unknown as { __beacons: Promise<{ status: number; type: string; body: Payload }>[] }).__beacons));
  expect(res).toHaveLength(1);
  expect(res[0].status).toBe(204);
  expect(res[0].type).toContain("text/plain");
  expect(res[0].body.pfad).toBe("/ueber-uns");
  expect(res[0].body.ausstieg?.art).toBe("schliessen");
});

test("Website-Signale: Suche ohne Treffer, Rechner-Schritte, 404 und JavaScript-Fehler", async ({ page }) => {
  test.setTimeout(120_000);
  const payloads = await capture(page);
  await page.goto("/rechner/fliesenbedarf");
  await page.getByRole("button", { name: "Alle akzeptieren" }).click();

  // calculator: the first changed value counts as "start"
  const feld = page.locator("[data-werkzeug] input").first();
  await feld.fill("7");
  await feld.blur();

  // a JavaScript error on the page
  await page.evaluate(() => setTimeout(() => { throw new Error("Testfehler 123456 im Rechner"); }));

  // site search with no hits (reported 1.5 s after typing stops)
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Suche" });
  await dialog.locator("input").fill("xqzwv");
  await expect(dialog.getByText(/gibt es keine Seite/)).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(2000);
  await dialog.getByRole("button", { name: "Esc" }).click();

  // in-site navigation sends the page view; then a 404 page
  await page.locator('a[href="/impressum"]').first().click();
  await page.waitForURL("**/impressum");
  await expect.poll(() => payloads.length, { timeout: 10_000 }).toBeGreaterThan(0);
  const p = payloads[0] as Payload & { suche?: { begriff: string; treffer: number }[]; werkzeug?: { id: string; schritt: string }[]; jsfehler?: { meldung: string }[] };
  expect(p.pfad).toBe("/rechner/fliesenbedarf");
  expect(p.suche).toContainEqual({ begriff: "xqzwv", treffer: 0 });
  expect(p.werkzeug).toContainEqual({ id: "rechner-fliesenbedarf", schritt: "start" });
  expect(p.jsfehler?.[0].meldung).toContain("Testfehler # im Rechner");

  // 404 page: links from it reload the whole page (beacon on unload, not interceptable), so hide the tab instead
  // and let the beacon go through fetch, where the route above sees it
  await page.goto("/diese-seite-gibt-es-nicht");
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    navigator.sendBeacon = (url, data) => {
      void fetch(String(url), { method: "POST", body: data as Blob, keepalive: true });
      return true;
    };
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => payloads.find((x) => x.pfad === "/404"), { timeout: 10_000 }).toBeTruthy();
  expect((payloads.find((x) => x.pfad === "/404") as Payload & { nicht_gefunden?: string }).nicht_gefunden).toBe("/diese-seite-gibt-es-nicht");
});
