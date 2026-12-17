"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { route, type Ankunft, type Box, type Marke, type Punkt, type Seite } from "./route";

/** A point the line leads to: a CSS selector inside the wrapper, and the side the line approaches from. */
export type Ziel = { sel: string; seite: Seite };

type Strecke = { d: string; start: number; len: number };
type Layout = { w: number; h: number; schmal: boolean; strecken: Strecke[]; marken: (Marke & { len: number })[]; samples: { len: number; y: number; x: number }[]; total: number };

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

/** Automatic targets: the section headings and the red primary buttons. Elements inside [data-leitung-aus]
 *  (banners, navigation, sticky boxes) are skipped; data-leitung="r" on an element lets the line come from the right. */
const AUTO = "h2, a.btn-squash, [data-leitung]";
const AUS = "[data-leitung-aus], nav, aside, header, dialog, [role=dialog], .sr-only, [aria-hidden=true]";
/** What the line keeps clear of besides text. [data-leitung-sperre] marks a whole block (e.g. a moving band). */
const HINDERNIS = "img, svg, canvas, video, iframe, button, input, select, textarea, table, [class*='rounded-card'], [class*='rounded-float'], .wisch, [data-leitung-sperre]";

type Fund = { t: Element; seite: Seite };

function sammeln(el: HTMLElement, rechts: number, ziele?: Ziel[]): Fund[] {
  if (ziele)
    return ziele.flatMap((z) => {
      const t = el.querySelector(z.sel);
      return t ? [{ t, seite: z.seite }] : [];
    });
  // the page banner (the section holding the h1) stays free of the line
  const h1 = el.querySelector("h1");
  const banner = h1?.closest("section") ?? h1?.parentElement ?? null;
  const unter = banner ? banner.getBoundingClientRect().bottom : -Infinity;
  const oben = (t: Element) => t.getBoundingClientRect().top;
  const out: Fund[] = Array.from(el.querySelectorAll(AUTO))
    .filter((t) => !t.closest(AUS) && oben(t) >= unter)
    .map((t) => ({ t, seite: t.getAttribute("data-leitung") === "r" ? "r" : "l" }));
  // every second section sends the line over to the right edge of its cards, so it still snakes down the page
  Array.from(el.querySelectorAll("section"))
    .filter((s) => !s.closest(AUS) && oben(s) >= unter && !s.querySelector("section"))
    .forEach((s, i) => {
      if (i % 2) return;
      const reihe = Array.from(s.querySelectorAll("ul, ol, .grid, figure")).find((g) => !g.closest(AUS) && Math.abs(g.getBoundingClientRect().right - rechts) < 2);
      if (reihe) out.push({ t: reihe, seite: "r" });
    });
  return out.sort((a, b) => oben(a.t) - oben(b.t));
}

/** Everything on the page the line must not touch, relative to the wrapper. */
function hindernisse(el: HTMLElement, b: DOMRect): Box[] {
  const out: Box[] = [];
  // what an ancestor cuts off (rolling digits, swipe rows, closed panels) is not there for the line either
  const schnitte = new Map<Element, Box | null>();
  const schnitt = (e: Element | null): Box | null => {
    if (!e || e === el) return null;
    const schon = schnitte.get(e);
    if (schon !== undefined) return schon;
    let c = schnitt(e.parentElement);
    if (getComputedStyle(e).overflowY !== "visible") {
      const r = e.getBoundingClientRect();
      c = c ? { l: Math.max(c.l, r.left), r: Math.min(c.r, r.right), t: Math.max(c.t, r.top), b: Math.min(c.b, r.bottom) } : { l: r.left, r: r.right, t: r.top, b: r.bottom };
    }
    schnitte.set(e, c);
    return c;
  };
  const add = (q: DOMRect, eltern: Element | null) => {
    const c = schnitt(eltern);
    const r = c ? { l: Math.max(q.left, c.l), r: Math.min(q.right, c.r), t: Math.max(q.top, c.t), b: Math.min(q.bottom, c.b) } : { l: q.left, r: q.right, t: q.top, b: q.bottom };
    if (r.r - r.l > 2 && r.b - r.t > 2) out.push({ l: r.l - b.left, r: r.r - b.left, t: r.t - b.top, b: r.b - b.top });
  };
  const sichtbar = (e: Element) => e.checkVisibility?.({ visibilityProperty: true }) ?? true;
  const texte = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (n) => (n.nodeValue?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT));
  const range = document.createRange();
  while (texte.nextNode()) {
    const eltern = texte.currentNode.parentElement;
    if (!eltern || /^(SCRIPT|STYLE)$/.test(eltern.tagName) || eltern.closest("svg.leitung") || !sichtbar(eltern)) continue;
    range.selectNodeContents(texte.currentNode);
    for (const r of range.getClientRects()) add(r, eltern);
  }
  el.querySelectorAll(HINDERNIS).forEach((e) => {
    if (!e.closest("svg.leitung") && sichtbar(e)) add(e.getBoundingClientRect(), e.parentElement);
  });
  return out;
}

