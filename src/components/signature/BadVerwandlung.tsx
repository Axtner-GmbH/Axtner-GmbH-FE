"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of /leistungen/bad/badmodernisierung: one bathroom, five stages, one scrubber.
 * Drag (or play) and the old bath is stripped, piped, sealed, tiled and finished.
 * With the photo series from Gemini (`photos`, same camera in all five) the stages wipe from photo to photo;
 * until those exist a drawn elevation shows the same sequence. An optional film (`video`) can be played instead.
 */
const STUFEN = [
  { title: "Bestand", text: "Wir messen auf und halten fest, was bleibt und was neu kommt: Anschlüsse, Wände, Lüftung, Elektrik." },
  { title: "Rückbau", text: "Alte Objekte, Fliesen und Leitungen kommen heraus. Staubschutz und Abdeckungen halten den Rest der Wohnung sauber." },
  { title: "Rohinstallation", text: "Neue Wasser- und Abwasserleitungen, Vorwandelemente und Elektrik werden gesetzt und auf Dichtheit geprüft." },
  { title: "Abdichten und Fliesen", text: "Die Nassbereiche werden abgedichtet, danach folgen Fliesen oder fugenlose Oberflächen." },
  { title: "Fertigstellung", text: "Waschtisch, WC, Dusche, Armaturen und Licht werden montiert, eingestellt und gemeinsam mit Ihnen abgenommen." },
];
const MAX = STUFEN.length - 1;
const ramp = (s: number, a: number, b: number) => Math.min(1, Math.max(0, (s - a) / (b - a)));

