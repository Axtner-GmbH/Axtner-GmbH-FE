"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Förder-Finder (DESIGN-PLAN §6, signature interaction of /foerderung):
 * 3 short questions → the programmes that can come into question, each with provider, amount, status,
 * "Stand" and the official source. It narrows the list; it never decides eligibility.
 * Without JS the full programme list below on the page stays the answer.
 */

export type FinderProgram = {
  id: string;
  name: string;
  provider: string;
  amounts: string;
  status: string;
  sourceUrl: string;
  lastVerified: string | null;
};

type Vorhaben = "heizung" | "optimierung" | "huelle" | "bad";
type Nutzung = "selbst" | "vermietet";

const VORHABEN: { value: Vorhaben; label: string }[] = [
  { value: "heizung", label: "Neue Heizung einbauen" },
  { value: "optimierung", label: "Bestehende Heizung optimieren" },
  { value: "huelle", label: "Dämmen, Fenster oder Türen" },
  { value: "bad", label: "Bad barrierearm umbauen" },
];
const NUTZUNG: { value: Nutzung; label: string }[] = [
  { value: "selbst", label: "Ich wohne selbst darin" },
  { value: "vermietet", label: "Ich vermiete" },
];
const PFLEGE: { value: "ja" | "nein"; label: string }[] = [
  { value: "ja", label: "Ja, ein Pflegegrad liegt vor" },
  { value: "nein", label: "Nein" },
];

/** Which programmes can come into question. Rules follow the programme pages linked on each card. */
function match(v: Vorhaben, n: Nutzung, pflege: boolean): { id: string; why: string }[] {
  const steuer35c = n === "selbst" ? [{ id: "steuer-35c", why: "Steuerbonus statt Zuschuss, nur bei selbst genutztem Wohneigentum" }] : [];
  // § 35a EStG: only work in the taxpayer's own household, so never for landlords
  const steuer35a = n === "selbst" ? [{ id: "steuer-35a", why: "Für den Arbeitslohn, wenn keine andere Förderung genutzt wird" }] : [];
  switch (v) {
    case "heizung":
      return [{ id: "kfw-458", why: "Zuschuss für den Heizungstausch" }, ...steuer35c, { id: "bafa-energieberatung", why: "Sinnvoll vor größeren Sanierungen" }, ...steuer35a];
    case "optimierung":
      return [{ id: "bafa-heizungsoptimierung", why: "Hydraulischer Abgleich, Pumpentausch und Ähnliches" }, ...steuer35c, ...steuer35a];
    case "huelle":
      return [{ id: "bafa-em", why: "Zuschuss für Maßnahmen an der Gebäudehülle" }, ...steuer35c, { id: "bafa-energieberatung", why: "Mit Sanierungsfahrplan oft höhere Förderung" }];
    case "bad":
      return [
        ...(pflege ? [{ id: "pflegekasse-40", why: "Zuschuss bei Pflegegrad für den Umbau der Wohnung" }] : []),
        { id: "kfw-455b", why: "Zuschuss für barrierereduzierende Maßnahmen" },
        { id: "kfw-159", why: "Kredit für altersgerechtes Umbauen" },
        ...steuer35a,
      ];
  }
}

