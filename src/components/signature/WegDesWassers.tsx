"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of /leistungen/haustechnik (DESIGN-PLAN §6): "Der Weg des Wassers durchs Haus".
 * A cutaway with clickable stations along one pipe; each station explains what happens there and what we do.
 * Keyboard: the stations are a tab list (arrow keys move between them).
 */

const STATIONS = [
  {
    id: "anschluss",
    name: "Hausanschluss",
    x: 40,
    y: 290,
    text: "Hier kommt das Trinkwasser aus dem öffentlichen Netz ins Haus. Ab dem Wasserzähler sind Sie als Eigentümer für die Leitungen verantwortlich.",
  },
  {
    id: "filter",
    name: "Filter und Druckminderer",
    x: 110,
    y: 290,
    text: "Der Filter hält Partikel aus dem Netz zurück, der Druckminderer schützt Leitungen und Geräte vor zu hohem Druck. Beides braucht regelmäßige Wartung.",
  },
  {
    id: "warmwasser",
    name: "Warmwasserbereitung",
    x: 200,
    y: 290,
    text: "Speicher, Frischwasserstation oder Durchlauferhitzer bringen das Wasser auf Temperatur. Dabei geht es um Komfort, Energie und Hygiene zugleich.",
  },
  {
    id: "verteilung",
    name: "Verteilung und Zirkulation",
    x: 200,
    y: 170,
    text: "Steigleitungen führen das Wasser in die Etagen. Eine Zirkulation hält warmes Wasser in Bewegung, damit es schnell an der Zapfstelle ist und nicht steht.",
  },
  {
    id: "zapfstellen",
    name: "Bad und Küche",
    x: 300,
    y: 120,
    text: "An Dusche, Waschtisch und Spüle kommt das Wasser an. Selten genutzte Zapfstellen sind ein Hygienerisiko – wir planen Leitungen so kurz wie möglich.",
  },
  {
    id: "abwasser",
    name: "Abwasser",
    x: 330,
    y: 290,
    text: "Über Fallleitungen und Grundleitung verlässt das Wasser das Haus. Gefälle, Belüftung und Schallschutz entscheiden, ob es leise und zuverlässig abläuft.",
  },
] as const;

export function WegDesWassers() {
  const [active, setActive] = useState(0);
  const s = STATIONS[active];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : STATIONS.length - 1)) % STATIONS.length;
    setActive(next);
    document.getElementById(`station-${STATIONS[next].id}`)?.focus();
  };

  return (
    <section aria-labelledby="weg-des-wassers-titel" className="section-y bg-kalk">
      <div className="container-x">
        <div className="max-w-3xl">
          <h2 id="weg-des-wassers-titel" className="text-h2 font-bold">
            Der Weg des Wassers durchs Haus
          </h2>
          <p className="measure mt-5 text-lead text-ink-700">Vom Hausanschluss bis zum Abfluss: Wählen Sie eine Station und sehen Sie, was dort passiert.</p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <figure className="rounded-card border border-fuge bg-keramik p-4">
            <svg viewBox="0 0 380 330" aria-hidden className="h-auto w-full">
              <g fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round">
                <path d="M30 100 L190 20 L350 100" />
                <path d="M50 92 V310 M330 92 V310" />
                <path d="M50 200 H330 M0 310 H380" />
              </g>
              {/* fresh water: anschluss → warmwasser → riser → taps */}
              <path d="M0 290 H200 V120 H300" stroke="var(--color-wasser)" strokeWidth="4" fill="none" />
              <path d="M0 290 H200 V120 H300" stroke="white" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="3 9" fill="none" className="leitung-flow" />
              {/* waste water */}
              <path d="M300 130 V200 H330 V310" stroke="var(--color-schiefer)" strokeWidth="4" strokeDasharray="8 4" fill="none" />
              {STATIONS.map((st, i) => (
                <g key={st.id}>
                  <rect
                    x={st.x - 9}
                    y={st.y - 9}
                    width="18"
                    height="18"
                    rx="2"
                    fill={i === active ? "var(--color-wasser)" : "var(--color-keramik)"}
                    stroke={i === active ? "var(--color-wasser)" : "var(--color-ink)"}
                    strokeWidth="2"
                    style={{ transition: "fill 240ms" }}
                  />
                  <text x={st.x} y={st.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={i === active ? "white" : "var(--color-ink)"}>
                    {i + 1}
                  </text>
                </g>
              ))}
            </svg>
          </figure>

          <div>
            <div role="tablist" aria-label="Stationen" className="flex flex-wrap gap-2" onKeyDown={onKey}>
              {STATIONS.map((st, i) => (
                <button
                  key={st.id}
                  id={`station-${st.id}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls="station-panel"
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    "rounded-chip border px-3 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) active:scale-[0.96]",
                    i === active ? "border-wasser bg-wasser text-white" : "border-schiefer bg-keramik text-ink hover:border-ink",
                  )}
                >
                  <span className="tabular-nums">{i + 1}.</span> {st.name}
                </button>
              ))}
            </div>
            <div id="station-panel" role="tabpanel" aria-labelledby={`station-${s.id}`} className="mt-6 rounded-card border-l-[3px] border-wasser bg-keramik p-6">
              <p className="text-h3 font-bold">{s.name}</p>
              <p className="mt-3 text-ink-700">{s.text}</p>
            </div>
            <Link href="/leistungen/haustechnik/wasser-trinkwasser" className="mt-6 inline-block font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
              Mehr zu Trinkwasser und Wasserinstallation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
