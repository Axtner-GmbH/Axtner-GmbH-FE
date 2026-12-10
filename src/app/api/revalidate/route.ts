import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/**
 * Called by Frappe (doc_events hook) after content changes:
 * POST /api/revalidate  header "x-revalidate-secret: <REVALIDATE_SECRET>"  body {"tags":["news","news:slug"]}
 */
const ALLOWED = /^(settings|pages|news|jobs|products|planner|budget|articles|funding|facts|(page|news|job|product|article):[a-z0-9/_-]{1,200})$/;

function validSecret(given: string | null) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!validSecret(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ ok: false }, { status: 401 });
  }
  let tags: unknown;
  try {
    ({ tags } = await request.json());
  } catch {
    return Response.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > 50 || !tags.every((t) => typeof t === "string" && ALLOWED.test(t))) {
    return Response.json({ ok: false, error: "invalid tags" }, { status: 400 });
  }
  for (const tag of tags as string[]) revalidateTag(tag, "max");
  return Response.json({ ok: true, revalidated: tags });
}
