"use client";

import { LegalLinks } from "@/components/legal/LegalLinks";
import { useState, useTransition } from "react";
import { loadPlan } from "@/app/actions/plan";
import { rectRoom } from "@/lib/planner/geometry";
import { parsePlan, type Plan } from "@/lib/planner/schema";
import { newId, usePlanner } from "@/lib/planner/store";
import { emptyPlan, templates } from "@/lib/planner/templates";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

/** Start: new bathroom / apartment, templates, floor-plan wizard, load by code, resume last plan. */
export function StartScreen({ saved }: { saved: Plan | null }) {
  const load = usePlanner((s) => s.load);
  const [w, setW] = useState("2,5");
  const [d, setD] = useState("3");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const wizard = () => {
    const toMm = (v: string) => Math.round(Number(v.replace(",", ".")) * 1000);
    const W = toMm(w);
    const D = toMm(d);
    if (!(W >= 800 && W <= 20000 && D >= 800 && D <= 20000)) return setMsg("Bitte Maße zwischen 0,8 und 20 m eingeben.");
    const p = emptyPlan(newId(), "bad");
    load({ ...p, rooms: [{ id: "r1", name: "Bad", type: "bad", points: rectRoom(0, 0, W, D), height: 2500, floorMaterial: "fliese-weiss-60", wallMaterial: "fliese-weiss-60" }] }, { step: "ausbau" });
  };

  const byCode = () =>
    start(async () => {
      setMsg(null);
      const remote = await loadPlan(code);
      const local = (() => {
        try {
          return parsePlan(JSON.parse(localStorage.getItem(`axtner-plan-${code.trim().toUpperCase()}`) ?? "null"));
        } catch {
          return null;
        }
      })();
      const p = remote ?? local;
      if (p) {
        load(p);
        usePlanner.getState().setShareCode(code.trim().toUpperCase());
      } else setMsg("Zu diesem Code wurde keine Planung gefunden.");
    });

  const card = "group flex flex-col rounded-card border border-fuge bg-keramik p-6 text-left transition-colors duration-(--duration-micro) hover:border-ink active:scale-[0.99]";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 lg:py-16">
      <p className="label text-schiefer">Kostenlos &amp; ohne Anmeldung</p>
      <h1 data-hero-settle className="mt-3 text-display font-bold">3D-Planer für Bad und Wohnung</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">Planen Sie Ihr Bad oder Ihre Wohnung in 3D: Grundriss zeichnen, Türen und Fenster setzen, einrichten, in 3D ansehen – und die Planung direkt an uns senden. Ihre Planung wird automatisch in diesem Browser gespeichert.</p>

      {saved && (
        <button type="button" onClick={() => load(saved)} className="mt-8 flex w-full items-center justify-between gap-4 rounded-card border-l-[3px] border-wasser bg-kalk p-6 text-left text-ink transition-colors hover:bg-fuge/40">
          <span>
            <span className="block text-sm text-schiefer">Zuletzt bearbeitet</span>
            <span className="text-xl font-bold">{saved.name} weiterplanen</span>
          </span>
          <svg viewBox="0 0 16 16" aria-hidden className="size-5"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" /></svg>
        </button>
      )}

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <button type="button" className={cn(card, "min-h-48")} onClick={() => load(emptyPlan(newId(), "bad"), { step: "grundriss" })}>
          <span className="grid size-14 place-items-center rounded-chip border border-wasser text-wasser">
            <Icon name="bath" />
          </span>
          <span className="mt-6 text-h3 font-bold">Bad planen</span>
          <span className="mt-1 text-schiefer">Einen Raum frei zeichnen und einrichten.</span>
        </button>
        <button type="button" className={cn(card, "min-h-48")} onClick={() => load(emptyPlan(newId(), "wohnung"), { step: "grundriss" })}>
          <span className="grid size-14 place-items-center rounded-chip border border-ink text-ink">
            <Icon name="home" />
          </span>
          <span className="mt-6 text-h3 font-bold">Wohnung planen</span>
          <span className="mt-1 text-schiefer">Mehrere Räume, Küche, Wohnen, Schlafen.</span>
        </button>
      </div>

      <h2 className="mt-14 text-h3 font-bold">Mit einer Vorlage starten</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((t) => (
          <li key={t.id}>
            <button type="button" className={cn(card, "h-full w-full")} onClick={() => load(t.build(newId()))}>
              <span className="text-sm font-semibold text-schiefer">{t.mode === "bad" ? "Bad" : "Wohnung"}</span>
              <span className="mt-2 font-bold">{t.name}</span>
              <span className="mt-1 text-sm text-schiefer">{t.description}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        <form
          className="rounded-card bg-kalk p-6"
          onSubmit={(e) => {
            e.preventDefault();
            wizard();
          }}
        >
          <h2 className="font-bold">Grundriss-Assistent</h2>
          <p className="mt-1 text-sm text-schiefer">Raummaße eingeben – Türen und Fenster setzen Sie im nächsten Schritt.</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="text-sm font-semibold">Breite (m)</span>
              <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} className="mt-1 h-11 w-28 rounded-chip border border-schiefer bg-keramik px-3" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Länge (m)</span>
              <input inputMode="decimal" value={d} onChange={(e) => setD(e.target.value)} className="mt-1 h-11 w-28 rounded-chip border border-schiefer bg-keramik px-3" />
            </label>
            <button type="submit" className="h-11 rounded-chip bg-ink px-5 text-sm font-semibold text-keramik">
              Raum anlegen
            </button>
          </div>
        </form>
        <form
          className="rounded-card bg-kalk p-6"
          onSubmit={(e) => {
            e.preventDefault();
            byCode();
          }}
        >
          <h2 className="font-bold">Planung laden</h2>
          <p className="mt-1 text-sm text-schiefer">Mit Ihrem 6-stelligen Planungscode.</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="text-sm font-semibold">Planungscode</span>
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} autoComplete="off" className="mt-1 h-11 w-40 rounded-chip border border-schiefer bg-keramik px-3 font-mono tracking-[0.3em]" />
            </label>
            <button type="submit" disabled={pending || code.trim().length !== 6} className="h-11 rounded-chip bg-ink px-5 text-sm font-semibold text-keramik disabled:opacity-40">
              {pending ? "Lädt …" : "Laden"}
            </button>
          </div>
        </form>
      </div>
      <p role="alert" className="mt-4 text-sm font-semibold text-signal empty:hidden">
        {msg}
      </p>
      <LegalLinks className="mt-12" />
    </div>
  );
}
