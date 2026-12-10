// Design review helper: viewport screenshots at 390 / 768 / 1440 px (brief: check every template at three widths).
// Usage: node scripts/screenshots.mjs <baseUrl> <outDir> name=/path[@scrollY] … [--widths 390,1440] [--wait 800] [--motion]
import { chromium } from "playwright";

const [base, out, ...rest] = process.argv.slice(2);
if (!base || !out) {
  console.error("Usage: node scripts/screenshots.mjs <baseUrl> <outDir> name=/path[@scrollY] …");
  process.exit(1);
}
const opt = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i === -1 ? fallback : rest[i + 1];
};
const widths = String(opt("widths", "390,768,1440")).split(",").map(Number);
const wait = Number(opt("wait", 500));
const motion = rest.includes("--motion");
const targets = rest.filter((a) => /^[\w-]+=\//.test(a)).map((a) => {
  const [name, spec] = a.split("=");
  const [path, y] = spec.split("@");
  return { name, path, y: Number(y ?? 0) };
});

// Consent answered (necessary only), so the banner does not cover the page.
const consent = encodeURIComponent(
  JSON.stringify({ answered: true, version: 1, timestamp: "2026-01-01T00:00:00Z", categories: { necessary: true, functional: false, analytics: false, marketing: false } }),
);

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: motion ? "no-preference" : "reduce" });
  await ctx.addCookies([{ name: "axtner_consent", value: consent, url: base }]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`[pageerror ${w}]`, e.message.slice(0, 300)));
  for (const t of targets) {
    await page.goto(base + t.path, { waitUntil: "networkidle" }).catch(() => {});
    if (t.y) await page.evaluate((y) => window.scrollTo(0, y), t.y);
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${t.name}-${w}.png` });
  }
  await ctx.close();
}
await browser.close();
console.log(`${targets.length * widths.length} screenshots → ${out}`);
