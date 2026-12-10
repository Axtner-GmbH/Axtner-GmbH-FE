"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import { useIdle, useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of /leistungen/haustechnik/photovoltaik: the installation in five steps on a 3D cutaway house,
 * then a time-of-day slider that shows where the current goes (house, storage, heat pump; at night from the storage).
 * Schematic explanation, no yields or prices.
 */
const Scene = dynamic(() => import("./SolarScene"), { ssr: false });

const SCHRITTE = [
  { title: "Dach prüfen", text: "Ausrichtung, Neigung, Verschattung und Zustand der Eindeckung: Daraus ergibt sich, wie viele Module sinnvoll Platz finden." },
  { title: "Unterkonstruktion", text: "Dachhaken und Schienen tragen die Anlage. Sie werden an den Sparren befestigt und sauber abgedichtet." },
  { title: "Module verlegen", text: "Die Module werden Reihe für Reihe eingehängt, geklemmt und miteinander verbunden." },
  { title: "Wechselrichter und Speicher", text: "Im Technikraum wandelt der Wechselrichter den Gleichstrom um. Der Speicher hält Strom für den Abend bereit." },
  { title: "Strom nutzen", text: "Der Solarstrom versorgt zuerst Ihr Haus und die Wärmepumpe. Was übrig ist, lädt den Speicher. Nachts liefert der Speicher." },
];

const zeit = (day: number) => {
  const h = 5 + day * 16;
  return `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60) % 60).padStart(2, "0")} Uhr`;
};

export function SolarHaus() {
  const [step, setStep] = useState(0);
  const [day, setDay] = useState(0.5);
  const [auto, setAuto] = useState(false);
  const idle = useIdle(900);
  const reduced = useReducedMotion();
  const id = useId();

  // "Ablauf abspielen": one step every 2.6 s, stops at the end
  useEffect(() => {
    if (!auto) return;
    if (step >= SCHRITTE.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 2600);
    return () => clearTimeout(t);
  }, [auto, step]);
  const playing = auto && step < SCHRITTE.length - 1;
  const night = Math.sin(day * Math.PI) <= 0.12;

  return (
    <section aria-labelledby={`${id}-t`} className="section-y bg-kalk">
      <div className="container-x">
        <div className="max-w-3xl">
          <h2 id={`${id}-t`} className="text-h2 font-bold">
            So kommt die Anlage auf Ihr Dach
          </h2>
          <p className="measure mt-5 text-lead text-ink-700">Fünf Schritte von der Dachprüfung bis zum eigenen Strom. Drehen Sie das Haus und schauen Sie hinein: Dort sitzt die Technik.</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-fuge lg:aspect-[16/11]" role="img" aria-label={`3D-Schnitt durch ein Haus mit Photovoltaikanlage. Schritt ${step + 1} von ${SCHRITTE.length}: ${SCHRITTE[step].title}.`}>
              {idle && <Scene step={step} day={day} reduced={reduced} />}
              <p aria-hidden className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-ink/75 px-3 py-1.5 text-xs font-semibold text-keramik">
                Ziehen zum Drehen
              </p>
            </div>
            <div className={cn("mt-4 rounded-card border border-fuge bg-keramik p-5 transition-opacity duration-(--duration-medium)", step < 4 && "opacity-50")}>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={`${id}-day`} className="text-sm font-semibold">
                  Tageszeit
                </label>
                <output htmlFor={`${id}-day`} className="figure text-sm tabular-nums">
                  {zeit(day)} · {night ? "Strom aus dem Speicher" : "Strom vom Dach"}
                </output>
              </div>
              <input id={`${id}-day`} type="range" min={0} max={1} step={0.01} value={day} disabled={step < 4} onChange={(e) => setDay(Number(e.target.value))} className="mt-3 w-full accent-kupfer" />
              <div aria-hidden className="mt-1 flex justify-between text-xs text-schiefer">
                <span>Morgen</span>
                <span>Mittag</span>
                <span>Abend</span>
              </div>
              {step < 4 && <p className="mt-2 text-xs text-schiefer">Verfügbar, sobald die Anlage in Schritt 5 läuft.</p>}
            </div>
          </div>

          <div>
            <ol className="relative">
              <span aria-hidden className="absolute bottom-4 left-[0.4375rem] top-4 w-[3px] -translate-x-1/2 bg-fuge" />
              <span aria-hidden className="absolute left-[0.4375rem] top-4 w-[3px] origin-top -translate-x-1/2 bg-gradient-to-b from-kupfer to-wasser transition-[height] duration-(--duration-long) ease-(--ease-flow)" style={{ height: `calc((100% - 2rem) * ${step / (SCHRITTE.length - 1)})` }} />
              {SCHRITTE.map((s, i) => (
                <li key={s.title} className="relative pl-8">
                  <span aria-hidden className={cn("absolute left-0 top-[1.15rem] size-3.5 rounded-chip border-2 transition-colors duration-(--duration-short)", i <= step ? "border-kupfer bg-kupfer" : "border-schiefer bg-kalk")} />
                  <button
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => {
                      setAuto(false);
                      setStep(i);
                    }}
                    className="group/st block w-full py-3 text-left"
                  >
                    <span className="figure text-xs text-schiefer">Schritt {i + 1}</span>
                    <span className={cn("block text-lg font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] group-hover/st:decoration-ink", i !== step && "text-schiefer")}>{s.title}</span>
                  </button>
                  <div className={cn("grid transition-[grid-template-rows] duration-(--duration-medium) ease-(--ease-flow)", i === step ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <p className="overflow-hidden text-ink-700">
                      <span className="block pb-3">{s.text}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  if (playing) return setAuto(false);
                  if (step >= SCHRITTE.length - 1) setStep(0);
                  setAuto(true);
                }}
                className="rounded-chip border border-ink px-4 py-2.5 text-sm font-semibold transition-colors duration-(--duration-short) hover:bg-ink hover:text-keramik"
              >
                {playing ? "Anhalten" : step >= SCHRITTE.length - 1 ? "Noch einmal abspielen" : "Ablauf abspielen"}
              </button>
              {step < SCHRITTE.length - 1 && (
                <button type="button" onClick={() => (setAuto(false), setStep(step + 1))} className="rounded-chip bg-ink px-4 py-2.5 text-sm font-semibold text-keramik active:scale-[0.96]">
                  Nächster Schritt
                </button>
              )}
            </div>
            <p className="mt-5 text-sm text-schiefer">Schematische Darstellung. Größe der Anlage, Speicher und Ertrag planen wir für Ihr Dach und Ihren Verbrauch.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