/**
 * "Die Leitung": one red (heat) and one blue (water) line that snake down the page from one point of interest to the
 * next (headings, the price range, the buttons). It draws itself as the visitor scrolls, a little ahead of the reading
 * position, and each point it reaches lights up with a joint and a short branch into the element: so the eye is led
 * through the page in the order we want it read. It runs only in the empty margins and crosses only through empty bands
 * (route.ts), never over text or pictures; on phones it stays in the left margin as a plain line. Decoration only
 * (aria-hidden, no pointer events); with reduced motion or "Reduziert" the line is drawn in full and nothing moves.
 * Only stroke-dashoffset and transforms change.
 *
 * Without `ziele` the line finds its targets itself (all pages, mounted in SiteShell); a page with its own path (the
 * homepage) marks its wrapper with data-leitung-eigen, and the automatic line on the outside then stays off.
 */
export function Leitung({ ziele, children }: { ziele?: Ziel[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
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

  // measure the page and build the path
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let timer = 0;
    const messen = () => {
      if (!ziele && el.querySelector("[data-leitung-eigen]")) return setLayout(null);
      const b = el.getBoundingClientRect();
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      // the lanes: in the middle of the page margin (--pad-x and the 90rem width of container-x), at most 26 px away from the content
      const pad = Math.min(64, Math.max(20, w * 0.04));
      const rand = Math.max(0, (w - 1440) / 2) + pad;
      const ab = Math.min(26, pad / 2);
      const spur = { l: rand - ab, r: w - rand + ab };
      const schmal = window.innerWidth < 1024;

      // measure where things end up: entrances (Entrances.tsx) may still hold them shifted or scaled
      const root = document.documentElement;
      root.classList.add("ax-measure");
      const punkte: Ankunft[] = [];
      for (const { t, seite } of sammeln(el, b.left + w - rand, ziele)) {
        const r = t.getBoundingClientRect();
        if (r.width < 24 || r.height < 10) continue;
        const q = { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top };
        // two targets close together in the same column read as one
        const last = punkte[punkte.length - 1];
        if (last && last.seite === seite && q.t - last.box.t < 48) continue;
        punkte.push({ box: q, seite });
      }
      const boxes = hindernisse(el, b);
      const grenzen = Array.from(el.querySelectorAll("section")).flatMap((s) => {
        const r = s.getBoundingClientRect();
        return [r.top - b.top, r.bottom - b.top];
      });
      root.classList.remove("ax-measure");

      const weg = route(punkte, boxes, spur, !schmal, grenzen);
      if (!weg.strecken.length) return setLayout(null);

      // sample the real paths for the scroll lookup and the length at every target
      const probeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      probeSvg.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
      document.body.appendChild(probeSvg);
      const samples: Layout["samples"] = [];
      const strecken: Strecke[] = [];
      let total = 0;
      for (const pts of weg.strecken) {
        const d = rund(sauber(pts), RADIUS);
        const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
        probe.setAttribute("d", d);
        probeSvg.appendChild(probe);
        const len = probe.getTotalLength();
        for (let i = 0; i <= len; i += 6) {
          const q = probe.getPointAtLength(i);
          samples.push({ len: total + i, x: q.x, y: q.y });
        }
        strecken.push({ d, start: total, len });
        total += len;
      }
      probeSvg.remove();

      const marken = weg.marken.map((m) => {
        let best = samples[0];
        for (const s of samples) if (Math.hypot(s.x - m.x, s.y - m.y) < Math.hypot(best.x - m.x, best.y - m.y)) best = s;
        return { ...m, len: best.len };
      });
      setLayout({ w, h, schmal, strecken, marken, samples, total });
    };
    // once per burst of changes (accordions, late images, fonts)
    const bald = () => {
      clearTimeout(timer);
      timer = window.setTimeout(messen, 120);
    };
    bald();
    const ro = new ResizeObserver(bald);
    ro.observe(el);
    window.addEventListener("load", bald);
    document.fonts?.ready.then(bald);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("load", bald);
    };
  }, [ziele, pfad]);

  // draw with the scroll position
  useEffect(() => {
    if (!layout || !box.current) return;
    const { samples, total, marken, strecken } = layout;
    const paare = Array.from(svg.current?.querySelectorAll<SVGGElement>("[data-strecke]") ?? []);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.quality === "reduziert";
    let shown = still ? total : Math.min(gezeigt.current ?? 0, total);
    let goal = shown;
    let raf = 0;

    const zeichnen = (len: number) => {
      gezeigt.current = len;
      paare.forEach((g, i) => {
        const st = strecken[i];
        const teil = Math.min(st.len, Math.max(0, len - st.start));
        g.style.setProperty("stroke-dashoffset", String(st.len - teil));
        g.style.setProperty("opacity", teil > 0.5 ? "1" : "0");
      });
      // last sample at or before the drawn length
      let lo = 0;
      let hi = samples.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (samples[mid].len <= len) lo = mid;
        else hi = mid - 1;
      }
      const s = samples[lo];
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
          ref={svg}
          aria-hidden
          className="leitung pointer-events-none absolute inset-0 z-30 overflow-visible print:hidden"
          width={layout.w}
          height={layout.h}
          viewBox={`0 0 ${layout.w} ${layout.h}`}
          fill="none"
        >
          {layout.strecken.map((s) => (
            <g key={s.start} data-strecke strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.len} strokeDashoffset={s.len} style={{ opacity: 0 }}>
              {/* blue runs beside the red one, offset down-left, so both read as a pair of pipes */}
              <path d={s.d} transform="translate(-6 6)" stroke="var(--color-wasser)" strokeWidth={2} />
              <path d={s.d} stroke="var(--color-signal)" strokeWidth={2.5} />
            </g>
          ))}
          {/* joints and the branch into the element; on phones the margin is too narrow for both */}
          {layout.marken.map((m, i) => (
            <g key={i} className="leitung-marke" data-an={i < an ? "" : undefined} transform={`translate(${m.x} ${m.y})`}>
              {!layout.schmal && (
                <line className="leitung-stub" x1={0} y1={0} x2={m.stub - Math.sign(m.stub) * 4} y2={0} stroke="var(--color-signal)" strokeWidth={2.5} strokeLinecap="round" />
              )}
              <circle className="leitung-punkt" r={layout.schmal ? 3 : 5.5} stroke="var(--color-signal)" strokeWidth={layout.schmal ? 2 : 2.5} />
            </g>
          ))}
          <g ref={kopf} style={{ opacity: 0 }}>
            {!layout.schmal && <circle className="leitung-puls" r={11} fill="var(--color-signal)" />}
            <circle r={layout.schmal ? 3.5 : 5} fill="var(--color-signal)" />
          </g>
        </svg>
      )}
    </div>
  );
}
