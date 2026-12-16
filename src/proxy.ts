import { NextResponse, type NextRequest } from "next/server";
import { isKnownPathLive } from "@/lib/routes";

/**
 * Hard 404 for unknown slugs of dynamic routes (see src/lib/routes.ts). The rewrite target matches no
 * route, so Next.js renders app/not-found.tsx with status 404 before any streaming starts.
 */
export async function proxy(request: NextRequest) {
  if (await isKnownPathLive(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_nicht-gefunden/404", request.url));
}

export const config = {
  matcher: ["/((?!_next/|api/|images/|.*\\.(?:webp|png|jpg|jpeg|svg|ico|txt|xml|js|css|woff2?)$).*)"],
};
