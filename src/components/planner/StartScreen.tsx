"use client";

import Link from "next/link";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { Logo } from "@/components/layout/Logo";
import { planerCrumbs } from "@/content/planer";
import { loadPlan } from "@/app/actions/plan";
import { floorView } from "@/lib/planner/floors";
import { rectRoom } from "@/lib/planner/geometry";
import type { Plan } from "@/lib/planner/schema";
import { readByCode } from "@/lib/planner/storage";
import type { Product } from "@/lib/data/types";
import { newId, usePlanner } from "@/lib/planner/store";
import { emptyPlan, templates } from "@/lib/planner/templates";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { PlannerLegal } from "./PlannerLegal";
import { PlanPreview } from "./PlanPreview";

/** Start: new bathroom / apartment, templates, floor-plan wizard, load by code, resume the last plans. */
export function StartScreen({ last, before, notice, products, info }: { last: Plan | null; before: Plan | null; notice: string | null; products: Product[]; info?: ReactNode }) {
  const map = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const previews = useMemo(() => templates.map((t) => t.build(t.id)), []);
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
      const p = (await loadPlan(code).catch(() => null)) ?? readByCode(code.trim().toUpperCase());
      if (p) {
        load(p);
        usePlanner.getState().setShareCode(code.trim().toUpperCase());
      } else setMsg("Zu diesem Code wurde keine Planung gefunden.");
    });

  const card = "group flex flex-col rounded-card border border-fuge bg-keramik p-6 text-left transition-colors duration-(--duration-micro) hover:border-ink active:scale-[0.99]";

  return (
    <>
    <header className="border-b border-fuge">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2">
        <Link href="/" aria-label="Axtner Heizung und Bad, zur Startseite der Website" className="flex min-h-12 items-center">
          <Logo />
        </Link>
        <Link href="/leistungen/planungshilfen" className="flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
          <svg viewBox="0 0 16 16" aria-hidden className="size-4"><path d="M15 8H2M7 3L2 8l5 5" stroke="currentColor" strokeWidth="1.75" fill="none" /></svg>
          Zurück zur Website
        </Link>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-5 py-10 lg:py-14">
      <Breadcrumbs items={planerCrumbs} />
      <h1 data-hero-settle className="mt-4 text-display font-bold">3D-Badplaner</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">Bad zeichnen, Türen und Fenster setzen, einrichten und in 3D ansehen: kostenlos und ohne Anmeldung. Ihre Planung wird in diesem Browser gespeichert. Sie können sie uns am Ende direkt senden.</p>

      {notice && (
        <p role="alert" className="mt-6 rounded-card border-l-[3px] border-signal bg-kalk p-5 text-sm font-semibold">
          {notice}
        </p>
      )}

      {(last || before) && (
        <div className={cn("mt-8 grid gap-4", last && before && "md:grid-cols-2")}>
          {[last, before].map(
            (p, i) =>
              p && (
                <button key={p.id} type="button" onClick={() => load(p)} className="flex w-full items-center gap-5 rounded-card border-l-[3px] border-wasser bg-kalk p-5 text-left text-ink transition-colors hover:bg-fuge/40">
                  {p.rooms.length > 0 && <PlanPreview plan={floorView(p, 0)} products={map} className="h-20 w-24 shrink-0" />}
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-schiefer">{i ? "Davor bearbeitet" : "Zuletzt bearbeitet"}</span>
                    <span className="text-xl font-bold [overflow-wrap:anywhere]">{p.name} weiterplanen</span>
                  </span>
                  <svg viewBox="0 0 16 16" aria-hidden className="size-5 shrink-0"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" /></svg>
                </button>
              ),
          )}
        </div>
      )}

      <div className="mt-10 grid gap-4">
        <button type="button" className={cn(card, "min-h-48")} onClick={() => load(emptyPlan(newId(), "bad"), { step: "grundriss" })}>
          <span className="grid size-14 place-items-center rounded-chip border border-wasser text-wasser">
            <Icon name="bath" />
          </span>
          <span className="mt-6 text-h3 font-bold">Bad planen</span>
          <span className="mt-1 text-schiefer">Raum frei zeichnen und mit Wanne, Dusche, Waschtisch und WC einrichten.</span>
        </button>
        <button type="button" className={cn(card, "flex-row items-center gap-4 p-4")} onClick={() => load(emptyPlan(newId(), "wohnung"), { step: "grundriss" })}>
          <span className="grid size-11 shrink-0 place-items-center text-ink">
            <Icon name="home" />
          </span>
          <span>
            <span className="block font-bold">Ganze Wohnung planen</span>
            <span className="block text-sm text-schiefer">Für Heizung und Renovierung: mehrere Räume mit Heizkörpern und Belägen.</span>
          </span>
        </button>
      </div>

      <h2 className="mt-14 text-h3 font-bold">Mit einer Vorlage starten</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((t, i) => (
          <li key={t.id}>
            <button type="button" className={cn(card, "h-full w-full p-5")} onClick={() => load(t.build(newId()))}>
              <span className="flex h-44 w-full items-center justify-center rounded-chip bg-kalk p-3">
                <PlanPreview plan={previews[i]} products={map} className="size-full" />
              </span>
              <span className="mt-4 font-bold">{t.name}</span>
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
          <p className="mt-1 text-sm text-schiefer">Raummaße eingeben. Türen und Fenster setzen Sie im nächsten Schritt.</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="block text-sm font-semibold">Breite (m)</span>
              <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} className="mt-1 h-11 w-28 rounded-chip border border-schiefer bg-keramik px-3" />
            </label>
            <label className="block">
              <span className="block text-sm font-semibold">Länge (m)</span>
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
              <span className="block text-sm font-semibold">Planungscode</span>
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
      {info}
      <PlannerLegal className="mt-12" />
    </main>
    </>
  );
}
