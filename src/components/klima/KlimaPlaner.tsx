"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useId, useMemo, useState, useTransition } from "react";
import { submitLead } from "@/app/actions/lead";
import { SpamSchutz, turnstileErneuern, turnstileToken } from "@/components/forms/SpamSchutz";
import { CONSENT_TEXT } from "@/lib/validation/forms";
import { KLIMA_PARAMS, berechneRaum, kw, m2, zusammenfassung, type KlimaRaum, type Sonne } from "@/lib/klima/kuehllast";
import { useIdle, useReducedMotion } from "@/lib/motion/hooks";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Klima-Planer: enter the size of each room, see it in 3D with the recommended indoor units and their air stream,
 * get a rough cooling load (rule of thumb, marked as such) and send everything as a quote request.
 * No prices: the offer follows after a visit on site.
 */
const Scene = dynamic(() => import("./KlimaScene"), { ssr: false });

const NAMEN = ["Wohnzimmer", "Schlafzimmer", "Büro", "Kinderzimmer", "Küche", "Dachstudio", "Praxis / Laden"];
const SONNE: { value: Sonne; label: string; hint: string }[] = [
  { value: "wenig", label: "wenig", hint: "Nordseite, verschattet" },
  { value: "mittel", label: "mittel", hint: "Ost oder West" },
  { value: "stark", label: "stark", hint: "Südseite, große Fenster" },
];
let seq = 2;
const neu = (name: string, id = `r${seq++}`): KlimaRaum => ({ id, name, laenge: 5, breite: 4, hoehe: 2.5, sonne: "mittel", personen: 2, dach: false });

function Slider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="figure text-sm tabular-nums">
          {value.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 })} {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-wasser" />
    </div>
  );
}

