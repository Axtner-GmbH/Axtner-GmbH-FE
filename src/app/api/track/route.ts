import { after } from "next/server";
import { frappeEnabled, frappePostMethod } from "@/lib/frappe";
import { ERFASSEN, heatmapSchema, type Geraet, type HeatmapErfassung } from "@/lib/analytics/heatmap";

/**
 * Receives one heatmap payload per page view from the browser (only sent after "Statistik" consent,
 * see components/analytics/HeatmapTracker). Validates it, adds the device class from the User-Agent
 * (neither User-Agent nor IP address is passed on) and forwards it after the response to the Frappe app
 * oekovolt_heatmap, which only adds it to counters. Without FRAPPE_URL it is only printed in development.
 * The body comes as text/plain (sendBeacon) or application/json (fetch keepalive); both are parsed as JSON.
 */
const MAX_BYTES = 64 * 1024;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|bingpreview|python|curl|wget/i;

function geraet(ua: string): Geraet {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "mobil";
  return "desktop";
}

async function forward(daten: HeatmapErfassung, g: Geraet) {
  if (!frappeEnabled()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[heatmap] ${g} ${daten.pfad}${daten.folge ? " (Folge)" : ""}: ${daten.klicks.length} Klicks, Scroll ${daten.scroll} %, ${daten.dauer ?? 0} s, Kanal ${daten.kanal ?? "-"}${daten.formular?.length ? `, Formular ${JSON.stringify(daten.formular)}` : ""}${daten.ausstieg ? `, Ausstieg ${daten.ausstieg.art}` : ""}`);
    }
    return;
  }
  try {
    await frappePostMethod(ERFASSEN, { ...daten, geraet: g });
  } catch (e) {
    console.warn(`[heatmap] not saved in Frappe: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BYTES) return new Response(null, { status: 413 });
    raw = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = heatmapSchema.safeParse(raw);
  if (!parsed.success) return new Response(null, { status: 400 });

  after(() => forward(parsed.data, geraet(ua)));
  return new Response(null, { status: 204 });
}
