"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useState, useTransition, type ReactNode } from "react";
import { savePlan, loadPlan } from "@/app/actions/plan";
import { rectRoom } from "@/lib/planner/geometry";
import { parsePlan, type Plan } from "@/lib/planner/schema";
import { newId, sceneCapture, usePlanner, type Catalog, type Step } from "@/lib/planner/store";
import { emptyPlan } from "@/lib/planner/templates";
import { cn } from "@/lib/utils";
import { DropLoader } from "@/components/illustrations";
import { Editor2D } from "./Editor2D";
import { KontaktStep } from "./KontaktStep";
import { PlanChecks } from "./PlanChecks";
import { PanelAnsehen, PanelAusbau, PanelEinrichten, PanelGrundriss } from "./Panels";
import { StartScreen } from "./StartScreen";
import { meldeWerkzeug } from "@/lib/analytics/melden";
import { LegalLinks } from "@/components/legal/LegalLinks";

const Scene3D = dynamic(() => import("./Scene3D"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center bg-[#ece9e3]">
      <DropLoader label="3D Ansicht wird geladen …" />
    </div>
  ),
});

const LAST_KEY = "axtner-planner-last";
const steps: { id: Step; label: string }[] = [
  { id: "grundriss", label: "Grundriss" },
  { id: "ausbau", label: "Ausbau" },
  { id: "einrichten", label: "Einrichten" },
  { id: "ansehen", label: "Ansehen" },
  { id: "kontakt", label: "Anfrage" },
];

