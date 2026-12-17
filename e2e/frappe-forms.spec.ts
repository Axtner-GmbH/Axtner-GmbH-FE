import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Sends every website form once to the REAL Frappe backend, with marked test data.
 * Only runs when E2E_FRAPPE=1 and E2E_RUN=<id> are set, against a server that has FRAPPE_URL (e.g. `next dev -p 3200`):
 *   E2E_FRAPPE=1 E2E_RUN=r1 E2E_PORT=3200 npx playwright test e2e/frappe-forms.spec.ts --project=desktop
 * Every record can then be found in Frappe by its e-mail e2e-<run>-<form>@example.com (delete them afterwards).
 */
const RUN = process.env.E2E_RUN ?? "";
test.skip(process.env.E2E_FRAPPE !== "1" || !RUN, "nur mit E2E_FRAPPE=1 und E2E_RUN");

const mail = (form: string) => `e2e-${RUN}-${form}@example.com`;
/** umlauts and ß, to check the encoding on the way to Frappe */
const NACHNAME = "Müller-Weiß";
const NACHRICHT = (form: string) => `Testanfrage ${RUN}/${form}: Größe, Straße, Öl – bitte löschen.`;

async function rejectCookies(page: Page) {
  const btn = page.getByRole("button", { name: "Alle ablehnen" });
  await btn.waitFor({ state: "visible", timeout: 8000 }).then(() => btn.click(), () => {});
}

async function consent(scope: Locator) {
  await scope.getByRole("checkbox").last().check();
}

test("Kontakt (/kontakt) → Axtner Kontaktanfrage", async ({ page }) => {
  await page.goto("/kontakt");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Kontaktformular" });
  await form.getByLabel("Anrede").selectOption("frau");
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByLabel("Straße").fill("Hauptstraße");
  await form.getByLabel("Hausnummer").fill("12a");
  await form.getByLabel("PLZ").fill("86825");
  await form.getByLabel("Ort").fill("Bad Wörishofen");
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("kontakt"));
  await form.getByLabel("Telefon").fill("+49 8247 12345");
  await form.getByLabel("Betreff").fill("E2E Betreff Kontakt");
  await form.getByLabel("Nachricht").fill(NACHRICHT("kontakt"));
  await consent(form);
  await form.getByRole("button", { name: /Senden|Absenden|Nachricht/ }).click();
  await expect(page.getByText("Vielen Dank!")).toBeVisible({ timeout: 30_000 });
});

test("Kurzanfrage (Startseite) → Axtner Kurzanfrage", async ({ page }) => {
  await page.goto("/?utm_source=e2e&utm_medium=test&utm_campaign=formtest");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Anfrage in zwei Schritten" });
  await form.scrollIntoViewIfNeeded();
  await form.getByText("Heizung", { exact: true }).click();
  await form.getByLabel("Postleitzahl").fill("87719");
  await form.getByRole("button", { name: "Weiter" }).click();
  await form.getByLabel("Name").fill(`Jürgen ${NACHNAME}`);
  await form.getByLabel(/E-Mail oder Telefon/).fill(mail("home"));
  const msg = form.getByRole("textbox", { name: /Nachricht|Worum|Anliegen/ });
  if (await msg.count()) await msg.first().fill(NACHRICHT("home"));
  await consent(form);
  await form.getByRole("button", { name: "Anfrage senden" }).click();
  await expect(page.getByText("Anfrage gesendet")).toBeVisible({ timeout: 30_000 });
});

test("Leistungsanfrage (Wartung und Service) → Axtner Leistungsanfrage", async ({ page }) => {
  await page.goto("/leistungen/heizung/wartung-und-service#anfrage");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: /^Anfrage: / });
  await form.scrollIntoViewIfNeeded();
  // first answer of every page question (they are radios styled as chips)
  for (const fs of await form.locator("fieldset[id^='frage-']").all()) await fs.locator("label").first().click();
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("leistung"));
  await form.getByLabel("Telefon").fill("08247 98765");
  await form.getByLabel("PLZ").fill("86825");
  await form.getByLabel("Ort").fill("Bad Wörishofen");
  await form.getByLabel("Was sollten wir noch wissen?").fill(NACHRICHT("leistung"));
  await form.getByText("Rückruf vormittags", { exact: true }).click();
  await consent(form);
  await form.locator("button[type=submit]").click();
  await expect(form).toBeHidden({ timeout: 30_000 });
});

