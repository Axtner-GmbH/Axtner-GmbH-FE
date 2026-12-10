/**
 * Receives Core Web Vitals (only sent after "Statistik" consent, see WebVitals.tsx).
 * Frontend phase: validated and logged. Later forwarded to Frappe (Web Vital Log) server-side.
 */
const NAMES = new Set(["LCP", "CLS", "INP", "FCP", "TTFB"]);

export async function POST(request: Request) {
  let body: { name?: unknown; value?: unknown; rating?: unknown; path?: unknown };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof body.name !== "string" || !NAMES.has(body.name) || typeof body.value !== "number" || !Number.isFinite(body.value)) {
    return new Response(null, { status: 400 });
  }
  if (process.env.NODE_ENV !== "production") {
    console.info(`[vitals] ${body.name}=${body.value.toFixed(body.name === "CLS" ? 3 : 0)} ${String(body.rating ?? "")} ${String(body.path ?? "").slice(0, 200)}`);
  }
  return new Response(null, { status: 204 });
}
