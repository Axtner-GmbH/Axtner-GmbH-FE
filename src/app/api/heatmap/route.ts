import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { frappeEnabled, frappePostMethod } from "@/lib/frappe";
import { AUSWERTUNG, heatmapPfad, type HeatmapAuswertung } from "@/lib/analytics/heatmap";

/**
 * Data for the visual heatmap view (…/<pfad>?heatmap=<token>&geraet=<g>, the link Frappe's "Seiten-Analyse" opens).
 * The token must equal HEATMAP_TOKEN (= site_config "seo_monitor_heatmap_token" of the Frappe site). The website reads
 * the aggregated counts with its own API key; the browser never talks to Frappe. (POST handlers are never cached.)
 */

const anfrage = z.object({
  token: z.string().min(16).max(200),
  pfad: z.string().max(400),
  geraet: z.enum(["mobil", "tablet", "desktop"]).nullish(),
  tage: z.number().int().min(1).max(430).default(30),
});

function tokenOk(token: string): boolean {
  const soll = process.env.HEATMAP_TOKEN;
  if (!soll) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(soll);
  return a.length === b.length && timingSafeEqual(a, b);
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });

export async function POST(request: Request) {
  const parsed = anfrage.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ fehler: "Ungültige Anfrage." }, 400);
  const { token, geraet, tage } = parsed.data;
  if (!tokenOk(token)) return json({ fehler: "Der Heatmap-Link ist ungültig oder abgelaufen. Bitte öffnen Sie ihn erneut aus Frappe." }, 403);
  const pfad = heatmapPfad(parsed.data.pfad);
  if (!pfad) return json({ fehler: "Diese Seite wird nicht erfasst." }, 400);
  if (!frappeEnabled()) return json({ fehler: "Frappe ist nicht verbunden (FRAPPE_URL fehlt)." }, 503);
  try {
    const daten = await frappePostMethod<HeatmapAuswertung>(AUSWERTUNG, { pfad, geraet: geraet ?? undefined, tage });
    return json(daten);
  } catch (e) {
    console.warn(`[heatmap] Auswertung fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`);
    return json({ fehler: "Die Auswertung konnte nicht geladen werden." }, 502);
  }
}