test("Samsung-Klimaanlage → Axtner Samsung Anfrage", async ({ page }) => {
  await page.goto("/samsung-klimaanlage#angebot");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Angebot für eine Klimaanlage anfordern" });
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("samsung"));
  await form.getByLabel("Telefon").fill("0171 2345678");
  await form.getByLabel("PLZ").fill("87700");
  await consent(form);
  await form.locator("button[type=submit]").click();
  await expect(form).toBeHidden({ timeout: 30_000 });
});

test("Bewerbung (Anlagenmechaniker) → Axtner Job Application", async ({ page }) => {
  await page.goto("/anlagenmechaniker-shk-mwd");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Bewerbung" });
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel("Bewerbung als").fill("Anlagenmechaniker SHK");
  await form.getByLabel("Ich habe eine abgeschlossene Ausbildung als").fill("Anlagenmechaniker für Sanitär-, Heizungs- und Klimatechnik");
  await form.getByRole("button", { name: "Nächster Schritt" }).click();
  await form.getByText("5–10 Jahre", { exact: true }).click();
  await form.getByRole("button", { name: "Nächster Schritt" }).click();
  await form.getByText("in 2 Monaten", { exact: true }).click();
  await form.getByRole("button", { name: "Nächster Schritt" }).click();
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("jobs"));
  await form.getByLabel("Telefon").fill("0151 1112223");
  await form.getByLabel("PLZ").fill("86825");
  await consent(form);
  await form.locator("button[type=submit]").click();
  await expect(page.getByText(/Danke für Ihr Interesse/)).toBeVisible({ timeout: 30_000 });
});

/** answers a wizard step by its option label (auto-advance) */
async function choose(form: Locator, label: string) {
  const legend = await form.locator("legend").first().textContent();
  await form.getByText(label, { exact: true }).click();
  await expect(form.locator("legend").first()).not.toHaveText(legend ?? "", { timeout: 5000 }).catch(() => {});
}

async function wizardContact(form: Locator, key: string) {
  await form.getByLabel("Anrede").selectOption("herr");
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail(key));
  await form.getByLabel("Telefonnummer").fill("+49 8247 55555");
  await form.getByLabel("Straße").fill("Kneippstraße 3");
  await form.getByLabel("PLZ").fill("86825");
  await form.getByLabel("Stadt").fill("Bad Wörishofen");
  await form.locator("textarea").fill(NACHRICHT(key));
  await consent(form);
}

test("Heizungsanfrage-Assistent → Axtner Heizungsanfrage", async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/heizungsanfrage-assistent#assistent");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Heizungsanfrage-Assistent" });
  await form.scrollIntoViewIfNeeded();
  await choose(form, "Eigentümer");
  await choose(form, "Zweifamilienhaus");
  await choose(form, "4–6 Monate");
  await wizardContact(form, "heizung");
  await form.locator("button[type=submit]").click();
  await expect(form).toBeHidden({ timeout: 30_000 });
});

test("Bad-Budgetkalkulator → Axtner Bad Budget Anfrage", async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/bad-budgetkalkulator#rechner");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Bad-Budgetkalkulator" });
  await form.scrollIntoViewIfNeeded();
  await choose(form, "Eigentümer");
  await choose(form, "Sanierung");
  await choose(form, "1 Bad");
  await choose(form, "10.000–20.000 €");
  await choose(form, "8–15 m²");
  await choose(form, "1–3 Monate");
  await expect(form.getByRole("heading", { name: "Ihr Preisrahmen zur Orientierung" })).toBeVisible();
  const range = (await form.getByText(/\d{1,3}(\.\d{3})* €/).first().textContent()) ?? "";
  test.info().annotations.push({ type: "preisrahmen", description: range });
  await form.getByRole("button", { name: "Unverbindlich anfragen" }).click();
  await wizardContact(form, "bad");
  await form.locator("button[type=submit]").click();
  await expect(form).toBeHidden({ timeout: 30_000 });
});

