"use client";

import { useState, type ReactNode } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";
import s from "./schwelle.module.css";

/**
 * Barrierefreies Bad hero as a plan sheet: the section through a bathroom fills the sheet, the page text sits in the
 * title block on the right, where a drawing names project and maker. "Planstand" switches between the old bath and the
 * barrier-free one: the raised shower tray sinks flush with the floor, the cabinet under the basin goes, a grab bar and a
 * folding seat appear and the turning area is drawn. Plays once on load.
 * Only what the page itself names (no measurements: the DIN values are not verified yet, see facts.json).
 */
export function SchwellePlan({ children, photo }: { children: ReactNode; photo?: ImageRef }) {
  const [vorher, setVorher] = useState(false);
  const [touched, setTouched] = useState(false);

  return (
    <div
      className={cn("relative rounded-card bg-keramik p-2 shadow-2 ring-1 ring-ink/15", s.stage)}
      data-state={vorher ? "vorher" : "nachher"}
      data-touched={touched ? "" : undefined}
    >
      <div className="grid rounded-[calc(var(--radius-card)-0.375rem)] ring-1 ring-ink/12 lg:grid-cols-[1.75fr_1fr] lg:grid-rows-[1fr_auto]">
        {/* title block: first in the reading order, on the right from lg; on phones the drawing follows the text directly */}
        <div className="p-6 md:p-8 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-ink/12">{children}</div>

        <div className="order-last border-t border-ink/12 lg:order-none lg:col-start-2 lg:row-start-2 lg:border-l">
          <dl className="grid grid-cols-[auto_1fr] text-sm">
            {photo && (
              <div className="col-span-2 border-b border-ink/12 p-3">
                <Img image={photo} sizes="(min-width: 1024px) 26rem, 100vw" className="aspect-[16/7] rounded-[0.5rem]" />
              </div>
            )}
            {[
              ["Projekt", "Barrierefreies Bad"],
              ["Ausführung", "Axtner GmbH · Bad Wörishofen"],
              ["Fachbetrieb", "seit 1975"],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="border-b border-r border-ink/12 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-schiefer">{k}</dt>
                <dd className="border-b border-ink/12 px-4 py-2.5 font-semibold">{v}</dd>
              </div>
            ))}
            <dt className="border-r border-ink/12 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-schiefer self-center">Planstand</dt>
            <dd className="px-3 py-2">
              <div role="group" aria-label="Planstand wählen" className="inline-flex rounded-chip bg-kalk p-1 ring-1 ring-fuge">
                {[
                  { v: true, label: "Vorher" },
                  { v: false, label: "Barrierefrei" },
                ].map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    aria-pressed={vorher === o.v}
                    onClick={() => {
                      setTouched(true);
                      setVorher(o.v);
                    }}
                    className={cn(
                      "min-h-11 rounded-chip px-4 text-sm font-semibold transition-colors duration-(--duration-short)",
                      vorher === o.v ? "bg-ink text-keramik" : "text-ink hover:bg-keramik",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </dd>
          </dl>
        </div>

        {/* the drawing */}
        <figure className="relative flex flex-col border-t border-ink/12 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:border-t-0">
          <div className="flex items-center justify-between gap-4 border-b border-ink/12 px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-schiefer">
            <span className="flex items-center gap-3">
              <span aria-hidden className="h-0.5 w-6 bg-signal" /> Schnitt durch das Bad
            </span>
            <span className="hidden sm:inline">Darstellung schematisch</span>
          </div>
          <div className="relative flex flex-1 items-center bg-[linear-gradient(to_right,rgb(42_106_114/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(42_106_114/0.07)_1px,transparent_1px)] bg-[size:24px_24px] p-4 sm:p-8">
            <Zeichnung vorher={vorher} />
          </div>
          <figcaption className="border-t border-ink/12 px-5 py-3 font-serif text-sm italic text-schiefer">
            {vorher ? "Vorher: Stufe in die Dusche, Tür, Schrank unter dem Waschtisch." : "Barrierefrei: bodengleich, unterfahrbar, mit Griff, Sitz und Platz zum Wenden."}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

function Zeichnung({ vorher }: { vorher: boolean }) {
  return (
    <svg
      viewBox="0 0 900 410"
      role="img"
      aria-label={
        vorher
          ? "Zeichnung eines älteren Bades: Duschtasse mit Stufe, Duschtür, Waschtisch mit Unterschrank"
          : "Zeichnung eines barrierefreien Bades: bodengleiche Dusche ohne Schwelle, Haltegriff und Klappsitz, unterfahrbarer Waschtisch und eine Bewegungsfläche zum Wenden"
      }
      className="w-full"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* walls, floor slab with hatching */}
      <path d="M40 40 V330 M860 40 V330" className="stroke-ink" strokeWidth="2" />
      <rect x="40" y="330" width="820" height="34" className="fill-kalk" />
      {Array.from({ length: 27 }, (_, i) => (
        <line key={i} x1={52 + i * 30} y1="364" x2={70 + i * 30} y2="334" className="stroke-fuge" strokeWidth="1.2" />
      ))}
      <line x1="40" y1="330" x2="860" y2="330" className="stroke-ink" strokeWidth="2.5" />

      {/* wall tiles behind the shower */}
      {Array.from({ length: 6 }, (_, r) => (
        <line key={`h${r}`} x1="520" y1={90 + r * 40} x2="860" y2={90 + r * 40} className="stroke-fuge" strokeWidth="1" />
      ))}
      {Array.from({ length: 9 }, (_, c) => (
        <line key={`v${c}`} x1={520 + c * 40} y1="90" x2={520 + c * 40} y2="330" className="stroke-fuge" strokeWidth="1" />
      ))}

      {/* washbasin with mirror; the cabinet below it goes */}
      <rect x="70" y="70" width="130" height="90" rx="6" className="stroke-fuge" strokeWidth="2.5" />
      <path d="M60 182 H215 L205 204 Q138 216 70 204 Z" className="fill-white stroke-ink" strokeWidth="2" />
      <path d="M138 182 V166 H156" className="stroke-ink" strokeWidth="3" />
      <path d="M138 212 V246 Q138 258 126 258 H40" className="stroke-ink" strokeWidth="2" />
      <g className={cn(s.part, s.cabinet)}>
        <rect x="72" y="208" width="132" height="122" rx="3" className="fill-eiche/70 stroke-ink" strokeWidth="2" />
        <line x1="138" y1="214" x2="138" y2="324" className="stroke-ink/50" strokeWidth="1.5" />
      </g>
      <g className={cn(s.part, s.flat)}>
        <text x="138" y="300" textAnchor="middle" className="fill-wasser text-[14px] font-semibold">
          unterfahrbar
        </text>
      </g>

      {/* turning area */}
      <ellipse cx="350" cy="322" rx="120" ry="20" pathLength={1} className={cn("stroke-wasser", s.circle)} strokeWidth="2.5" strokeDasharray="1" />
      <path d="M455 312 l14 6 -12 9" className={cn("stroke-wasser", s.circle)} strokeWidth="2.5" pathLength={1} />
      <text x="350" y="300" textAnchor="middle" className={cn("fill-wasser text-[15px] font-semibold", s.part, s.flat)}>
        Bewegungsfläche
      </text>

      {/* shower: tray (raised in the old bath, flush now), door, head, grab bar, seat */}
      <g className={cn(s.part, s.tray)}>
        <rect x="520" y="300" width="300" height="30" className="fill-white stroke-ink" strokeWidth="2" />
        <line x1="660" y1="300" x2="690" y2="300" className="stroke-wasser" strokeWidth="4" />
      </g>
      <g className={cn(s.part, s.door)}>
        <rect x="516" y="92" width="10" height="208" className="fill-white stroke-ink" strokeWidth="2" />
        <line x1="521" y1="110" x2="521" y2="280" className="stroke-fuge" strokeWidth="2" />
      </g>
      <line x1="810" y1="60" x2="810" y2="300" className="stroke-ink" strokeWidth="3" />
      <path d="M810 70 H760" className="stroke-ink" strokeWidth="3" />
      <ellipse cx="750" cy="76" rx="26" ry="6" className="fill-ink" />
      <g className={s.water}>
        {[730, 742, 754, 766].map((x) => (
          <line key={x} x1={x} y1="96" x2={x - 2} y2="112" className="stroke-wasser" strokeWidth="2.5" />
        ))}
      </g>
      <g className={cn(s.part, s.bar)}>
        <line x1="580" y1="205" x2="700" y2="205" className="stroke-ink" strokeWidth="7" />
        <line x1="580" y1="198" x2="580" y2="212" className="stroke-ink" strokeWidth="4" />
        <line x1="700" y1="198" x2="700" y2="212" className="stroke-ink" strokeWidth="4" />
        <text x="640" y="190" textAnchor="middle" className="fill-wasser text-[14px] font-semibold">
          Haltegriff
        </text>
      </g>
      <g className={cn(s.part, s.seat)}>
        <rect x="800" y="232" width="56" height="10" rx="3" className="fill-eiche stroke-ink" strokeWidth="2" />
        <line x1="806" y1="242" x2="840" y2="262" className="stroke-ink" strokeWidth="2" />
        <text x="790" y="226" textAnchor="end" className="fill-wasser text-[14px] font-semibold">
          Klappsitz
        </text>
      </g>

      {/* the threshold: marked in the old bath, gone in the new one */}
      <g className={cn(s.part, s.step)}>
        <path d="M505 300 H495 V330 H505" className="stroke-signal" strokeWidth="2.5" />
        <text x="488" y="320" textAnchor="end" className="fill-signal text-[15px] font-semibold">
          Schwelle
        </text>
      </g>
      <g className={cn(s.part, s.flat)}>
        <path d="M600 384 l8 8 16 -16" className="stroke-wasser" strokeWidth="3" />
        <text x="632" y="396" className="fill-wasser text-[15px] font-semibold">
          bodengleich, ohne Schwelle
        </text>
      </g>
    </svg>
  );
}
