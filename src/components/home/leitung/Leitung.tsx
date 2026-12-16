"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** A point the line leads to: a CSS selector inside the wrapper, and the side the line approaches from. */
export type Ziel = { sel: string; seite: "l" | "r" };

type Punkt = { x: number; y: number };
type Marke = { x: number; y: number; stub: number; len: number };
type Layout = { w: number; h: number; d: string; marken: Marke[]; samples: { len: number; y: number; x: number }[]; total: number };

const RADIUS = 28;
/** where on the screen the head of the line sits while scrolling (share of the viewport height) */
const KOPF = 0.85;

/** Orthogonal polyline → SVG path with rounded corners. */
function rund(pts: Punkt[], r: number) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y);
    const l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const k = Math.min(r, l1 / 2, l2 / 2);
    if (k < 1) {
      d += ` L${b.x},${b.y}`;
      continue;
    }
    const p1 = { x: b.x - ((b.x - a.x) / l1) * k, y: b.y - ((b.y - a.y) / l1) * k };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * k, y: b.y + ((c.y - b.y) / l2) * k };
    d += ` L${p1.x},${p1.y} Q${b.x},${b.y} ${p2.x},${p2.y}`;
  }
  const z = pts[pts.length - 1];
  return `${d} L${z.x},${z.y}`;
}

/** removes repeated points and points on a straight run, so every corner is a real turn */
function sauber(pts: Punkt[]) {
  const out: Punkt[] = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (l && Math.abs(l.x - p.x) < 0.5 && Math.abs(l.y - p.y) < 0.5) continue;
    out.push(p);
  }
  return out.filter((p, i) => {
    const a = out[i - 1];
    const c = out[i + 1];
    if (!a || !c) return true;
    return !((Math.abs(a.x - p.x) < 0.5 && Math.abs(c.x - p.x) < 0.5) || (Math.abs(a.y - p.y) < 0.5 && Math.abs(c.y - p.y) < 0.5));
  });
}

/**
 * "Die Leitung": one red (heat) and one blue (water) line that snake down the page from one point of interest to the
 * next (headings, the price range, the buttons). It draws itself as the visitor scrolls, a little ahead of the reading
 * position, and each point it reaches lights up with a joint and a short branch into the element: so the eye is led
 * through the page in the order we want it read. Decoration only (aria-hidden, no pointer events); with reduced motion
 * or "Reduziert" the line is drawn in full and nothing moves. Only stroke-dashoffset and transforms change.
 */
/** Automatic targets: the section headings and the red primary buttons. Elements inside [data-leitung-aus]
 *  (banners, navigation, sticky boxes) are skipped; data-leitung="r" on an element lets the line come from the right. */
const AUTO = "h2, a.btn-squash, [data-leitung]";
const AUS = "[data-leitung-aus], nav, aside, header, dialog, [role=dialog], .sr-only, [aria-hidden=true]";

function sammeln(el: HTMLElement, ziele?: Ziel[]) {
  if (ziele) return ziele.flatMap((z) => {
    const t = el.querySelector(z.sel);
    return t ? [{ t, seite: z.seite }] : [];
  });
  // the page banner (the section holding the h1) stays free of the line
  const h1 = el.querySelector("h1");
  const banner = h1?.closest("section") ?? h1?.parentElement ?? null;
  const unter = banner ? banner.getBoundingClientRect().bottom : -Infinity;
  return Array.from(el.querySelectorAll(AUTO))
    .filter((t) => !t.closest(AUS) && t.getBoundingClientRect().top >= unter)
    .map((t) => ({ t, seite: (t.getAttribute("data-leitung") === "r" ? "r" : "l") as Ziel["seite"] }))
    .sort((a, b) => a.t.getBoundingClientRect().top - b.t.getBoundingClientRect().top);
}

/**
 * Without `ziele` the line finds its targets itself (all pages, mounted in SiteShell); a page with its own path (the
 * homepage) marks its wrapper with data-leitung-eigen, and the automatic line on the outside then stays off.
 */