/** Drawn elevation of one bathroom wall; every layer follows the scrub position s (0…4). */
function Zeichnung({ s }: { s: number }) {
  const alt = 1 - ramp(s, 0.15, 1);
  const schutt = ramp(s, 0.4, 1) * (1 - ramp(s, 1.3, 2));
  const rohr = ramp(s, 1.3, 2) * (1 - ramp(s, 2.6, 3.2));
  const dicht = ramp(s, 2.3, 2.9) * (1 - ramp(s, 3.6, 4));
  const fliese = ramp(s, 2.9, 3.8);
  const neu = ramp(s, 3.5, 4);
  const tiles = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) tiles.push(<rect key={`${r}-${c}`} x={c * 100} y={r * 60} width="100" height="60" />);
  const oldTiles = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) oldTiles.push(<rect key={`${r}-${c}`} x={c * 40} y={r * 30} width="40" height="30" />);
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      {/* raw wall + screed */}
      <rect width="800" height="420" fill="#cfc9bd" />
      <rect y="420" width="800" height="80" fill="#a9a498" />
      <g stroke="#b9b3a6" strokeWidth="1" opacity="0.7">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M0 ${i * 48 + 20} H800`} />
        ))}
      </g>
      {/* rough-in: cold (wasser), warm (kupfer), drain, pre-wall frame */}
      <g opacity={rohr} fill="none" strokeLinecap="round">
        <path d="M0 330 H300 V250 M300 330 H560 V140" stroke="#2c6a6e" strokeWidth="7" />
        <path d="M0 350 H280 V250 M280 350 H580 V140" stroke="#9c5a32" strokeWidth="7" />
        <path d="M0 395 H690 V330" stroke="#4b4d49" strokeWidth="13" />
        <rect x="640" y="210" width="100" height="210" stroke="#4b4d49" strokeWidth="5" />
        <path d="M640 280 H740" stroke="#4b4d49" strokeWidth="5" />
      </g>
      {/* sealing coat in the wet zone */}
      <g opacity={dicht}>
        <rect x="440" width="360" height="420" fill="#2c6a6e" opacity="0.55" />
        <rect y="330" width="800" height="90" fill="#2c6a6e" opacity="0.4" />
        <rect y="420" width="800" height="80" fill="#2c6a6e" opacity="0.35" />
      </g>
      {/* old bathroom: small brown tiles, tub, old basin */}
      <g opacity={alt}>
        <g fill="#c9b08a" stroke="#a48c68" strokeWidth="1.5">{oldTiles}</g>
        <rect y="420" width="800" height="80" fill="#8d7a5e" />
        <rect x="430" y="330" width="340" height="110" rx="14" fill="#efe9da" stroke="#a48c68" strokeWidth="3" />
        <rect x="200" y="250" width="130" height="34" rx="10" fill="#efe9da" stroke="#a48c68" strokeWidth="3" />
        <rect x="255" y="284" width="20" height="140" fill="#efe9da" stroke="#a48c68" strokeWidth="3" />
        <rect x="210" y="110" width="110" height="100" fill="#dfe6e6" stroke="#a48c68" strokeWidth="4" />
      </g>
      {/* rubble while stripping out */}
      <g opacity={schutt} fill="#8f897c">
        <path d="M80 440 l30 -26 l34 22 l28 -14 l22 26 z M420 446 l40 -30 l30 18 l44 -22 l30 34 z M610 448 l26 -20 l30 14 l18 6 z" />
      </g>
      {/* new tiles rise from the floor up */}
      <g style={{ clipPath: `inset(${(1 - fliese) * 100}% 0 0 0)` }}>
        <g fill="#e4ddd0" stroke="#cfc7b8" strokeWidth="1.5">{tiles}</g>
        <rect y="420" width="800" height="80" fill="#bdb5a6" />
        <path d="M0 420 H800" stroke="#a9a192" strokeWidth="2" />
      </g>
      {/* finished: vanity, mirror with light, wall-hung WC, walk-in shower */}
      <g opacity={neu} style={{ transform: `translateY(${(1 - neu) * 14}px)` }}>
        <circle cx="290" cy="160" r="64" fill="#e8eeee" stroke="#1c1b19" strokeWidth="4" />
        <rect x="205" y="70" width="170" height="7" rx="2" fill="#ffd8a0" />
        <rect x="190" y="286" width="200" height="74" rx="3" fill="#b08a5e" />
        <rect x="184" y="270" width="212" height="16" rx="3" fill="#f6f4ef" />
        <path d="M250 270 h80 l-10 -26 h-60 z" fill="#f6f4ef" />
        <path d="M290 244 v-34 h26" stroke="#1c1b19" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M652 330 h76 v30 a38 34 0 0 1 -76 0 z" fill="#f6f4ef" stroke="#d9d6cf" strokeWidth="2" />
        <rect x="660" y="236" width="60" height="34" rx="3" fill="#f6f4ef" stroke="#d9d6cf" strokeWidth="2" />
        <rect x="440" y="40" width="5" height="380" fill="#1c1b19" opacity="0.8" />
        <rect x="445" y="40" width="170" height="380" fill="#cfe6e8" opacity="0.22" />
        <path d="M560 70 h-40 M520 70 v14" stroke="#1c1b19" strokeWidth="5" fill="none" />
        <ellipse cx="520" cy="88" rx="30" ry="5" fill="#1c1b19" />
      </g>
    </svg>
  );
}

export function BadVerwandlung({ photos, video }: { photos: { src: string; alt: string }[] | null; video: string | null }) {
  const [s, setS] = useState(0);
  const [play, setPlay] = useState(false);
  const [film, setFilm] = useState(false);
  const reduced = useReducedMotion();
  const id = useId();
  const raf = useRef(0);

  useEffect(() => {
    if (!play) return;
    if (reduced) {
      // no continuous motion: step through the stages
      const t = setInterval(() => setS((v) => (v >= MAX ? (clearInterval(t), setPlay(false), v) : Math.floor(v) + 1)), 1800);
      return () => clearInterval(t);
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setS((v) => {
        const n = Math.min(MAX, v + dt * 0.42);
        if (n >= MAX) setPlay(false);
        return n;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [play, reduced]);

  const stufe = Math.min(MAX, Math.round(s));
  const lower = Math.min(MAX - 1, Math.floor(s));
  const frac = s - lower;

  return (
    <section aria-labelledby={`${id}-t`} className="section-y bg-kalk">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <h2 id={`${id}-t`} className="text-h2 font-bold">
              Ein Bad, fünf Etappen
            </h2>
            <p className="measure mt-5 text-lead text-ink-700">Ziehen Sie den Regler und sehen Sie, wie aus dem alten Bad Schritt für Schritt das neue wird.</p>
          </div>
          {video && (
            <button type="button" onClick={() => setFilm((f) => !f)} aria-pressed={film} className="rounded-chip border border-ink px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-keramik aria-pressed:bg-ink aria-pressed:text-keramik">
              {film ? "Zurück zu den Etappen" : "Film ansehen"}
            </button>
          )}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-fuge bg-fuge">
              {film && video ? (
                <video src={video} controls muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" aria-label="Film: Ablauf einer Badsanierung" />
              ) : photos ? (
                <>
                  <Image src={photos[lower].src} alt={photos[stufe].alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                  <div className="absolute inset-0" style={{ clipPath: `inset(0 ${(1 - frac) * 100}% 0 0)` }}>
                    <Image src={photos[lower + 1].src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                  </div>
                  {frac > 0.01 && frac < 0.99 && <span aria-hidden className="absolute inset-y-0 w-[3px] bg-keramik shadow-2" style={{ left: `${frac * 100}%` }} />}
                </>
              ) : (
                <Zeichnung s={s} />
              )}
              {!film && (
                <p className="absolute left-3 top-3 rounded-chip bg-ink/80 px-3 py-1.5 text-xs font-semibold text-keramik" aria-live="polite">
                  Etappe {stufe + 1} von {STUFEN.length}: {STUFEN[stufe].title}
                </p>
              )}
            </div>
            {!film && (
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (!play && s >= MAX) setS(0);
                    setPlay((p) => !p);
                  }}
                  className="grid size-12 shrink-0 place-items-center rounded-chip bg-ink text-keramik active:scale-[0.94]"
                  aria-label={play ? "Anhalten" : "Ablauf abspielen"}
                >
                  <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                    {play ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M4 2l10 6-10 6z" />}
                  </svg>
                </button>
                <label htmlFor={`${id}-r`} className="sr-only">
                  Fortschritt der Badsanierung
                </label>
                <input
                  id={`${id}-r`}
                  type="range"
                  min={0}
                  max={MAX}
                  step={0.01}
                  value={s}
                  aria-valuetext={`Etappe ${stufe + 1}: ${STUFEN[stufe].title}`}
                  onChange={(e) => {
                    setPlay(false);
                    setS(Number(e.target.value));
                  }}
                  className="w-full accent-wasser"
                />
              </div>
            )}
          </div>

          <ol className="relative">
            <span aria-hidden className="absolute bottom-4 left-[0.4375rem] top-4 w-[3px] -translate-x-1/2 bg-fuge" />
            <span aria-hidden className="absolute left-[0.4375rem] top-4 w-[3px] -translate-x-1/2 bg-wasser" style={{ height: `calc((100% - 2rem) * ${s / MAX})` }} />
            {STUFEN.map((st, i) => (
              <li key={st.title} className="relative pl-8">
                <span aria-hidden className={cn("absolute left-0 top-[1.15rem] size-3.5 rounded-chip border-2 transition-colors duration-(--duration-short)", i <= s + 0.02 ? "border-wasser bg-wasser" : "border-schiefer bg-kalk")} />
                <button
                  type="button"
                  aria-current={i === stufe ? "step" : undefined}
                  onClick={() => {
                    setPlay(false);
                    setFilm(false);
                    setS(i);
                  }}
                  className="group/st block w-full py-3 text-left"
                >
                  <span className="figure text-xs text-schiefer">Etappe {i + 1}</span>
                  <span className={cn("block text-lg font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] group-hover/st:decoration-ink", i !== stufe && "text-schiefer")}>{st.title}</span>
                </button>
                <div className={cn("grid transition-[grid-template-rows] duration-(--duration-medium) ease-(--ease-flow)", i === stufe ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <p className="overflow-hidden text-ink-700">
                    <span className="block pb-3">{st.text}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
