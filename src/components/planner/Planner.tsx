"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { savePlan, loadPlan } from "@/app/actions/plan";
import { rectRoom } from "@/lib/planner/geometry";
import type { Plan } from "@/lib/planner/schema";
import { choicePlan, readChoices, type StartChoices } from "@/lib/planner/start";
import { keepPlan, readBefore, readByCode, readLast } from "@/lib/planner/storage";
import { newId, sceneCapture, usePlanner, type Catalog, type Step } from "@/lib/planner/store";
import { emptyPlan } from "@/lib/planner/templates";
import { cn } from "@/lib/utils";
import { DropLoader } from "@/components/illustrations";
import { ChoiceDialog } from "./ChoiceDialog";
import { Logo } from "@/components/layout/Logo";
import { Editor2D } from "./Editor2D";
import { FloorBar } from "./FloorBar";
import { KontaktStep } from "./KontaktStep";
import { PlanChecks } from "./PlanChecks";
import { PanelAnsehen, PanelAusbau, PanelEinrichten, PanelGrundriss } from "./Panels";
import { StartScreen } from "./StartScreen";
import { meldeWerkzeug } from "@/lib/analytics/melden";
import { PlannerLegal } from "./PlannerLegal";

const Scene3D = dynamic(() => import("./Scene3D"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center bg-[#ece9e3]">
      <DropLoader label="3D-Ansicht wird geladen …" />
    </div>
  ),
});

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
        <p className="max-w-sm text-sm">Die 3D-Ansicht wird von diesem Gerät nicht unterstützt. Sie können Ihre Planung in 2D weiterbearbeiten und als PDF speichern.</p>
      </div>
    ) : (
      this.props.children
    );
  }
}

