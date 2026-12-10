"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { useTier } from "@/lib/motion/tier";

/**
 * Tile-wipe curtain for internal links that leave the current page: a wall of tiles flips closed,
 * the route changes behind it, the tiles flip open again.
 *
 * Safety rules (navigation is never lost):
 * - Only plain left clicks on same-origin links to another path. Modifier clicks, new-tab and download
 *   links, hash and query changes on the same page, drags and already cancelled clicks are left alone.
 * - Links that hold an image are left alone as well: their image morphs into the next page's hero
 *   (React <ViewTransition name>), which reads better without a curtain. Opt out anywhere with `data-no-curtain`.
 * - The route change is started by a timer (not by an animation event) and falls back to a normal page
 *   load if the router throws. A curtain that stays closed for 3 s opens by itself.
 * - Off with reduced motion and in the low tier ("Reduziert"): links then behave exactly as before.
 * - Purely decorative: `aria-hidden`, no pointer events.
 *
 * View transitions: the curtain carries its own `view-transition-name` (see globals.css), so during the
 * route's view transition it is painted live above the page cross-fade and above morphing images.
 */
const COLS = 8;
const TILES = 40;
const CLOSE_MS = 340; // 11 steps × 12 ms + 200 ms (globals.css)
const OPEN_MS = 600; // 11 steps × 18 ms + 320 ms, plus a little air
const STUCK_MS = 3000;

type Phase = "idle" | "closing" | "opening";

export function PageCurtain() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const tier = useTier();
  const enabled = !reduced && tier !== "low";
  const [phase, setPhase] = useState<Phase>("idle");
  const busy = useRef(false);

  // The new page has arrived: open (state derived during render, no effect needed).
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    if (phase === "closing") setPhase("opening");
  }

  useEffect(() => {
    if (phase === "idle") return;
    const timer = setTimeout(
      () => {
        if (phase === "closing") return setPhase("opening"); // navigation did not arrive: never stay closed
        busy.current = false;
        setPhase("idle");
      },
      phase === "opening" ? OPEN_MS : STUCK_MS,
    );
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!enabled) return;
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e: MouseEvent) => {
      let href = "";
      try {
        if (busy.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        // a drag that ends on a link (galleries) is not a navigation
        if (e.detail > 0 && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
        const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
        if (!(a instanceof HTMLAnchorElement)) return;
        if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[data-no-curtain]")) return;
        if (a.querySelector("img, picture, video, canvas")) return;
        const url = new URL(a.href, window.location.href);
        if (url.origin !== window.location.origin || url.pathname === window.location.pathname || url.pathname.startsWith("/api/")) return;
        href = url.pathname + url.search + url.hash;
      } catch {
        return; // anything unexpected: the click stays untouched
      }
      // From here on the curtain owns the navigation. React handlers on the link still run (menus close),
      // next/link sees `defaultPrevented` and does not navigate a second time.
      e.preventDefault();
      const from = window.location.pathname;
      try {
        busy.current = true;
        setPhase("closing");
        router.prefetch(href);
        window.setTimeout(() => {
          if (window.location.pathname !== from) return; // something else has navigated meanwhile
          try {
            router.push(href);
          } catch {
            window.location.assign(href);
          }
        }, CLOSE_MS);
      } catch {
        window.location.assign(href);
      }
    };
    // window + capture: runs before React's delegated handlers, so next/link can still be stopped
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("click", onClick, true);
    };
  }, [enabled, router]);

  if (phase === "idle") return null;
  return (
    <div aria-hidden data-noprint data-phase={phase} className="page-curtain">
      {Array.from({ length: TILES }, (_, i) => (
        <i key={i} style={{ "--d": (i % COLS) + Math.floor(i / COLS) } as CSSProperties} />
      ))}
    </div>
  );
}
