"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import type { Geraet, HeatmapAuswertung } from "@/lib/analytics/heatmap";

/**
 * Visual heatmap view for staff: opened from Frappe ("Seiten-Analyse" → Visuelle Ansicht) as …/<pfad>?heatmap=<token>.
 * Draws the counted clicks on the elements they belong to and marks how many page views reached each scroll depth.
 * Shows nothing without the parameter; the tracker is off in this view.
 */
type Punkt = { x: number; y: number; anzahl: number; key: string };
type Linie = { y: number; tiefe: number; anteil: number };

const GERAETE: { id: Geraet | null; label: string }[] = [
  { id: null, label: "Alle Geräte" },
  { id: "mobil", label: "Mobil" },
  { id: "tablet", label: "Tablet" },
  { id: "desktop", label: "Desktop" },
];
const ZEITRAEUME = [30, 90, 365];

export function HeatmapOverlay() {
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [geraet, setGeraet] = useState<Geraet | null>(null);
  const [tage, setTage] = useState(30);
  const [daten, setDaten] = useState<HeatmapAuswertung | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [punkte, setPunkte] = useState<Punkt[]>([]);
  const [linien, setLinien] = useState<Linie[]>([]);
  const [fehlend, setFehlend] = useState(0);
  const [sichtbar, setSichtbar] = useState(true);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const t = q.get("heatmap");
    if (!t) return;
    const g = q.get("geraet");
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the URL after hydration */
    setToken(t);
    if (g === "mobil" || g === "tablet" || g === "desktop") setGeraet(g);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!token) return;
    let abbruch = false;
    fetch("/api/heatmap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, pfad: pathname, geraet, tage }) })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (abbruch) return;
        if (!r.ok) {
          setDaten(null);
          setFehler(body.fehler ?? `Fehler ${r.status}`);
        } else {
          setFehler(null);
          setDaten(body as HeatmapAuswertung);
        }
      })
      .catch(() => !abbruch && setFehler("Die Auswertung konnte nicht geladen werden."));
    return () => {
      abbruch = true;
    };
  }, [token, pathname, geraet, tage]);

  const zeichnen = useCallback(() => {
    if (!daten) return;
    const neu: Punkt[] = [];
    let ohne = 0;
    daten.klicks.forEach((k, i) => {
      let el: Element | null = null;
      try {
        el = document.querySelector(k.sel);
      } catch {}
      const r = el?.getBoundingClientRect();
      if (!r || (!r.width && !r.height)) {
        ohne += k.anzahl;
        return;
      }
      neu.push({ x: r.left + window.scrollX + k.rx * r.width, y: r.top + window.scrollY + k.ry * r.height, anzahl: k.anzahl, key: `${i}` });
    });
    setPunkte(neu);
    setFehlend(ohne);
    const hoehe = document.documentElement.scrollHeight;
    const basis = daten.aufrufe || 1;
    setLinien(daten.scroll.filter((s) => s.tiefe < 100 || s.anzahl).map((s) => ({ y: (s.tiefe / 100) * hoehe, tiefe: s.tiefe, anteil: Math.round((s.anzahl / basis) * 100) })));
  }, [daten]);

  useEffect(() => {
    if (!daten) return;
    const erst = requestAnimationFrame(zeichnen);
    // late content (images, fonts, animations) moves elements: redraw now and then and on resize
    const t = window.setInterval(zeichnen, 2000);
    window.addEventListener("resize", zeichnen);
    return () => {
      cancelAnimationFrame(erst);
      window.clearInterval(t);
      window.removeEventListener("resize", zeichnen);
    };
  }, [daten, zeichnen]);

  // Embedded in Frappe's "Seiten-Analyse" (Live-Seite): report the page height and highlight the element the user
  // points at in the Desk list. Protocol of oekovolt_heatmap/heatmap/page/seiten_analyse/seiten_analyse.js.
  useEffect(() => {
    if (!token || !daten || window.parent === window) return;
    let desk = location.origin;
    try {
      if (document.referrer) desk = new URL(document.referrer).origin;
    } catch {}
    const melden = () => window.parent.postMessage({ quelle: "ov-heatmap", typ: "bereit", hoehe: document.documentElement.scrollHeight }, desk);
    melden();
    const t = window.setTimeout(melden, 2500); // after late images/fonts
    let markiert: HTMLElement | null = null;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== desk || !e.data || e.data.quelle !== "ov-backoffice") return;
      markiert?.style.removeProperty("outline");
      markiert?.style.removeProperty("outline-offset");
      markiert = null;
      if (e.data.typ !== "zeige" || typeof e.data.sel !== "string") return;
      try {
        markiert = document.querySelector<HTMLElement>(e.data.sel);
      } catch {}
      if (!markiert) return;
      markiert.style.outline = "3px solid #2563c9";
      markiert.style.outlineOffset = "3px";
      markiert.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("message", onMessage);
    };
  }, [token, daten]);

  if (!token) return null;
  const max = Math.max(1, ...punkte.map((p) => p.anzahl));
  const klicksGesamt = daten?.klicks.reduce((n, k) => n + k.anzahl, 0) ?? 0;

  return createPortal(
    <>
      {sichtbar && daten && (
        <div aria-hidden className="pointer-events-none absolute top-0 left-0 z-[9998] w-full" style={{ height: document.documentElement.scrollHeight }}>
          {linien.map((l) => (
            <div key={l.tiefe} className="absolute right-0 left-0 border-t border-dashed border-ink/60" style={{ top: l.y }}>
              <span className="absolute right-2 -translate-y-full rounded-chip bg-ink px-2 py-0.5 text-xs font-semibold text-keramik tabular-nums">
                {l.tiefe} % der Seite: {l.anteil} % der Aufrufe
              </span>
            </div>
          ))}
          {punkte.map((p) => {
            const st = p.anzahl / max;
            const groesse = 18 + st * 46;
            return (
              <div
                key={p.key}
                className="absolute rounded-full"
                style={{
                  left: p.x - groesse / 2,
                  top: p.y - groesse / 2,
                  width: groesse,
                  height: groesse,
                  background: `radial-gradient(circle, rgba(203,36,30,${0.35 + st * 0.5}) 0%, rgba(203,36,30,0) 70%)`,
                }}
                title={`${p.anzahl} Klicks`}
              />
            );
          })}
        </div>
      )}
      <div role="region" aria-label="Heatmap-Ansicht" className="fixed bottom-4 left-4 z-[9999] w-[min(26rem,calc(100vw-2rem))] rounded-card bg-ink p-4 text-sm text-keramik shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <strong>Heatmap {pathname}</strong>
          <button type="button" onClick={() => setSichtbar((v) => !v)} className="rounded-chip border border-keramik/50 px-2 py-1 text-xs">
            {sichtbar ? "Ausblenden" : "Einblenden"}
          </button>
        </div>
        {fehler ? (
          <p className="mt-2 font-semibold text-white">{fehler}</p>
        ) : !daten ? (
          <p className="mt-2">Auswertung wird geladen …</p>
        ) : (
          <p className="mt-2 tabular-nums">
            {daten.aufrufe} {daten.aufrufe === 1 ? "Seitenaufruf" : "Seitenaufrufe"} und {klicksGesamt} {klicksGesamt === 1 ? "Klick" : "Klicks"} in {tage} Tagen.
            {fehlend > 0 && ` ${fehlend} Klicks gehören zu Elementen, die es auf der Seite so nicht mehr gibt.`}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {GERAETE.map((g) => (
            <button key={g.label} type="button" aria-pressed={geraet === g.id} onClick={() => setGeraet(g.id)} className="rounded-chip border border-keramik/40 px-2 py-1 text-xs aria-pressed:bg-keramik aria-pressed:text-ink">
              {g.label}
            </button>
          ))}
          {ZEITRAEUME.map((t) => (
            <button key={t} type="button" aria-pressed={tage === t} onClick={() => setTage(t)} className="rounded-chip border border-keramik/40 px-2 py-1 text-xs tabular-nums aria-pressed:bg-keramik aria-pressed:text-ink">
              {t} Tage
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-keramik/70">Gestrichelte Linien: Anteil der Aufrufe, die bis zu dieser Tiefe gescrollt haben. Links innerhalb der Website führen ohne Heatmap weiter.</p>
      </div>
    </>,
    document.body,
  );
}