test("Klima-Planer → Axtner Kontaktanfrage (Betreff Klima-Planer)", async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/klima-planer");
  await rejectCookies(page);
  await page.getByRole("button", { name: "Angebot anfragen" }).click();
  const form = page.locator("form").filter({ has: page.locator("input[name=vorname]") }).last();
  await form.locator("input[name=vorname]").fill("Jürgen");
  await form.locator("input[name=nachname]").fill(NACHNAME);
  await form.locator("input[name=email]").fill(mail("klima"));
  await form.locator("input[name=telefon]").fill("08247 4444");
  await form.locator("input[name=plz]").fill("86825");
  await form.locator("input[name=datenschutz]").check();
  await form.getByRole("button", { name: "Anfrage senden" }).click();
  const ok = page.getByText(/Ihre Anfrage ist bei uns eingegangen \(Vorgang ([^)]+)\)/);
  await expect(ok).toBeVisible({ timeout: 30_000 });
  test.info().annotations.push({ type: "vorgang", description: (await ok.textContent()) ?? "" });
});

test("3D-Planer: speichern, laden und anfragen → Axtner Room Plan + Axtner Planer Anfrage", async ({ page }) => {
  await page.goto("/leistungen/planungshilfen/3d-planer");
  await rejectCookies(page);
  await page.getByRole("button", { name: /Familienbad/ }).click();
  await expect(page.getByRole("application", { name: /Grundriss-Editor/ })).toBeVisible();
  // save → code
  await page.getByRole("button", { name: "Speichern" }).click();
  const dialog = page.getByRole("dialog", { name: "Planung gespeichert" });
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  const code = ((await dialog.locator(".font-mono").textContent()) ?? "").trim();
  expect(code).toMatch(/^[A-Z2-9]{6}$/);
  test.info().annotations.push({ type: "plan_code", description: code! });
  await dialog.getByRole("button", { name: "Schließen" }).click();
  // contact step
  await page.getByRole("button", { name: /Anfrage/ }).first().click();
  const accept = page.getByText("Trotzdem senden, offene Punkte klären wir gemeinsam");
  if (await accept.isVisible().catch(() => false)) await accept.click();
  const form = page.getByRole("form", { name: "Planung anfragen" });
  await form.getByLabel("Name").fill(`Jürgen ${NACHNAME}`);
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("planer"));
  await form.getByLabel("Telefon").fill("08247 3333");
  await form.getByLabel("PLZ").fill("86825");
  await form.getByLabel("Nachricht (optional)").fill(NACHRICHT("planer"));
  await consent(form);
  await form.getByRole("button", { name: "Planung senden" }).click();
  await expect(form).toBeHidden({ timeout: 30_000 });
});

test("Außerhalb des Einzugsgebiets (PLZ 10115) → Hinweistext", async ({ page }) => {
  await page.goto("/kontakt");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Kontaktformular" });
  await form.getByLabel("Vorname").fill("Jürgen");
  await form.getByLabel("Nachname").fill(NACHNAME);
  await form.getByLabel("PLZ").fill("10115");
  await form.getByLabel("Ort").fill("Berlin");
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("ausserhalb"));
  await form.getByLabel("Nachricht").fill(NACHRICHT("ausserhalb"));
  await consent(form);
  await form.getByRole("button", { name: /Senden|Absenden|Nachricht/ }).click();
  await expect(page.getByText("Vielen Dank!")).toBeVisible({ timeout: 30_000 });
  test.info().annotations.push({ type: "seite", description: ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ").slice(0, 600) });
});

test("Honeypot ausgefüllt → nichts wird gespeichert", async ({ page }) => {
  await page.goto("/kontakt");
  await rejectCookies(page);
  const form = page.getByRole("form", { name: "Kontaktformular" });
  await form.getByLabel("Vorname").fill("Bot");
  await form.getByLabel("Nachname").fill("Spam");
  await form.getByRole("textbox", { name: "E-Mail" }).fill(mail("honeypot"));
  await form.locator("input[name=fax]").evaluate((el: HTMLInputElement) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(el, "spam");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await consent(form);
  await form.getByRole("button", { name: /Senden|Absenden|Nachricht/ }).click();
  // the browser check may already stop it, the server pretends success: either way no record may appear in Frappe
  await page.waitForTimeout(4000);
});
