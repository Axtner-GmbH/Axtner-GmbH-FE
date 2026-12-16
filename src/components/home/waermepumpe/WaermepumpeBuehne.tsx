"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export type Station = { name: string; text: string };

const HEIZFLAECHEN = [
  { vorlauf: 35, label: "Fußbodenheizung" },
  { vorlauf: 45, label: "Große Heizkörper" },
  { vorlauf: 55, label: "Ältere Heizkörper" },
] as const;

/** corners of the refrigerant loop in the scene, in the order of the cycle */
const ECKEN = [
  { x: 430, y: 400 }, // 1 Verdampfer, at the outdoor unit
  { x: 430, y: 170 }, // 2 Verdichter
  { x: 790, y: 170 }, // 3 Verflüssiger, at the house
  { x: 790, y: 400 }, // 4 Expansionsventil
];

/**
 * Signature of the homepage chapter "Wärmepumpe": the site's two lines, told by the machine itself. Blue (cold) comes in
 * from the outside air, runs through the refrigerant cycle and leaves as red (heat) into the house. The visitor sets the
 * outdoor temperature and the heating surfaces; the scene shows the temperature lift (plain arithmetic: flow minus
 * outdoor), the fan and flow run faster the larger the lift, and the four stations of the cycle explain themselves
 * (texts from the Wärmepumpe guide). Nothing here is an efficiency curve or a price. Motion only in transforms and
 * stroke-dashoffset; with reduced motion everything stands still and the values still change.
 */