function Choice<T extends string>({ legend, value, onChange, options, step }: { legend: string; value: T | null; onChange: (v: T) => void; options: { value: T; label: string }[]; step: number }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="flex items-center gap-3 font-display text-lg font-bold text-ink">
        <span
          aria-hidden
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-chip border-2 text-xs font-bold tabular-nums transition-colors duration-(--duration-short)",
            value ? "border-wasser bg-wasser text-white" : "border-schiefer bg-keramik text-ink",
          )}
        >
          {step}
        </span>
        {legend}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2 sm:pl-9">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "cursor-pointer rounded-chip border px-4 py-2.5 text-sm font-semibold transition-[background-color,color,transform] duration-(--duration-micro) active:scale-[0.96] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
              value === o.value ? "border-ink bg-ink text-keramik" : "border-schiefer bg-keramik text-ink hover:border-ink",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FoerderFinder({ programs, stand }: { programs: FinderProgram[]; stand: string }) {
  const [vorhaben, setVorhaben] = useState<Vorhaben | null>(null);
  const [nutzung, setNutzung] = useState<Nutzung | null>(null);
  const [pflege, setPflege] = useState<"ja" | "nein" | null>(null);
  const needsPflege = vorhaben === "bad";
  const complete = vorhaben && nutzung && (!needsPflege || pflege);
  const results = complete ? match(vorhaben, nutzung, pflege === "ja").map((r) => ({ ...r, p: programs.find((p) => p.id === r.id) })).filter((r) => r.p) : [];
  const steps = needsPflege ? 3 : 2;
  const answered = [vorhaben, nutzung, needsPflege ? pflege : null].filter(Boolean).length;

  return (
    <section aria-labelledby="foerder-finder-titel" className="not-prose rounded-card border border-fuge bg-kalk p-6 font-sans md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="foerder-finder-titel" className="font-display text-h3 font-bold text-ink">
          Förder-Finder
        </h2>
        <p className="text-sm text-schiefer">Stand der Programme: {stand}</p>
      </div>
      <p className="mt-2 text-schiefer">Zwei bis drei Fragen, danach sehen Sie, welche Programme für Ihr Vorhaben infrage kommen.</p>

      {/* progress as a pipe segment (signature element) */}
      <div aria-hidden className="mt-6 h-[3px] bg-fuge">
        <div className="h-full origin-left bg-wasser transition-transform duration-(--duration-medium) ease-(--ease-flow)" style={{ transform: `scaleX(${answered / steps})` }} />
      </div>

      <div className="mt-6 space-y-7">
        <Choice step={1} legend="Was haben Sie vor?" value={vorhaben} onChange={setVorhaben} options={VORHABEN} />
        <Choice step={2} legend="Wie nutzen Sie das Haus oder die Wohnung?" value={nutzung} onChange={setNutzung} options={NUTZUNG} />
        {needsPflege && <Choice step={3} legend="Lebt im Haushalt eine Person mit Pflegegrad?" value={pflege} onChange={setPflege} options={PFLEGE} />}
      </div>

      <div aria-live="polite" className="mt-8">
        {complete && (
          <>
            <p className="font-display text-lg font-bold text-ink">
              {results.length} {results.length === 1 ? "Programm kommt" : "Programme kommen"} infrage
            </p>
            <ul className="mt-4 grid gap-3">
              {results.map(({ id, why, p }) => (
                <li key={id} className="rounded-chip border border-schiefer/40 bg-keramik p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-ink">{p!.name}</p>
                    <span className="rounded-chip bg-kalk px-2 py-0.5 text-sm font-semibold text-schiefer">{p!.provider}</span>
                  </div>
                  <p className="mt-1 text-sm text-schiefer">{why}</p>
                  <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[6rem_1fr]">
                    <dt className="font-semibold text-schiefer">Höhe</dt>
                    <dd className="text-ink">{p!.amounts || "siehe Programmseite"}</dd>
                    <dt className="font-semibold text-schiefer">Status</dt>
                    <dd className="text-ink">{p!.status}</dd>
                  </dl>
                  <p className="mt-3 flex flex-wrap gap-x-4 text-sm">
                    <a href={p!.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-wasser underline underline-offset-4">
                      Offizielle Programmseite<span className="sr-only"> von {p!.name} (externer Link)</span>
                    </a>
                    <span className="text-schiefer">{p!.lastVerified ? `Geprüft am ${p!.lastVerified}` : `Stand ${stand}. Bitte vor dem Antrag die aktuellen Bedingungen dort nachlesen.`}</span>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-schiefer">
              Keine verbindliche Prüfung: Ob Sie gefördert werden, entscheidet allein der Fördergeber. Viele Programme müssen Sie vor der Beauftragung
              beantragen, und nicht alle lassen sich kombinieren. Wir stellen den Antrag gern mit Ihnen.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