/** Keeps the 2D plan usable if WebGL is unavailable or the 3D view crashes. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? (
      <div className="grid size-full place-items-center bg-stone-100 p-8 text-center">
        <p className="max-w-sm text-sm">Die 3D Ansicht wird von diesem Gerät nicht unterstützt. Sie können Ihre Planung in 2D weiterbearbeiten und als PDF speichern.</p>
      </div>
    ) : (
      this.props.children
    );
  }
}

function readLast(): Plan | null {
  try {
    return parsePlan(JSON.parse(localStorage.getItem(LAST_KEY) ?? "null"));
  } catch {
    return null;
  }
}

export function Planner({ catalog, phone }: { catalog: Catalog; phone: string }) {
  const plan = usePlanner((s) => s.plan);
  const step = usePlanner((s) => s.step);
  const view = usePlanner((s) => s.view);
  const pastLen = usePlanner((s) => s.past.length);
  const futureLen = usePlanner((s) => s.future.length);
  const shareCode = usePlanner((s) => s.shareCode);
  const { setStep, setView, undo, redo, close, commit } = usePlanner.getState();
  const [saved, setSaved] = useState<Plan | null>(null);
  const [share, setShare] = useState<{ code?: string; error?: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [pdfBusy, setPdfBusy] = useState(false);

  // Init: catalogue, last plan, deep links (?produkt=slug, ?code=XXXXXX)
  useEffect(() => {
    usePlanner.getState().setCatalog(catalog);
    const last = readLast();
    setSaved(last); // eslint-disable-line react-hooks/set-state-in-effect -- reads localStorage once after mount
    const params = new URLSearchParams(window.location.search);
    const produkt = params.get("produkt");
    const code = params.get("code");
    if (code) {
      loadPlan(code).then((p) => {
        if (p) {
          usePlanner.getState().load(p);
          usePlanner.getState().setShareCode(code.toUpperCase());
        }
      });
    } else if (produkt && catalog.products.some((p) => p.slug === produkt)) {
      const product = catalog.products.find((p) => p.slug === produkt)!;
      const base =
        last ??
        (() => {
          const type = product.roomTypes[0] ?? "bad";
          const p = emptyPlan(newId(), type === "bad" || type === "wc" ? "bad" : "wohnung");
          return { ...p, rooms: [{ id: "r1", name: type === "bad" ? "Bad" : "Raum", type, points: rectRoom(0, 0, 3000, 2600), height: 2500, floorMaterial: "fliese-weiss-60", wallMaterial: "farbe-weiss" }] } satisfies Plan;
        })();
      usePlanner.getState().load(base, { step: "einrichten" });
      usePlanner.getState().addItem(produkt);
    }
  }, [catalog]);

  // Autosave (debounced) to localStorage
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const unsub = usePlanner.subscribe((s, prev) => {
      if (!s.plan || s.plan === prev.plan) return;
      clearTimeout(t);
      t = setTimeout(() => {
        try {
          const json = JSON.stringify(s.plan);
          localStorage.setItem(LAST_KEY, json);
          if (s.shareCode) localStorage.setItem(`axtner-plan-${s.shareCode}`, json);
        } catch {
          /* storage full or disabled – plan stays in memory */
        }
      }, 500);
    });
    return () => {
      clearTimeout(t);
      unsub();
    };
  }, []);

  // Global undo/redo when focus is not in a form field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [role=application]")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  // heatmap (only with consent): which planner steps visitors reach
  useEffect(() => {
    if (plan) meldeWerkzeug("3d-planer", step);
  }, [step, Boolean(plan)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!plan) return <StartScreen saved={saved} />;

  const doShare = () =>
    startSave(async () => {
      const res = await savePlan(plan, shareCode ?? undefined);
      if (res.ok) {
        meldeWerkzeug("3d-planer", "gespeichert");
        usePlanner.getState().setShareCode(res.code);
        try {
          localStorage.setItem(`axtner-plan-${res.code}`, JSON.stringify(plan));
        } catch {}
        setShare({ code: res.code });
      } else setShare({ error: res.message });
    });

  const doPdf = async () => {
    setPdfBusy(true);
    try {
      const { exportPlanPdf } = await import("@/lib/planner/pdf");
      const s = usePlanner.getState();
      await exportPlanPdf(plan, s.catalog, s.productMap, { snapshot: s.snapshot ?? sceneCapture.current?.() ?? null, render: s.render, code: s.shareCode, phone });
    } finally {
      setPdfBusy(false);
    }
  };

  const shareUrl = share?.code ? `${window.location.origin}/leistungen/planungshilfen/3d-planer?code=${share.code}` : "";
  const tool = "inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-bold transition-colors disabled:opacity-35";

  return (
    <div className="flex h-svh flex-col bg-paper" data-no-track>
      {/* Top bar */}
      <header className="flex flex-wrap items-center gap-2 border-b border-stone-200 px-3 py-2 lg:flex-nowrap lg:px-4">
        <h1 className="sr-only">3D Planer: {plan.name}</h1>
        <Link href="/" className="mr-1 flex items-center gap-2 text-sm font-extrabold tracking-tight">
          <span className="size-2.5 rounded-full bg-red" aria-hidden />
          AXTNER
          <span className="sr-only">zur Website</span>
        </Link>
        <label className="min-w-0 flex-1 lg:max-w-56">
          <span className="sr-only">Name der Planung</span>
          <input value={plan.name} maxLength={80} onChange={(e) => commit((p) => ({ ...p, name: e.target.value }))} className="h-10 w-full truncate rounded-lg px-2 text-sm font-bold hover:bg-stone-100 focus:bg-stone-100" />
        </label>
        <nav aria-label="Planungsschritte" className="order-last w-full overflow-x-auto lg:order-none lg:w-auto lg:flex-1">
          <ol className="flex min-w-max gap-1 lg:justify-center">
            {steps.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  aria-current={step === s.id ? "step" : undefined}
                  className={cn("flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors", step === s.id ? "bg-ink text-paper" : "hover:bg-stone-100")}
                >
                  <span className={cn("grid size-5 place-items-center rounded-full text-[11px]", step === s.id ? "bg-red" : "bg-stone-200")}>{i + 1}</span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex items-center gap-1">
          <button type="button" className={cn(tool, "hover:bg-stone-100")} onClick={undo} disabled={!pastLen} aria-label="Rückgängig (Strg+Z)" title="Rückgängig (Strg+Z)">
            ↶
          </button>
          <button type="button" className={cn(tool, "hover:bg-stone-100")} onClick={redo} disabled={!futureLen} aria-label="Wiederholen (Strg+Y)" title="Wiederholen (Strg+Y)">
            ↷
          </button>
          {step !== "kontakt" && (
            <div className="ml-1 flex rounded-lg bg-stone-100 p-0.5" role="group" aria-label="Ansicht">
              {(["2d", "3d"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="h-9 rounded-md px-3 text-xs font-bold aria-pressed:bg-paper aria-pressed:shadow">
                  {v}
                </button>
              ))}
            </div>
          )}
          <button type="button" className={cn(tool, "ml-1 border border-stone-300 hover:border-ink")} onClick={doShare} disabled={saving}>
            {saving ? "…" : "Speichern"}
          </button>
          <button type="button" className={cn(tool, "border border-stone-300 hover:border-ink")} onClick={doPdf} disabled={pdfBusy}>
            {pdfBusy ? "…" : "PDF"}
          </button>
          <button type="button" className={cn(tool, "hover:bg-stone-100")} onClick={() => (setSaved(readLast()), close())} title="Zur Startseite des Planers">
            Neu
          </button>
        </div>
      </header>

      {step === "kontakt" ? (
        <main className="flex-1 overflow-y-auto">
          <KontaktStep />
          <LegalLinks className="justify-center pb-8" />
        </main>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
          <aside className="max-h-[45svh] overflow-y-auto border-t border-stone-200 lg:max-h-none lg:w-[340px] lg:shrink-0 lg:border-r lg:border-t-0" aria-label="Werkzeuge">
            {step === "grundriss" && <PanelGrundriss />}
            {step === "ausbau" && <PanelAusbau />}
            {step === "einrichten" && <PanelEinrichten />}
            {step === "ansehen" && <PanelAnsehen />}
            <div className="flex justify-between gap-2 p-5">
              {steps.findIndex((s) => s.id === step) > 0 && (
                <button type="button" className="text-sm font-bold underline-offset-4 hover:underline" onClick={() => setStep(steps[steps.findIndex((s) => s.id === step) - 1].id)}>
                  ← Zurück
                </button>
              )}
              <button type="button" className="ml-auto h-11 rounded-full bg-red px-5 text-sm font-bold text-paper" onClick={() => setStep(steps[steps.findIndex((s) => s.id === step) + 1].id)}>
                Weiter: {steps[steps.findIndex((s) => s.id === step) + 1].label} →
              </button>
            </div>
            <LegalLinks className="px-5 pb-20 lg:pb-5" />
          </aside>
          <main className="relative min-h-[50svh] flex-1" data-planner-stage>
            {view === "2d" ? (
              <Editor2D />
            ) : (
              <SceneBoundary onError={() => setView("2d")}>
                <Scene3D />
              </SceneBoundary>
            )}
            <PlanChecks />
          </main>
        </div>
      )}

      {share && (
        <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" onClick={() => setShare(null)} onKeyDown={(e) => e.key === "Escape" && setShare(null)}>
          <div className="w-full max-w-md rounded-float bg-paper p-7" onClick={(e) => e.stopPropagation()}>
            <h2 id="share-title" className="text-h3 font-bold">
              {share.code ? "Planung gespeichert" : "Speichern fehlgeschlagen"}
            </h2>
            {share.code ? (
              <>
                <p className="mt-3 text-sm text-schiefer">Mit diesem Code können Sie Ihre Planung jederzeit wieder laden oder mit uns teilen:</p>
                <p className="mt-4 rounded-card bg-stone-100 py-4 text-center font-mono text-3xl font-bold tracking-[0.3em]">{share.code}</p>
                <div className="mt-5 flex gap-2">
                  <button type="button" className="h-11 flex-1 rounded-lg bg-ink text-sm font-bold text-paper" onClick={() => navigator.clipboard?.writeText(shareUrl)}>
                    Link kopieren
                  </button>
                  <button type="button" className="h-11 rounded-lg border border-stone-300 px-4 text-sm font-bold" onClick={() => setShare(null)} autoFocus>
                    Schließen
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm">{share.error}</p>
                <button type="button" className="mt-5 h-11 rounded-lg border border-stone-300 px-4 text-sm font-bold" onClick={() => setShare(null)} autoFocus>
                  Schließen
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