export function WaermepumpeBuehne({ stationen, schluss }: { stationen: Station[]; schluss: string }) {
  const id = useId();
  const [aussen, setAussen] = useState(2);
  const [vorlauf, setVorlauf] = useState<(typeof HEIZFLAECHEN)[number]["vorlauf"]>(45);
  const [aktiv, setAktiv] = useState(0);
  const hub = vorlauf - aussen;
  const anteil = hub / 70; // 70 K = largest lift in this tool (55 °C at −15 °C)
  const tempo = `${(2.4 - anteil * 1.7).toFixed(2)}s`;
  const frost = aussen <= 3;
  const st = stationen[aktiv];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-8" style={{ ["--wp-tempo" as string]: tempo }}>
      {/* the scene */}
      <figure className="lg:col-span-8 lg:col-start-1 lg:row-start-1">
        <svg viewBox="0 0 1200 520" className="wp-szene -mx-(--pad-x) block h-auto w-[calc(100%+2*var(--pad-x))] sm:mx-0 sm:w-full" role="img" aria-labelledby={`${id}-szene`}>
          <title id={`${id}-szene`}>
            {`Schema: Die Wärmepumpe nimmt Wärme aus der Außenluft mit ${aussen} °C auf und gibt sie mit ${vorlauf} °C an die Heizung im Haus ab.`}
          </title>
          {/* ground */}
          <line x1="0" y1="470" x2="1200" y2="470" stroke="rgb(240 236 228 / 0.18)" strokeWidth="2" />

          {/* outside air: frost when it is cold */}
          <g className={cn("transition-opacity duration-(--duration-medium)", frost ? "opacity-100" : "opacity-0")} aria-hidden>
            {[
              [60, 110], [150, 60], [230, 140], [320, 80], [90, 220], [280, 230], [190, 190],
            ].map(([x, y], i) => (
              <g key={i} className="wp-flocke" style={{ animationDelay: `${i * -0.9}s` }} transform={`translate(${x} ${y})`}>
                <path d="M0 -9V9M-8 -4.5 8 4.5M-8 4.5 8 -4.5" stroke="rgb(240 236 228 / 0.55)" strokeWidth="2" strokeLinecap="round" />
              </g>
            ))}
          </g>
          <text x="40" y="330" className="fill-keramik/60 text-[22px]">Außenluft</text>
          <text x="40" y="380" className="fill-keramik font-bold text-[48px] tabular-nums">{`${aussen.toLocaleString("de-DE")} °C`}</text>

          {/* blue: environmental heat comes in from the left edge (the site's water/cold line) */}
          <path d="M0 440 H190" stroke="var(--color-wasser)" strokeWidth="5" strokeDasharray="16 12" className="wp-fluss" />

          {/* outdoor unit with its fan */}
          <rect x="190" y="300" width="220" height="170" rx="12" fill="#1c1a17" stroke="rgb(240 236 228 / 0.28)" strokeWidth="2" />
          <circle cx="300" cy="385" r="62" fill="#0f0e0c" stroke="rgb(240 236 228 / 0.2)" strokeWidth="2" />
          <g className="wp-luefter" style={{ transformOrigin: "300px 385px" }}>
            {[0, 120, 240].map((r) => (
              <path key={r} d="M300 385 C 312 352, 340 345, 352 360 C 335 372, 318 380, 300 385 Z" fill="rgb(240 236 228 / 0.55)" transform={`rotate(${r} 300 385)`} />
            ))}
            <circle cx="300" cy="385" r="8" fill="#0f0e0c" stroke="rgb(240 236 228 / 0.5)" strokeWidth="2" />
          </g>

          {/* the refrigerant cycle: cold half blue, hot half red; dashes run in the direction of the cycle */}
          <path d="M790 400 H470 Q430 400 430 360 V170" stroke="var(--color-wasser)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M790 400 H470 Q430 400 430 360 V170" stroke="rgb(255 255 255 / 0.55)" strokeWidth="2" fill="none" strokeDasharray="6 22" className="wp-fluss" />
          <path d="M430 170 H750 Q790 170 790 210 V400" stroke="var(--color-signal)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M430 170 H750 Q790 170 790 210 V400" stroke="rgb(255 255 255 / 0.55)" strokeWidth="2" fill="none" strokeDasharray="6 22" className="wp-fluss" />
          {/* link from the unit to the loop */}
          <path d="M410 400 H430" stroke="var(--color-wasser)" strokeWidth="6" />

          {/* stations */}
          {ECKEN.map((e, i) => (
            <g key={i} className="cursor-pointer" onClick={() => setAktiv(i)} aria-hidden>
              <circle
                cx={e.x}
                cy={e.y}
                r={aktiv === i ? 30 : 24}
                className="transition-[r] duration-(--duration-short)"
                fill={aktiv === i ? "var(--color-keramik)" : "#0f0e0c"}
                stroke={i < 2 ? (i === 0 ? "var(--color-wasser)" : "var(--color-signal)") : "var(--color-signal)"}
                strokeWidth="4"
              />
              <text x={e.x} y={e.y + 9} textAnchor="middle" className={cn("text-[26px] font-bold", aktiv === i ? "fill-ink" : "fill-keramik")}>
                {i + 1}
              </text>
            </g>
          ))}

          {/* red: heating water into the house */}
          <path d="M818 260 H930" stroke="var(--color-signal)" strokeWidth="5" strokeDasharray="16 12" className="wp-fluss" />
          <text x="830" y="200" className="fill-keramik/60 text-[20px]">Vorlauf</text>
          <text x="830" y="240" className="fill-keramik font-bold text-[32px] tabular-nums">{`${vorlauf} °C`}</text>

          {/* the house */}
          <g stroke="rgb(240 236 228 / 0.5)" strokeWidth="3" fill="none" strokeLinejoin="round">
            <path d="M930 470 V250 L1050 150 L1170 250 V470" />
          </g>
          <circle cx="1050" cy="370" r="120" fill="var(--color-signal)" className="transition-opacity duration-(--duration-medium)" style={{ opacity: 0.08 + (vorlauf - 35) / 200 }} />
          {vorlauf === 35 ? (
            <path d="M950 455 h200 m-200 -14 h200" stroke="var(--color-signal)" strokeWidth="4" strokeDasharray="14 8" />
          ) : (
            <g fill="none" stroke="var(--color-signal)" strokeWidth="4">
              <rect x={vorlauf === 45 ? 970 : 1000} y="360" width={vorlauf === 45 ? 160 : 100} height="70" rx="6" />
              {Array.from({ length: vorlauf === 45 ? 7 : 4 }, (_, i) => (
                <line key={i} x1={(vorlauf === 45 ? 990 : 1020) + i * 20} y1="370" x2={(vorlauf === 45 ? 990 : 1020) + i * 20} y2="420" />
              ))}
            </g>
          )}
          <path d="M930 260 H960 V340" stroke="var(--color-signal)" strokeWidth="4" fill="none" />
        </svg>
        <figcaption className="mt-3 max-w-2xl text-keramik/80">{schluss}</figcaption>
      </figure>

      {/* controls and the lift: right of the scene on desktop, right under it on phones */}
      <div className="lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
        <div>
          <label htmlFor={`${id}-a`} className="flex items-baseline justify-between font-semibold">
            <span>Außentemperatur</span>
            <output htmlFor={`${id}-a`} className="tabular-nums">
              {aussen.toLocaleString("de-DE")} °C
            </output>
          </label>
          <input
            id={`${id}-a`}
            type="range"
            min={-15}
            max={15}
            step={1}
            value={aussen}
            onChange={(e) => setAussen(Number(e.target.value))}
            className="mt-3 w-full accent-signal"
          />
          <div aria-hidden className="mt-1 flex justify-between text-sm text-keramik/60 tabular-nums">
            <span>−15 °C</span>
            <span>0 °C</span>
            <span>15 °C</span>
          </div>
        </div>

        <fieldset className="mt-5 lg:mt-7">
          <legend className="font-semibold">Ihre Heizflächen</legend>
          <div className="mt-3 grid gap-2">
            {HEIZFLAECHEN.map((h) => (
              <label
                key={h.vorlauf}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-card border px-4 py-2.5 transition-colors duration-(--duration-micro) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-keramik",
                  vorlauf === h.vorlauf ? "border-keramik bg-keramik text-ink" : "border-keramik/30 hover:border-keramik/70",
                )}
              >
                <input type="radio" name={`${id}-v`} checked={vorlauf === h.vorlauf} onChange={() => setVorlauf(h.vorlauf)} className="sr-only" />
                <span className="font-semibold">{h.label}</span>
                <span className="tabular-nums">{h.vorlauf} °C</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 flex items-end gap-5 border-t border-keramik/20 pt-5" aria-live="polite">
          <div aria-hidden className="relative h-24 w-2.5 overflow-hidden rounded-chip bg-keramik/15">
            <div
              className="absolute inset-x-0 bottom-0 origin-bottom bg-gradient-to-t from-wasser to-signal transition-transform duration-(--duration-medium) ease-(--ease-flow)"
              style={{ height: "100%", transform: `scaleY(${Math.max(0.05, anteil)})` }}
            />
          </div>
          <p>
            <span className="block text-sm text-keramik/70">Temperaturhub</span>
            <span className="figure block text-5xl leading-none">{hub} K</span>
            <span className="mt-2 block text-sm text-keramik/70">Je kleiner der Hub, desto weniger Strom braucht die Wärmepumpe für dieselbe Wärme.</span>
          </p>
        </div>

      </div>

        {/* the cycle, step by step (a real sequence, so numbered) */}
        <div className="border-t border-keramik/20 pt-5 lg:col-span-8 lg:col-start-1 lg:row-start-2">
          <p className="font-semibold">Der Kreislauf in vier Schritten</p>
          <ol className="mt-3 flex gap-2">
            {stationen.map((s, i) => (
              <li key={s.name}>
                <button
                  type="button"
                  onClick={() => setAktiv(i)}
                  aria-pressed={aktiv === i}
                  aria-label={`${i + 1}. ${s.name}`}
                  className={cn(
                    "grid size-11 place-items-center rounded-full border-2 font-bold tabular-nums transition-colors duration-(--duration-micro) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-keramik",
                    aktiv === i ? "border-keramik bg-keramik text-ink" : i === 0 ? "border-wasser" : "border-signal",
                  )}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          {st && (
            <div className="mt-3 min-h-[7.5rem] lg:min-h-[5rem]" aria-live="polite">
              <p className="text-lg font-bold">{st.name}</p>
              <p className="mt-1 text-keramik/80">{st.text}</p>
            </div>
          )}
        </div>
    </div>
  );
}