export function KlimaPlaner() {
  const [raeume, setRaeume] = useState<KlimaRaum[]>(() => [neu("Wohnzimmer", "r1")]);
  const [aktiv, setAktiv] = useState(raeume[0].id);
  const [modus, setModus] = useState<"kuehlen" | "heizen">("kuehlen");
  const [offen, setOffen] = useState(false);
  const idle = useIdle(600);
  const reduced = useReducedMotion();
  const raum = raeume.find((r) => r.id === aktiv) ?? raeume[0];
  const ergebnis = berechneRaum(raum);
  const alle = useMemo(() => raeume.map((r) => ({ r, e: berechneRaum(r) })), [raeume]);
  const gesamt = alle.reduce((n, x) => n + x.e.geraete, 0);
  const gesamtKw = alle.reduce((n, x) => n + x.e.lastKw, 0);
  const patch = (p: Partial<KlimaRaum>) => setRaeume((list) => list.map((r) => (r.id === raum.id ? { ...r, ...p } : r)));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-10" data-werkzeug="klima-planer">
      {/* ── inputs ── */}
      <div className="space-y-6">
        <div role="group" aria-label="Betriebsart" className="grid grid-cols-2 rounded-chip border border-ink p-0.5">
          {(
            [
              ["kuehlen", "Kühlen"],
              ["heizen", "Kühlen und Heizen"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={modus === k} onClick={() => setModus(k)} className="rounded-chip px-3 py-2.5 text-sm font-semibold transition-colors duration-(--duration-short) aria-pressed:bg-ink aria-pressed:text-keramik">
              {l}
            </button>
          ))}
        </div>

        <div>
          <p className="text-sm font-semibold">Räume</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {raeume.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-pressed={r.id === raum.id}
                  onClick={() => setAktiv(r.id)}
                  className="rounded-chip border border-schiefer px-3 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) hover:border-ink aria-pressed:border-wasser aria-pressed:bg-wasser aria-pressed:text-white"
                >
                  {r.name}
                </button>
              </li>
            ))}
            {raeume.length < 6 && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    const r = neu(NAMEN.find((n) => !raeume.some((x) => x.name === n)) ?? `Raum ${raeume.length + 1}`);
                    setRaeume((l) => [...l, r]);
                    setAktiv(r.id);
                  }}
                  className="rounded-chip border border-dashed border-schiefer px-3 py-2 text-sm font-semibold hover:border-ink"
                >
                  + Raum
                </button>
              </li>
            )}
          </ul>
        </div>

        <fieldset className="space-y-5 rounded-card border border-fuge bg-keramik p-5">
          <legend className="sr-only">Angaben zu {raum.name}</legend>
          <div className="flex items-end gap-3">
            <label className="min-w-0 flex-1 text-sm font-semibold">
              Nutzung
              <select value={raum.name} onChange={(e) => patch({ name: e.target.value })} className="mt-2 h-11 w-full rounded-chip border border-schiefer bg-keramik px-3 font-normal">
                {[...new Set([raum.name, ...NAMEN])].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {raeume.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const rest = raeume.filter((r) => r.id !== raum.id);
                  setRaeume(rest);
                  setAktiv(rest[0].id);
                }}
                className="h-11 rounded-chip border border-schiefer px-3 text-sm font-semibold hover:border-signal hover:text-signal"
              >
                Entfernen
              </button>
            )}
          </div>
          <Slider label="Länge" value={raum.laenge} min={2} max={15} step={0.1} unit="m" onChange={(n) => patch({ laenge: n })} />
          <Slider label="Breite" value={raum.breite} min={2} max={12} step={0.1} unit="m" onChange={(n) => patch({ breite: n })} />
          <Slider label="Raumhöhe" value={raum.hoehe} min={2.2} max={4} step={0.05} unit="m" onChange={(n) => patch({ hoehe: n })} />
          <div>
            <p className="text-sm font-semibold">Sonneneinstrahlung</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SONNE.map((s) => (
                <label key={s.value} title={s.hint} className={cn("cursor-pointer rounded-chip border px-2 py-2 text-center text-sm font-semibold transition-colors duration-(--duration-micro) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal", raum.sonne === s.value ? "border-ink bg-ink text-keramik" : "border-schiefer hover:border-ink")}>
                  <input type="radio" name={`sonne-${raum.id}`} className="sr-only" checked={raum.sonne === s.value} onChange={() => patch({ sonne: s.value })} />
                  {s.label}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-schiefer">{SONNE.find((s) => s.value === raum.sonne)?.hint}</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold">Personen im Raum</p>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Eine Person weniger" disabled={raum.personen <= 1} onClick={() => patch({ personen: raum.personen - 1 })} className="grid size-10 place-items-center rounded-chip border border-schiefer text-lg font-semibold hover:border-ink disabled:opacity-40">
                −
              </button>
              <output className="figure w-8 text-center tabular-nums" aria-live="polite">
                {raum.personen}
              </output>
              <button type="button" aria-label="Eine Person mehr" disabled={raum.personen >= 12} onClick={() => patch({ personen: raum.personen + 1 })} className="grid size-10 place-items-center rounded-chip border border-schiefer text-lg font-semibold hover:border-ink disabled:opacity-40">
                +
              </button>
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={raum.dach} onChange={(e) => patch({ dach: e.target.checked })} className="size-5 accent-wasser" />
            Raum liegt direkt unter dem Dach
          </label>
        </fieldset>
      </div>

      {/* ── 3D + result ── */}
      <div className="min-w-0">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-fuge bg-kalk lg:aspect-[16/10]" role="img" aria-label={`3D-Ansicht: ${raum.name}, ${m2(raum.laenge)} mal ${m2(raum.breite)} Meter, ${ergebnis.geraete} Innengerät${ergebnis.geraete > 1 ? "e" : ""} an der Wand.`}>
          {idle && <Scene l={raum.laenge} w={raum.breite} h={raum.hoehe} sun={raum.sonne === "wenig" ? 0 : raum.sonne === "mittel" ? 1 : 2} persons={raum.personen} units={ergebnis.geraete} heating={modus === "heizen"} reduced={reduced} />}
          <p className="pointer-events-none absolute left-3 top-3 rounded-chip bg-keramik/90 px-3 py-1.5 text-xs font-semibold text-ink">
            {raum.name}: {m2(raum.laenge)} × {m2(raum.breite)} × {m2(raum.hoehe)} m · {m2(ergebnis.flaeche)} m² · {m2(ergebnis.volumen)} m³
          </p>
          <p aria-hidden className="pointer-events-none absolute bottom-3 left-3 rounded-chip bg-ink/75 px-3 py-1.5 text-xs font-semibold text-keramik">
            Ziehen zum Drehen
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3" aria-live="polite">
          <div className="rounded-card border-t-[3px] border-wasser bg-keramik p-5">
            <p className="text-sm text-schiefer">Kühllast, Richtwert</p>
            <p className="figure mt-1 text-4xl">
              {kw(ergebnis.lastKw)} <span className="text-lg">kW</span>
            </p>
          </div>
          <div className="rounded-card border-t-[3px] border-ink bg-keramik p-5">
            <p className="text-sm text-schiefer">Innengeräte für diesen Raum</p>
            <p className="figure mt-1 text-4xl">{ergebnis.geraete}</p>
          </div>
          <div className="rounded-card border-t-[3px] border-kupfer bg-keramik p-5">
            <p className="text-sm text-schiefer">Geräteklasse je Gerät</p>
            <p className="figure mt-1 text-4xl">
              {kw(ergebnis.klasseKw)} <span className="text-lg">kW</span>
            </p>
          </div>
        </div>

        {raeume.length > 1 && (
          <div className="mt-5 overflow-x-auto border-y-2 border-ink">
            <table className="w-full min-w-[28rem] text-left text-sm tabular-nums">
              <caption className="sr-only">Alle Räume im Überblick</caption>
              <thead>
                <tr className="border-b border-ink">
                  <th className="py-2 pr-4 font-semibold">Raum</th>
                  <th className="py-2 pr-4 font-semibold">Fläche</th>
                  <th className="py-2 pr-4 font-semibold">Richtwert</th>
                  <th className="py-2 font-semibold">Innengeräte</th>
                </tr>
              </thead>
              <tbody>
                {alle.map(({ r, e }) => (
                  <tr key={r.id} className="border-b border-fuge">
                    <td className="py-2 pr-4">{r.name}</td>
                    <td className="py-2 pr-4">{m2(e.flaeche)} m²</td>
                    <td className="py-2 pr-4">{kw(e.lastKw)} kW</td>
                    <td className="py-2">
                      {e.geraete} × {kw(e.klasseKw)} kW
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="py-2 pr-4">Gesamt</td>
                  <td />
                  <td className="py-2 pr-4">{kw(gesamtKw)} kW</td>
                  <td className="py-2">{gesamt} Innengeräte</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <div className="mt-5 space-y-2 text-sm text-schiefer">
          <p>
            Gerechnet wird mit einer Faustformel: {KLIMA_PARAMS.wattProM2.wenig}, {KLIMA_PARAMS.wattProM2.mittel} oder {KLIMA_PARAMS.wattProM2.stark} W je m² nach Sonneneinstrahlung, Zuschlag für Raumhöhe, Dachlage und weitere Personen. Das ersetzt keine Kühllastberechnung. Ob ein Außengerät für mehrere Räume reicht, klären wir bei Ihnen vor Ort.{" "}
            {!KLIMA_PARAMS.verified && (
              <mark data-pruefen className="rounded bg-amber-100 px-1 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
                [PRÜFEN: Faustwerte und Geräteklassen vom Fachbetrieb bestätigen, Stand {KLIMA_PARAMS.stand}]
              </mark>
            )}
          </p>
          {modus === "heizen" && (
            <p>
              Die Geräte können auch heizen. Wie viel Heizleistung Ihr Haus braucht, schätzen Sie mit dem{" "}
              <Link href="/rechner/heizlast-schaetzung" className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                Heizlast-Rechner
              </Link>
              .
            </p>
          )}
        </div>

        <div className="mt-8 rounded-card border-t-[3px] border-ink bg-kalk p-6 md:p-8">
          <p className="label text-schiefer">Ihr nächster Schritt</p>
          <h2 className="mt-2 text-h3 font-bold">
            Angebot für {gesamt} Innengerät{gesamt > 1 ? "e" : ""} anfragen
          </h2>
          <p className="mt-2 text-ink-700">Wir erhalten Ihre Raumangaben, prüfen sie bei einem Termin vor Ort und erstellen Ihr Angebot.</p>
          {!offen ? (
            <Button className="mt-6" arrow onClick={() => setOffen(true)}>
              Angebot anfragen
            </Button>
          ) : (
            <AnfrageForm nachricht={zusammenfassung(raeume, modus)} />
          )}
        </div>
      </div>
    </div>
  );
}

function AnfrageForm({ nachricht }: { nachricht: string }) {
  const [pending, start] = useTransition();
  const [state, setState] = useState<{ ok?: string; message?: string; errors?: Record<string, string[]> }>({});
  const field = "mt-1.5 h-12 w-full rounded-chip border border-schiefer bg-keramik px-3 font-normal aria-[invalid=true]:border-signal";
  const err = (k: string) => state.errors?.[k]?.[0];
  if (state.ok)
    return (
      <p role="status" className="mt-6 rounded-card border border-wasser bg-keramik p-5 font-semibold">
        Vielen Dank. Ihre Anfrage ist bei uns eingegangen (Vorgang {state.ok}). Wir melden uns für einen Termin.
      </p>
    );
  return (
    <form
      noValidate
      className="mt-6 grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const v = (k: string) => String(f.get(k) ?? "");
        start(async () => {
          const res = await submitLead(
            "kontakt",
            { vorname: v("vorname"), nachname: v("nachname"), email: v("email"), telefon: v("telefon"), plz: v("plz"), betreff: "Klima-Planer: Angebot", nachricht, datenschutz: f.get("datenschutz") === "on", fax: v("fax") },
            { path: location.pathname, turnstile: turnstileToken() },
          );
          turnstileErneuern();
          setState(res.ok ? { ok: res.reference } : { message: res.message, errors: res.fieldErrors });
        });
      }}
    >
      {(
        [
          ["vorname", "Vorname *", "given-name", "text"],
          ["nachname", "Nachname *", "family-name", "text"],
          ["email", "E-Mail *", "email", "email"],
          ["telefon", "Telefon", "tel", "tel"],
          ["plz", "PLZ", "postal-code", "text"],
        ] as const
      ).map(([name, label, auto, type]) => (
        <label key={name} className="text-sm font-semibold">
          {label}
          <input name={name} type={type} autoComplete={auto} inputMode={name === "plz" ? "numeric" : undefined} aria-invalid={!!err(name)} className={field} />
          {err(name) && <span className="mt-1 block text-sm font-normal text-signal">{err(name)}</span>}
        </label>
      ))}
      <input name="fax" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <details className="text-sm sm:col-span-2">
        <summary className="cursor-pointer font-semibold text-wasser underline underline-offset-4">Diese Angaben senden wir mit</summary>
        <pre className="mt-2 whitespace-pre-wrap rounded-chip bg-keramik p-3 font-sans text-schiefer">{nachricht}</pre>
      </details>
      <label className="flex gap-3 text-sm sm:col-span-2">
        <input type="checkbox" name="datenschutz" aria-invalid={!!err("datenschutz")} className="mt-0.5 size-5 shrink-0 accent-wasser" />
        <span>
          {CONSENT_TEXT}{" "}
          <Link href="/datenschutz" className="font-semibold text-wasser underline underline-offset-4">
            Datenschutzerklärung
          </Link>
          {err("datenschutz") && <span className="mt-1 block text-signal">{err("datenschutz")}</span>}
        </span>
      </label>
      <div className="sm:col-span-2">
        <SpamSchutz />
      </div>
      {state.message && (
        <p role="alert" className="text-sm font-semibold text-signal sm:col-span-2">
          {state.message}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" arrow disabled={pending}>
          {pending ? "Wird gesendet …" : "Anfrage senden"}
        </Button>
      </div>
    </form>
  );
}
