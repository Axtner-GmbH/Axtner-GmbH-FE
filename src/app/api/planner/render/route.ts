import { z } from "zod";

/**
 * POST /api/planner/render – turns the planner's 3D snapshot into a photorealistic image (Gemini image model).
 * Server side only: the key lives in GEMINI_API_KEY and never reaches the browser.
 * The prompt is built here from fixed text plus validated material names: the client cannot send free prompt text.
 * Without a key the route answers 503 "not-configured" and the planner shows a calm notice.
 *
 * API shape: Gemini Interactions API as documented on 2026-12-08
 * (POST /v1beta/interactions, header x-goog-api-key, input parts {type:"text"|"image"}).
 * [PRÜFEN: mit echtem Schlüssel testen – ohne Schlüssel konnte der Aufruf nicht ausgeführt werden]
 */
const bodySchema = z.object({
  image: z.string().regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).max(4_500_000),
  floors: z.array(z.string().max(160).regex(/^[\p{L}\p{N} .,&()×\-/]+$/u)).max(8),
  walls: z.array(z.string().max(160).regex(/^[\p{L}\p{N} .,&()×\-/]+$/u)).max(8),
  lighting: z.enum(["tag", "abend"]),
  room: z.enum(["bad", "wohnung"]),
});

/* Simple per-instance limit for the frontend phase (replace with the Frappe/edge limiter later). */
const WINDOW = 60 * 60 * 1000;
const LIMIT = 6;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= LIMIT) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

/** Finds the first image block in the response, whatever the exact nesting (steps → content → {type:"image", data}). */
function findImage(node: unknown, depth = 0): { data: string; mime: string } | null {
  if (!node || typeof node !== "object" || depth > 8) return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const hit = findImage(n, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  const o = node as Record<string, unknown>;
  const inline = (o.inlineData ?? o.inline_data) as Record<string, unknown> | undefined;
  if (inline && typeof inline.data === "string") return { data: inline.data, mime: String(inline.mimeType ?? inline.mime_type ?? "image/png") };
  if (typeof o.data === "string" && o.data.length > 1000 && (o.type === "image" || typeof o.mime_type === "string")) return { data: o.data, mime: String(o.mime_type ?? "image/png") };
  for (const v of Object.values(o)) {
    const hit = findImage(v, depth + 1);
    if (hit) return hit;
  }
  return null;
}

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ code: "not-configured", message: "Die Bilderzeugung ist noch nicht eingerichtet." }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ code: "rate-limit", message: "Sie haben gerade viele Bilder erzeugt. Bitte versuchen Sie es in einer Stunde wieder." }, { status: 429 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ code: "invalid", message: "Das Bild konnte nicht gelesen werden." }, { status: 400 });
  const { image, floors, walls, lighting, room } = parsed.data;

  const prompt = [
    `Turn this 3D planning render of a ${room === "bad" ? "bathroom" : "home interior"} into a photorealistic editorial interior photograph.`,
    "Keep the exact room layout, camera angle and perspective, the position of walls, doors and windows, and the position, size and type of every fixture and piece of furniture. Do not add or remove objects.",
    floors.length ? `Floor finishes: ${floors.join(", ")}.` : "",
    walls.length ? `Wall finishes: ${walls.join(", ")}.` : "",
    lighting === "abend" ? "Warm evening light, about 2700 K, soft shadows." : "Soft natural daylight, gentle shadows.",
    "Realistic materials, reflections and contact shadows; premium, calm, lived-in German home. Generic unbranded products. No people, no text, no logos, no watermarks.",
  ]
    .filter(Boolean)
    .join(" ");

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      model: process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-2.1",
      input: [
        { type: "text", text: prompt },
        { type: "image", mime_type: "image/jpeg", data: image.slice(image.indexOf(",") + 1) },
      ],
      response_format: { type: "image", aspect_ratio: "16:9" },
    }),
    signal: AbortSignal.timeout(90_000),
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) {
    if (process.env.NODE_ENV !== "production") console.warn("[planner/render]", res?.status, await res?.text().catch(() => ""));
    return Response.json({ code: "upstream", message: "Das Bild konnte gerade nicht erzeugt werden. Bitte versuchen Sie es später erneut." }, { status: 502 });
  }
  const out = findImage(await res.json().catch(() => null));
  if (!out) return Response.json({ code: "empty", message: "Es wurde kein Bild zurückgegeben. Bitte versuchen Sie es erneut." }, { status: 502 });
  return Response.json({ image: `data:${out.mime};base64,${out.data}` });
}
