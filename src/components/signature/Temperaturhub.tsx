"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of the Wärmepumpe pillar (DESIGN-PLAN §6): outdoor temperature slider.
 * Shows the temperature lift (Vorlauf − Außenluft) – plain arithmetic, no invented efficiency curve.
 * The qualitative rule ("smaller lift → more efficient") and the cited facts come from the page.
 */

const VORLAUF = [35, 45, 55] as const;

export function Temperaturhub({ jazBestand, vorlaufGrenze, ungeprueft }: { jazBestand: string; vorlaufGrenze: string; ungeprueft: boolean }) {
  const id = useId();
  const [aussen, setAussen] = useState(2);
  const [vorlauf, setVorlauf] = useState<(typeof VORLAUF)[number]>(45);
  const hub = vorlauf - aussen;
  const max = 55 + 15; // largest possible lift in this tool
  const ratio = hub / max;

  return (
    <figure className="not-prose rounded-card border border-fuge bg-kalk p-6 font-sans md:p-8">
      <figcaption>
        <p className="font-display text-h3 font-bold text-ink">Temperaturhub ausprobieren</p>
        <p className="mt-2 text-schiefer">
          Eine Wärmepumpe hebt Wärme von der Außenluft auf die Vorlauftemperatur Ihrer Heizung. Je kleiner dieser Hub, desto weniger Strom braucht sie
          für dieselbe Wärme.
        </p>
      </figcaption>

      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_14rem] md:items-end">
        <div className="space-y-6">
          <div>
            <label htmlFor={`${id}-a`} className="flex justify-between text-sm font-semibold text-ink">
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
              className="mt-2 w-full accent-wasser"
            />
            <div aria-hidden className="mt-1 flex justify-between text-xs text-schiefer tabular-nums">
              <span>−15 °C</span>
              <span>0 °C</span>
              <span>15 °C</span>
            </div>
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-ink">Vorlauftemperatur der Heizung</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {VORLAUF.map((v) => (
                <label
                  key={v}
                  className={cn(
                    "cursor-pointer rounded-chip border px-4 py-2 text-sm font-semibold tabular-nums transition-colors duration-(--duration-micro) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
                    vorlauf === v ? "border-ink bg-ink text-keramik" : "border-schiefer bg-keramik text-ink hover:border-ink",
                  )}
                >
                  <input type="radio" name={`${id}-v`} checked={vorlauf === v} onChange={() => setVorlauf(v)} className="sr-only" />
                  {v} °C {v === 35 ? "(Fußbodenheizung)" : v === 45 ? "(große Heizkörper)" : "(ältere Heizkörper)"}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* the lift as a vertical pipe: water side (wasser) → heat side (kupfer/signal) */}
        <div className="flex items-end gap-5">
          <div aria-hidden className="relative h-48 w-3 overflow-hidden rounded-chip bg-fuge">
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-wasser via-kupfer to-signal transition-[height] duration-(--duration-medium) ease-(--ease-flow)"
              style={{ height: `${Math.max(4, ratio * 100)}%` }}
            />
          </div>
          <p aria-live="polite">
            <span className="label block text-schiefer">Temperaturhub</span>
            <span className="figure block text-5xl leading-none text-ink">{hub} K</span>
            <span className="mt-2 block text-sm text-schiefer">
              von {aussen.toLocaleString("de-DE")} °C auf {vorlauf} °C
            </span>
          </p>
        </div>
      </div>

      <p className="mt-6 border-t border-fuge pt-4 text-sm text-ink-700">
        Im Bestand erreichen Luft-Wasser-Wärmepumpen eine Jahresarbeitszahl von {jazBestand}. Effizient bleibt sie, solange die Vorlauftemperatur am
        kältesten Tag bei {vorlaufGrenze} oder darunter liegt.{" "}
        {ungeprueft && (
          <mark data-pruefen className="rounded bg-amber-100 px-1 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
            [PRÜFEN: Werte gegen die Quelle prüfen]
          </mark>
        )}
      </p>
    </figure>
  );
}
