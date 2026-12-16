/**
 * Public files uploaded in Frappe (news covers, Ratgeber and product images, product 3D models as .glb), served from the website's own origin:
 * the Frappe server stays internal, and next/image can optimise them like local images.
 *   /frappe-files/titelbild.jpg  →  ${FRAPPE_URL}/files/titelbild.jpg
 * Only /files (public); /private/files are never proxied.
 */
const SAFE = /^[\w\-. ()%äöüÄÖÜß]+$/;
const TYPES = /^image\/(jpeg|png|webp|avif|gif|svg\+xml)$/;

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const base = process.env.FRAPPE_URL;
  if (!base || !path.length || path.some((p) => !SAFE.test(decodeURIComponent(p)) || p === ".." || p === ".")) {
    return new Response("Nicht gefunden", { status: 404 });
  }
  const headers: Record<string, string> = {};
  if (process.env.FRAPPE_HOST) headers.Host = process.env.FRAPPE_HOST;
  let res: Response;
  try {
    res = await fetch(`${base}/files/${path.join("/")}`, { headers, signal: AbortSignal.timeout(8000) });
  } catch {
    return new Response("Bild nicht erreichbar", { status: 502 });
  }
  // nginx often sends .glb as application/octet-stream: accept it only for the .glb extension and fix the type
  const isGlb = /\.glb$/i.test(path[path.length - 1]);
  const sent = res.headers.get("content-type")?.split(";")[0] ?? "";
  const type = isGlb && /^(model\/gltf-binary|application\/octet-stream)$/.test(sent) ? "model/gltf-binary" : sent;
  if (!res.ok || !(TYPES.test(type) || type === "model/gltf-binary")) return new Response("Nicht gefunden", { status: 404 });
  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
      ...(type === "image/svg+xml" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } : {}),
    },
  });
}