export function Leitung({ ziele, children }: { ziele?: Ziel[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const rot = useRef<SVGPathElement>(null);
  const blau = useRef<SVGPathElement>(null);
  const kopf = useRef<SVGGElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [an, setAn] = useState(0);
  // the automatic line lives in the site layout: measure again on every page change
  const pfad = usePathname();
  // drawn length, kept across re-measures (fonts, images) so the line does not start over; reset on a new page
  const gezeigt = useRef<number | null>(null);
  useEffect(() => {
    gezeigt.current = null;
  }, [pfad]);

  // measure the targets and build the path
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const messen = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const b = el.getBoundingClientRect();
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const punkte: { x: number; y: number; top: number; kante: number }[] = [];
        // on narrow screens the content is full width: the line stays in the left margin and only branches in
        const schmal = window.innerWidth < 1024;
        if (!ziele && el.querySelector("[data-leitung-eigen]")) return setLayout(null);
        // measure where the targets end up: entrances (Entrances.tsx) may still hold them shifted or scaled
        const root = document.documentElement;
        root.classList.add("ax-measure");
        for (const z of sammeln(el, ziele)) {
          const seite = schmal ? "l" : z.seite;
          const t = z.t;
          const r = t.getBoundingClientRect();
          if (r.width < 24 || r.height < 10) continue;
          // two targets close together in the same column read as one
          const last = punkte[punkte.length - 1];
          if (last && r.top - b.top - last.top < 48 && Math.abs((seite === "l" ? r.left - b.left : r.right - b.left) - last.kante) < 4) continue;
          const left = r.left - b.left;
          const right = r.right - b.left;
          const gap = (space: number) => Math.max(6, Math.min(26, space / 2));
          const x = seite === "l" ? left - gap(left) : right + gap(w - right);
          punkte.push({ x, y: r.top - b.top + Math.min(r.height / 2, 40), top: r.top - b.top, kante: seite === "l" ? left : right });
        }
        root.classList.remove("ax-measure");
        if (!punkte.length) return setLayout(null);

        // the line comes in a little above the first target (never through the page banner)
        const pts: Punkt[] = [{ x: punkte[0].x, y: Math.max(0, punkte[0].top - 120) }];
        for (const p of punkte) {
          const prev = pts[pts.length - 1];
          if (Math.abs(prev.x - p.x) > 1) {
            // cross over in the gap just above the next target, never upwards
            const yc = Math.max(prev.y + RADIUS * 2, p.top - 14);
            pts.push({ x: prev.x, y: yc }, { x: p.x, y: Math.min(yc, p.y) });
          }
          pts.push({ x: p.x, y: Math.max(p.y, pts[pts.length - 1].y) });
        }
        const letzte = punkte[punkte.length - 1];
        pts.push({ x: letzte.kante - Math.sign(letzte.kante - letzte.x) * 4, y: pts[pts.length - 1].y });

        const d = rund(sauber(pts), RADIUS);
        // sample the real path for the scroll lookup and the length at every target
        const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
        probe.setAttribute("d", d);
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
        svg.appendChild(probe);
        document.body.appendChild(svg);
        const total = probe.getTotalLength();
        const samples: Layout["samples"] = [];
        for (let len = 0; len <= total; len += 6) {
          const q = probe.getPointAtLength(len);
          samples.push({ len, x: q.x, y: q.y });
        }
        svg.remove();

        const marken = punkte.map((p) => {
          let best = samples[0];
          for (const s of samples) if (Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y)) best = s;
          return { x: p.x, y: best.y, stub: p.kante - p.x, len: best.len };
        });
        setLayout({ w, h, d, marken, samples, total });
      });
    };
    messen();
    const ro = new ResizeObserver(messen);
    ro.observe(el);
    window.addEventListener("load", messen);
    document.fonts?.ready.then(messen);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("load", messen);
    };
  }, [ziele, pfad]);

  // draw with the scroll position
  useEffect(() => {
    if (!layout || !box.current) return;
    const { samples, total, marken } = layout;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.quality === "reduziert";
    let shown = still ? total : Math.min(gezeigt.current ?? 0, total);
    let goal = shown;
    let raf = 0;

    const zeichnen = (len: number) => {
      gezeigt.current = len;
      const off = String(total - len);
      rot.current?.style.setProperty("stroke-dashoffset", off);
      blau.current?.style.setProperty("stroke-dashoffset", off);
      const i = Math.min(samples.length - 1, Math.max(0, Math.round(len / 6)));
      const s = samples[i];
      if (kopf.current) {
        kopf.current.style.transform = `translate(${s.x}px, ${s.y}px)`;
        kopf.current.style.opacity = len > 2 && len < total - 2 ? "1" : "0";
      }
      let n = 0;
      for (const m of marken) if (len >= m.len - 1) n++;
      setAn((v) => (v === n ? v : n));
    };

    const ziel = () => {
      const top = box.current!.getBoundingClientRect().top;
      const tipY = window.innerHeight * KOPF - top;
      // last sample at or above the reading position (the path only runs down or sideways)
      let lo = 0;
      let hi = samples.length - 1;
      if (tipY < samples[0].y) return 0;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (samples[mid].y <= tipY) lo = mid;
        else hi = mid - 1;
      }
      return samples[lo].len;
    };

    const tick = () => {
      // the head eases towards the scroll position, so crossings sweep across instead of jumping
      const diff = goal - shown;
      shown = Math.abs(diff) < 0.5 ? goal : shown + diff * 0.14;
      zeichnen(shown);
      raf = shown === goal ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      goal = ziel();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    if (still) {
      zeichnen(total);
      return;
    }
    // on load the line draws in once up to the reading position, then follows the scroll
    goal = ziel();
    zeichnen(shown);
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [layout]);

  return (
    <div ref={box} className="relative" data-leitung-eigen={ziele ? "" : undefined}>
      {children}
      {layout && (
        <svg
          aria-hidden
          className="leitung pointer-events-none absolute inset-0 z-30 overflow-visible print:hidden"
          width={layout.w}
          height={layout.h}
          viewBox={`0 0 ${layout.w} ${layout.h}`}
          fill="none"
        >
          {/* blue runs beside the red one, offset down-left, so both read as a pair of pipes */}
          <path
            ref={blau}
            d={layout.d}
            transform="translate(-6 6)"
            stroke="var(--color-wasser)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={layout.total}
            strokeDashoffset={layout.total}
          />
          <path
            ref={rot}
            d={layout.d}
            stroke="var(--color-signal)"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={layout.total}
            strokeDashoffset={layout.total}
          />
          {layout.marken.map((m, i) => (
            <g key={i} className="leitung-marke" data-an={i < an ? "" : undefined} transform={`translate(${m.x} ${m.y})`}>
              {/* the branch into the element */}
              <line className="leitung-stub" x1={0} y1={0} x2={m.stub - Math.sign(m.stub) * 4} y2={0} stroke="var(--color-signal)" strokeWidth={2.5} strokeLinecap="round" />
              <circle className="leitung-punkt" r={5.5} stroke="var(--color-signal)" strokeWidth={2.5} />
            </g>
          ))}
          <g ref={kopf} style={{ opacity: 0 }}>
            <circle className="leitung-puls" r={11} fill="var(--color-signal)" />
            <circle r={5} fill="var(--color-signal)" />
          </g>
        </svg>
      )}
    </div>
  );
}
