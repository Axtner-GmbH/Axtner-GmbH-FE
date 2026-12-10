"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of "Wärmepumpe: Lautstärke und Abstand" (DESIGN-PLAN §6): distance-vs-dB visualiser.
 * Simplified free-field estimate as in the LAI guide: Lp = LWA + K − 20·lg(r) − 11 dB,
 * with K = 3 dB (free-standing on the ground), 6 dB (in front of a wall), 9 dB (in a corner).
 * Night limits come from the cited TA Lärm facts. The sound power LWA is the user's value from the data sheet – no default.
 */

export type Gebiet = { id: string; label: string; nacht: number };

const AUFSTELLUNG = [
  { id: "frei", label: "Frei auf dem Boden", k: 3 },
  { id: "wand", label: "Vor einer Wand", k: 6 },
  { id: "ecke", label: "In einer Ecke", k: 9 },
] as const;

const lp = (lw: number, k: number, r: number) => lw + k - 20 * Math.log10(r) - 11;
const fmt = (n: number, d = 0) => n.toLocaleString("de-DE", { maximumFractionDigits: d, minimumFractionDigits: d });

export function AbstandLautstaerke({ gebiete, ungeprueft, quelle }: { gebiete: Gebiet[]; ungeprueft: boolean; quelle: { title: string; url: string } }) {
  const id = useId();
  const [lwRaw, setLwRaw] = useState("");
  const [r, setR] = useState(5);
  const [aufst, setAufst] = useState<(typeof AUFSTELLUNG)[number]["id"]>("wand");
  const [gebietId, setGebietId] = useState(gebiete[1]?.id ?? gebiete[0].id);
  const lw = Number(lwRaw.replace(",", "."));
  const valid = lwRaw.trim() !== "" && Number.isFinite(lw) && lw > 20 && lw < 100;
  const k = AUFSTELLUNG.find((a) => a.id === aufst)!.k;
  const gebiet = gebiete.find((g) => g.id === gebietId)!;
  const pegel = valid ? lp(lw, k, r) : null;
  const minAbstand = valid ? Math.pow(10, (lw + k - 11 - gebiet.nacht) / 20) : null;
  const ok = pegel !== null && pegel <= gebiet.nacht;
  // scale for the bars: 20 … 70 dB(A)
  const pct = (v: number) => `${Math.min(100, Math.max(0, ((v - 20) / 50) * 100))}%`;

  return (
    <figure className="not-prose rounded-card border border-fuge bg-kalk p-6 font-sans md:p-8">
      <figcaption>
        <p className="font-display text-h3 font-bold text-ink">Abstand und Lautstärke abschätzen</p>
        <p className="mt-2 text-schiefer">
          Tragen Sie den Schallleistungspegel aus dem Datenblatt Ihres Außengeräts ein. Wir schätzen den Pegel am Nachbarfenster und vergleichen ihn mit dem
          Nachtwert der TA Lärm.
        </p>
      </figcaption>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor={`${id}-lw`} className="block text-sm font-semibold text-ink">
            Schallleistungspegel (dB(A), Datenblatt)
          </label>
          <input
            id={`${id}-lw`}
            inputMode="decimal"
            value={lwRaw}
            onChange={(e) => setLwRaw(e.target.value)}
            placeholder="z. B. 55"
            aria-invalid={lwRaw !== "" && !valid}
            className="mt-1.5 w-full rounded-chip border border-schiefer bg-keramik px-4 py-3 tabular-nums text-ink outline-none focus:border-ink aria-[invalid=true]:border-signal"
          />
          {lwRaw !== "" && !valid && <p className="mt-1.5 text-sm font-semibold text-signal">Bitte einen Wert zwischen 20 und 100 eingeben.</p>}
        </div>
        <div>
          <label htmlFor={`${id}-r`} className="flex justify-between text-sm font-semibold text-ink">
            <span>Abstand zum Nachbarfenster</span>
            <output className="tabular-nums">{fmt(r, 1)} m</output>
          </label>
          <input id={`${id}-r`} type="range" min={1} max={25} step={0.5} value={r} onChange={(e) => setR(Number(e.target.value))} className="mt-3 w-full accent-wasser" />
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Aufstellort</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {AUFSTELLUNG.map((a) => (
              <label
                key={a.id}
                className={cn(
                  "cursor-pointer rounded-chip border px-3 py-2 text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
                  aufst === a.id ? "border-ink bg-ink text-keramik" : "border-schiefer bg-keramik text-ink hover:border-ink",
                )}
              >
                <input type="radio" name={`${id}-a`} checked={aufst === a.id} onChange={() => setAufst(a.id)} className="sr-only" />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`${id}-g`} className="block text-sm font-semibold text-ink">
            Gebiet am Nachbarhaus
          </label>
          <select
            id={`${id}-g`}
            value={gebietId}
            onChange={(e) => setGebietId(e.target.value)}
            className="mt-1.5 w-full rounded-chip border border-schiefer bg-keramik px-4 py-3 text-ink outline-none focus:border-ink"
          >
            {gebiete.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label} (nachts {g.nacht} dB(A))
              </option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite" className="mt-8">
        {pegel === null ? (
          <p className="text-schiefer">Für eine Schätzung fehlt noch der Schallleistungspegel aus dem Datenblatt.</p>
        ) : (
          <>
            <div aria-hidden className="relative h-10 rounded-chip bg-keramik">
              <div
                className={cn("absolute inset-y-0 left-0 rounded-chip transition-[width] duration-(--duration-medium) ease-(--ease-flow)", ok ? "bg-wasser" : "bg-signal")}
                style={{ width: pct(pegel) }}
              />
              <div className="absolute inset-y-[-6px] w-[3px] bg-ink" style={{ left: pct(gebiet.nacht) }} />
            </div>
            <p className="mt-4 text-ink">
              <span className="figure text-3xl">{fmt(pegel)} dB(A)</span> am Fenster in {fmt(r, 1)} m Abstand.{" "}
              <strong className={ok ? "text-wasser" : "text-signal"}>
                {ok ? "Unter" : "Über"} dem Nachtwert von {gebiet.nacht} dB(A).
              </strong>
            </p>
            <p className="mt-1 text-sm text-schiefer">
              Rechnerischer Mindestabstand für diesen Wert: rund {fmt(minAbstand!, 1)} m. Der schwarze Strich markiert den Nachtwert.
            </p>
          </>
        )}
        <p className="mt-4 border-t border-fuge pt-4 text-sm text-schiefer">
          Vereinfachte Freifeld-Schätzung nach dem{" "}
          <a href={quelle.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-wasser underline underline-offset-4">
            {quelle.title}
            <span className="sr-only"> (externer Link)</span>
          </a>
          , ohne Zuschläge für tonhaltige Geräusche oder mehrere Geräte. Sie ersetzt keine Schallprognose.{" "}
          {ungeprueft && (
            <mark data-pruefen className="rounded bg-amber-100 px-1 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
              [PRÜFEN: Richtwerte und Formel gegen die Quelle prüfen]
            </mark>
          )}
        </p>
      </div>
    </figure>
  );
}