/** Planning code in the address: #u=CODE (links from the planner) or ?code=CODE (older links). */
function codeInAddress() {
  const raw = window.location.hash.match(/^#u=([a-z2-9]{6})$/i)?.[1] ?? new URLSearchParams(window.location.search).get("code");
  return raw ? raw.trim().toUpperCase() : null;
}
/** Once read, the parameters go: a reload must not start the plan from the link again. */
const cleanAddress = () => window.history.replaceState(window.history.state, "", window.location.pathname);

export function Planner({ catalog, phone, info }: { catalog: Catalog; phone: string; /** server-rendered text under the start screen */ info?: ReactNode }) {
  const plan = usePlanner((s) => s.plan);
  const step = usePlanner((s) => s.step);
  const view = usePlanner((s) => s.view);
  const pastLen = usePlanner((s) => s.past.length);
  const futureLen = usePlanner((s) => s.future.length);
  const shareCode = usePlanner((s) => s.shareCode);
  const { setStep, setView, undo, redo, close, commit } = usePlanner.getState();
  const [saved, setSaved] = useState<{ last: Plan | null; before: Plan | null }>({ last: null, before: null });
  const [notice, setNotice] = useState<string | null>(null);
  /** Choices from the homepage, waiting for an answer because there is already a plan in this browser */
  const [asking, setAsking] = useState<StartChoices | null>(null);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState<{ code?: string; error?: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [pdfBusy, setPdfBusy] = useState(false);

  const openCode = async (code: string) => {
    const p = (await loadPlan(code).catch(() => null)) ?? readByCode(code);
    cleanAddress();
    if (!p) return setNotice(`Zum Code ${code} wurde keine Planung gefunden. Bitte prüfen Sie den Code oder starten Sie hier neu.`);
    usePlanner.getState().load(p);
    usePlanner.getState().setShareCode(code);
  };

  // Init: catalogue, last plan, deep links (#u=CODE, ?code=CODE, ?produkt=slug, choices from the homepage)
  useEffect(() => {
    usePlanner.getState().setCatalog(catalog);
    const last = readLast();
    setSaved({ last, before: readBefore() }); // eslint-disable-line react-hooks/set-state-in-effect -- reads localStorage once after mount
    const params = new URLSearchParams(window.location.search);
    const produkt = params.get("produkt");
    const choices = readChoices(params);
    const code = codeInAddress();
    // another link pasted into the same tab
    const onHash = () => {
      const next = codeInAddress();
      if (next) void openCode(next);
    };
    window.addEventListener("hashchange", onHash);
    // a shared plan always comes before choices in the same link
    if (code) void openCode(code);
    else if (choices) {
      cleanAddress();
      if (last?.rooms.length) setAsking(choices);
      else usePlanner.getState().load(choicePlan(newId(), choices));
    } else if (produkt && catalog.products.some((p) => p.slug === produkt)) {
      const product = catalog.products.find((p) => p.slug === produkt)!;
      const base =
        last ??
        (() => {
          const type = product.roomTypes[0] ?? "bad";
          const p = emptyPlan(newId(), type === "bad" || type === "wc" ? "bad" : "wohnung");
          return { ...p, rooms: [{ id: "r1", name: type === "bad" ? "Bad" : "Raum", type, points: rectRoom(0, 0, 3000, 2600), height: 2500, floorMaterial: "fliese-weiss-60", wallMaterial: "farbe-weiss" }] } satisfies Plan;
        })();
      cleanAddress();
      usePlanner.getState().load(base, { step: "einrichten" });
      usePlanner.getState().addItem(produkt);
    }
    return () => window.removeEventListener("hashchange", onHash);
  }, [catalog]);

  // Autosave (debounced) to localStorage
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const unsub = usePlanner.subscribe((s, prev) => {
      if (!s.plan || s.plan === prev.plan) return;
      clearTimeout(t);
      t = setTimeout(save, 500);
    });
    const save = () => {
      t = undefined;
      const s = usePlanner.getState();
      if (s.plan) keepPlan(s.plan, s.shareCode);
    };
    // a plan from a link opens before this listener exists
    if (usePlanner.getState().plan) t = setTimeout(save, 500);
    // leaving right after a change must not lose it
    const flush = () => {
      if (!t) return;
      clearTimeout(t);
      save();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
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

  // the start screen is longer than the editor: begin at the top in both directions
  // Braces on purpose: newer browsers return a promise from scrollTo, which is no valid clean-up
  const opened = Boolean(plan);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [opened]);
  // and every step begins at the top of its panel
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [step]);

  // heatmap (only with consent): which planner steps visitors reach
  useEffect(() => {
    if (plan) meldeWerkzeug("3d-planer", step);
  }, [step, Boolean(plan)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!plan)
    return (
      <>
        <StartScreen products={catalog.products} last={saved.last} before={saved.before} notice={notice} info={info} />
        {asking && saved.last && (
          <ChoiceDialog
            choices={asking}
            last={saved.last}
            onKeep={() => {
              setAsking(null);
              usePlanner.getState().load(saved.last!);
            }}
            onNew={() => {
              setAsking(null);
              usePlanner.getState().load(choicePlan(newId(), asking));
            }}
            onClose={() => setAsking(null)}
          />
        )}
      </>
    );

  const doShare = () =>
    startSave(async () => {
      setCopied(false);
      const res = await savePlan(plan, shareCode ?? undefined);
      if (res.ok) {
        meldeWerkzeug("3d-planer", "gespeichert");
        usePlanner.getState().setShareCode(res.code);
        keepPlan(plan, res.code);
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

  const goToStart = () => {
    const s = usePlanner.getState();
    if (s.plan) keepPlan(s.plan, s.shareCode);
    setSaved({ last: readLast(), before: readBefore() });
    setNotice(null);
    close();
  };

  const shareUrl = share?.code ? `${window.location.origin}/leistungen/planungshilfen/3d-planer#u=${share.code}` : "";
  const tool = "inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-3 text-sm font-bold transition-colors disabled:opacity-35";
  const menuTool = cn(tool, "max-lg:w-full max-lg:justify-start lg:border lg:border-stone-300 hover:bg-stone-100 lg:hover:border-ink");
  const stepNo = steps.findIndex((s) => s.id === step);

  return (
    <div className="relative flex h-svh flex-col overflow-hidden bg-paper" data-no-track>
      {/* Top bar */}
      <header className="relative z-30 flex flex-wrap items-center gap-x-1 border-b border-stone-200 bg-paper px-2 lg:flex-nowrap lg:gap-2 lg:px-4 lg:py-2">
        <h1 className="sr-only">3D-Planer: {plan.name}</h1>
        <Link href="/" aria-label="Axtner, zurück zur Website" title="Zurück zur Website" className="flex min-h-11 items-center pr-1 max-lg:min-w-11 max-lg:justify-center">
          <Logo className="max-lg:hidden [&>span:first-child]:text-[1.35rem] [&>span:last-child]:hidden" />
          <span aria-hidden className="text-lg font-extrabold tracking-tight lg:hidden">
            A<span className="text-signal">.</span>
          </span>
        </Link>
        <label className="min-w-0 flex-1 lg:max-w-40 2xl:max-w-52">
          <span className="sr-only">Name der Planung</span>
          <input value={plan.name} maxLength={80} onChange={(e) => commit((p) => ({ ...p, name: e.target.value }))} className="h-11 w-full truncate rounded-lg px-2 text-sm font-bold hover:bg-stone-100 focus:bg-stone-100" />
        </label>
        <nav aria-label="Planungsschritte" className="order-last w-full lg:order-none lg:w-auto lg:flex-1">
          <ol className="grid grid-cols-5 lg:flex lg:justify-center lg:gap-1">
            {steps.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  aria-current={step === s.id ? "step" : undefined}
                  className={cn(
                    "flex w-full flex-col items-center justify-center gap-1 whitespace-nowrap font-bold transition-colors max-lg:h-14 max-lg:border-b-[3px] max-lg:text-xs lg:h-11 lg:flex-row lg:gap-1.5 lg:rounded-full lg:px-2.5 lg:text-sm 2xl:gap-2 2xl:px-3.5",
                    step === s.id ? "max-lg:border-signal lg:bg-ink lg:text-paper" : "max-lg:border-transparent hover:bg-stone-100",
                  )}
                >
                  <span className={cn("grid size-6 place-items-center rounded-full text-xs lg:max-xl:hidden", step === s.id ? "bg-red text-paper" : "bg-stone-200 text-ink")}>{i + 1}</span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex items-center lg:gap-1">
          <button type="button" className={cn(tool, "hover:bg-stone-100")} onClick={undo} disabled={!pastLen} aria-label="Rückgängig (Strg+Z)" title="Rückgängig (Strg+Z)">
            ↶
          </button>
          <button type="button" className={cn(tool, "hover:bg-stone-100")} onClick={redo} disabled={!futureLen} aria-label="Wiederholen (Strg+Y)" title="Wiederholen (Strg+Y)">
            ↷
          </button>
          {step !== "kontakt" && (
            <div className="flex rounded-lg bg-stone-200 lg:ml-1" role="group" aria-label="Ansicht">
              {(["2d", "3d"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="h-11 min-w-11 rounded-lg border-2 border-stone-200 px-2 text-xs font-bold aria-pressed:bg-paper">
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          <button type="button" className={cn(tool, "hover:bg-stone-100 lg:hidden")} aria-expanded={menu} aria-controls="planer-menue" aria-label="Menü" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden>
              <circle cx="4" cy="10" r="1.75" />
              <circle cx="10" cy="10" r="1.75" />
              <circle cx="16" cy="10" r="1.75" />
            </svg>
          </button>
          <div
            id="planer-menue"
            onClick={() => setMenu(false)}
            onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
            className={cn("max-lg:absolute max-lg:right-2 max-lg:top-12 max-lg:z-10 max-lg:w-56 max-lg:rounded-card max-lg:bg-paper max-lg:p-2 max-lg:shadow-3 lg:ml-1 lg:flex lg:gap-1", !menu && "max-lg:hidden")}
          >
            <button type="button" className={menuTool} onClick={doShare} disabled={saving}>
              Speichern
            </button>
            <button type="button" className={menuTool} onClick={doPdf} disabled={pdfBusy}>
              PDF
            </button>
            <button type="button" className={menuTool} onClick={goToStart} title="Zur Startseite des Planers">
              Neu
            </button>
            <Link href="/" className={cn(menuTool, "lg:hidden")}>
              Zurück zur Website
            </Link>
          </div>
        </div>
      </header>

      {step === "kontakt" ? (
        <main className="relative flex-1 overflow-y-auto">
          <KontaktStep />
          <PlannerLegal className="justify-center pb-8" />
        </main>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
          <aside ref={panel} className="relative max-h-[45svh] overflow-y-auto border-t border-stone-200 lg:max-h-none lg:w-[340px] lg:shrink-0 lg:border-r lg:border-t-0" aria-label="Werkzeuge">
            {step === "grundriss" && <PanelGrundriss />}
            {step === "ausbau" && <PanelAusbau />}
            {step === "einrichten" && <PanelEinrichten />}
            {step === "ansehen" && <PanelAnsehen />}
            <div className="flex justify-between gap-2 p-5">
              {stepNo > 0 && (
                <button type="button" className="min-h-11 text-sm font-bold underline-offset-4 hover:underline" onClick={() => setStep(steps[stepNo - 1].id)}>
                  Zurück: {steps[stepNo - 1].label}
                </button>
              )}
              <button type="button" className="ml-auto h-11 rounded-full bg-red px-5 text-sm font-bold text-paper" onClick={() => setStep(steps[stepNo + 1].id)}>
                Weiter: {steps[stepNo + 1].label}
              </button>
            </div>
            <PlannerLegal className="px-5 pb-5" />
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
            <FloorBar />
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
                  <button type="button" className="h-11 flex-1 rounded-lg bg-ink text-sm font-bold text-paper" onClick={() => void navigator.clipboard?.writeText(shareUrl).then(() => setCopied(true))}>
                    <span aria-live="polite">{copied ? "Link kopiert" : "Link kopieren"}</span>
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
