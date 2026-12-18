"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/lib/consent/store";
import { heatmapPfad, type HeatmapErfassung, type HeatmapKlick } from "@/lib/analytics/heatmap";
import { abschnitteFinden, feldId, formularId, istAnfrageFormular, kanalErmitteln, klickDaten, layoutVersion } from "@/lib/analytics/dom";
import { MELDE_EVENT, type HeatmapMeldung } from "@/lib/analytics/melden";

/**
 * Heatmap & reading analysis for the Frappe app oekovolt_heatmap. Runs only after "Statistik" consent and not in the
 * visual view (?heatmap=…). Per page view it collects clicks (selector + position inside the element), the deepest
 * scroll position, active reading time, time per section, form steps (never values), how the page was left, search
 * terms with their hit count, steps in tools (data-werkzeug / lib/analytics/melden), 404 hits and JavaScript errors, and
 * sends ONE payload when the page is left: fetch keepalive on in-site navigation, sendBeacon (text/plain) when the tab
 * is hidden or closed. No cookie, no storage, no visit id: the app only adds the payload to counters.
 */
const ENDPUNKT = "/api/track";
const MAX_KLICKS = 100;
const INAKTIV_MS = 30_000;

type FormularStand = { gestartet: boolean; abgesendet: boolean; letztesFeld?: string; anfrage: boolean; felder: Set<string>; fehler: Set<string> };

type Seite = {
  /** address the page view belongs to (a 404 page is counted under pfad "/404") */
  adresse: string;
  pfad: string;
  nichtGefunden?: string;
  suche: Map<string, number>;
  werkzeug: { id: string; schritt: string }[];
  werkzeugGesehen: Set<string>;
  eingaben: Map<string, number>;
  jsfehler: { meldung: string }[];
  jsGesehen: Set<string>;
  kanal: HeatmapErfassung["kanal"];
  gesendet: boolean;
  klicks: HeatmapKlick[];
  scroll: number;
  dauer: number;
  hoehe: number;
  vh: number;
  abschnitte: { id: string; titel?: string; von: number; bis: number; sek: number }[];
  aktuellerAbschnitt?: string;
  formular: NonNullable<HeatmapErfassung["formular"]>;
  formulare: Map<string, FormularStand>;
  ausstieg?: NonNullable<HeatmapErfassung["ausstieg"]>["art"];
  letzteAktivitaet: number;
  wut: { x: number; y: number; t: number }[];
};

function neueSeite(pfad: string, kanal: Seite["kanal"]): Seite {
  return { adresse: pfad, pfad, suche: new Map(), werkzeug: [], werkzeugGesehen: new Set(), eingaben: new Map(), jsfehler: [], jsGesehen: new Set(), kanal, gesendet: false, klicks: [], scroll: 0, dauer: 0, hoehe: 0, vh: 0, abschnitte: [], formular: [], formulare: new Map(), letzteAktivitaet: Date.now(), wut: [] };
}

/** The not-found page marks itself (NotFoundContent: data-heatmap-404): count it under "/404", keep the missing address. */
function pruefe404(s: Seite) {
  if (s.gesendet || s.pfad === "/404" || !document.querySelector("[data-heatmap-404]")) return;
  s.nichtGefunden = s.pfad;
  s.pfad = "/404";
}

/** "Uncaught TypeError: x is undefined (page-1a2b.js:12)" without query strings, ids or long numbers. */
function fehlerText(meldung: string, datei?: string, zeile?: number): string | null {
  if (!meldung || /^Script error\.?$/i.test(meldung) || /ResizeObserver loop/i.test(meldung)) return null;
  if (datei && !datei.startsWith(location.origin) && /^[a-z-]+-extension:/.test(datei)) return null;
  const ort = datei ? ` (${datei.split("?")[0].split("/").pop()}${zeile ? `:${zeile}` : ""})` : "";
  return (meldung.replace(/https?:\/\/[^\s?]+\?\S*/g, (u) => u.split("?")[0]).replace(/\d{4,}/g, "#").replace(/\s+/g, " ").trim().slice(0, 120) + ort).slice(0, 140);
}

function senden(body: HeatmapErfassung, beacon: boolean) {
  const json = JSON.stringify(body);
  // text/plain: a "simple" beacon without CORS preflight; the route parses the text as JSON
  if (beacon && navigator.sendBeacon?.(ENDPUNKT, new Blob([json], { type: "text/plain;charset=UTF-8" }))) return;
  fetch(ENDPUNKT, { method: "POST", body: json, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}

export function HeatmapTracker() {
  const consent = useConsent();
  const erlaubt = consent.answered && consent.categories.analytics;
  const pathname = usePathname();
  const seite = useRef<Seite | null>(null);
  const ersteSeite = useRef(true);

  // Layout snapshot (page height, section positions, reading time) – measured continuously, because on in-site
  // navigation the old page is already replaced when the payload is sent.
  const messen = (s: Seite, aktiv: boolean) => {
    const doc = document.documentElement;
    s.hoehe = Math.max(doc.scrollHeight, document.body?.scrollHeight ?? 0);
    s.vh = window.innerHeight;
    if (s.hoehe) s.scroll = Math.max(s.scroll, Math.min(100, Math.round(((window.scrollY + s.vh) / s.hoehe) * 100)));
    const mitte = s.vh / 2;
    const alt = new Map(s.abschnitte.map((a) => [a.id, a.sek]));
    const gefunden = abschnitteFinden();
    if (!gefunden.length) return;
    s.aktuellerAbschnitt = undefined;
    s.abschnitte = gefunden.map(({ id, titel, el }) => {
      const r = el.getBoundingClientRect();
      const oben = r.top + window.scrollY;
      const aktuell = r.top <= mitte && r.bottom > mitte;
      if (aktuell) s.aktuellerAbschnitt = id;
      const anteil = (v: number) => Math.min(1, Math.max(0, Math.round((v / s.hoehe) * 1000) / 1000));
      return { id, titel, von: anteil(oben), bis: anteil(oben + r.height), sek: Math.min(600, (alt.get(id) ?? 0) + (aktuell && aktiv ? 1 : 0)) };
    });
  };

  const payload = (s: Seite): HeatmapErfassung | null => {
    // forms that were started but not sent count as abandoned (once per page view)
    for (const [formular, f] of s.formulare) {
      if (f.anfrage && f.gestartet && !f.abgesendet && !s.gesendet) s.formular.push({ formular, feld: f.letztesFeld, ereignis: "abbruch" });
    }
    const formular = s.formular.splice(0, 60);
    const klicks = s.klicks.splice(0, MAX_KLICKS);
    const suche = [...s.suche].slice(0, 10).map(([begriff, treffer]) => ({ begriff, treffer }));
    s.suche.clear();
    const werkzeug = s.werkzeug.splice(0, 30);
    const jsfehler = s.jsfehler.splice(0, 5);
    const extra = {
      formular: formular.length ? formular : undefined,
      suche: suche.length ? suche : undefined,
      werkzeug: werkzeug.length ? werkzeug : undefined,
      jsfehler: jsfehler.length ? jsfehler : undefined,
    };
    if (s.gesendet) {
      // follow-up after returning to the tab: only new clicks, form steps, searches, tool steps and errors count
      if (!klicks.length && !formular.length && !suche.length && !werkzeug.length && !jsfehler.length) return null;
      return { pfad: s.pfad, klicks, scroll: 0, folge: true, ...extra };
    }
    s.gesendet = true;
    return {
      ...extra,
      nicht_gefunden: s.nichtGefunden,
      pfad: s.pfad,
      klicks,
      scroll: s.scroll,
      kanal: s.kanal,
      dauer: Math.min(1800, Math.round(s.dauer)),
      hoehe: Math.round(s.hoehe),
      vh: Math.round(s.vh),
      version: s.abschnitte.length ? layoutVersion(s.abschnitte.map((a) => a.id)) : undefined,
      abschnitte: s.abschnitte.length ? s.abschnitte.map(({ id, titel, von, bis, sek }) => ({ id, titel, von, bis: Math.max(bis, von), sek })) : undefined,
      ausstieg: { art: s.ausstieg ?? "schliessen", abschnitt: s.aktuellerAbschnitt },
    };
  };

  const abschliessen = (beacon: boolean) => {
    const s = seite.current;
    if (!s) return;
    const p = payload(s);
    if (p) senden(p, beacon);
  };

  // Start a page view per path; send the previous one on in-site navigation.
  useEffect(() => {
    if (!erlaubt) return;
    if (new URLSearchParams(location.search).has("heatmap")) return;
    const pfad = heatmapPfad(pathname);
    const vorher = seite.current;
    if (vorher && vorher.adresse === pfad) return;
    if (vorher) {
      vorher.ausstieg ??= "intern";
      abschliessen(false);
    }
    const kanal = ersteSeite.current ? kanalErmitteln() : "Intern";
    ersteSeite.current = false;
    seite.current = pfad ? neueSeite(pfad, kanal) : null;
    if (seite.current) pruefe404(seite.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, erlaubt]);

  // Listeners for the whole lifetime (they read the current page view from the ref).
  useEffect(() => {
    if (!erlaubt) return;
    if (new URLSearchParams(location.search).has("heatmap")) return;

    const aktiv = () => {
      if (seite.current) seite.current.letzteAktivitaet = Date.now();
    };

    const tick = window.setInterval(() => {
      const s = seite.current;
      if (!s) return;
      const istAktiv = document.visibilityState === "visible" && Date.now() - s.letzteAktivitaet < INAKTIV_MS;
      if (istAktiv) s.dauer += 1;
      pruefe404(s);
      messen(s, istAktiv);
    }, 1000);

    let scrollGeplant = false;
    const onScroll = () => {
      aktiv();
      if (scrollGeplant) return;
      scrollGeplant = true;
      requestAnimationFrame(() => {
        scrollGeplant = false;
        const s = seite.current;
        if (s && s.hoehe) s.scroll = Math.max(s.scroll, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / Math.max(s.hoehe, document.documentElement.scrollHeight)) * 100)));
      });
    };

    const onClick = (ev: MouseEvent) => {
      aktiv();
      const s = seite.current;
      if (!s || ev.button !== 0) return;
      const k = klickDaten(ev, s.hoehe || document.documentElement.scrollHeight);
      if (!k) return;
      // rage click: the third click within one second in the same spot
      const jetzt = Date.now();
      s.wut = s.wut.filter((w) => jetzt - w.t < 1000 && Math.hypot(w.x - ev.clientX, w.y - ev.clientY) < 30);
      s.wut.push({ x: ev.clientX, y: ev.clientY, t: jetzt });
      const { ausstieg, ...klick } = k;
      if (s.wut.length >= 3) klick.wut = true;
      if (ausstieg && ausstieg !== "intern") s.ausstieg = ausstieg;
      else if (ausstieg === "intern") s.ausstieg = "intern";
      s.klicks.push(klick);
      if (s.klicks.length >= MAX_KLICKS) abschliessen(false);
    };

    const formStand = (form: HTMLFormElement) => {
      const s = seite.current;
      const id = formularId(form);
      if (!s || !id) return null;
      let f = s.formulare.get(id);
      if (!f) {
        f = { gestartet: false, abgesendet: false, anfrage: false, felder: new Set(), fehler: new Set() };
        s.formulare.set(id, f);
      }
      f.anfrage ||= istAnfrageFormular(form);
      return { s, id, f };
    };

    const onFocus = (ev: FocusEvent) => {
      const el = ev.target;
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) || !el.form) return;
      if (el instanceof HTMLInputElement && ["hidden", "submit", "button"].includes(el.type)) return;
      const st = formStand(el.form);
      if (!st) return;
      const { s, id, f } = st;
      const feld = feldId(el);
      if (!f.gestartet) {
        f.gestartet = true;
        s.formular.push({ formular: id, feld, ereignis: "start" });
      }
      f.letztesFeld = feld ?? f.letztesFeld;
      if (feld && !f.felder.has(feld)) {
        f.felder.add(feld);
        s.formular.push({ formular: id, feld, ereignis: "fokus" });
      }
    };

    const fehlerMelden = (form: HTMLFormElement, felder: Element[]) => {
      const st = formStand(form);
      if (!st) return;
      for (const el of felder) {
        const feld = feldId(el) ?? "feld";
        if (st.f.fehler.has(feld)) continue;
        st.f.fehler.add(feld);
        st.s.formular.push({ formular: st.id, feld, ereignis: "fehler" });
      }
    };

    const onInvalid = (ev: Event) => {
      const el = ev.target as HTMLInputElement;
      if (el.form) fehlerMelden(el.form, [el]);
    };

    const onSubmit = (ev: SubmitEvent) => {
      const form = ev.target;
      if (!(form instanceof HTMLFormElement)) return;
      const st = formStand(form);
      if (!st || !st.f.anfrage) return;
      // the form libraries validate after the event: look at the result a moment later
      window.setTimeout(() => {
        const ungueltig = form.isConnected ? Array.from(form.querySelectorAll("[aria-invalid=true]")) : [];
        if (ungueltig.length) return fehlerMelden(form, ungueltig);
        // a wizard step sent with Enter (no submit button yet) is not a submission
        if (form.isConnected && !form.querySelector("button[type=submit],input[type=submit]")) return;
        if (st.f.abgesendet) return;
        st.f.abgesendet = true;
        st.s.formular.push({ formular: st.id, feld: st.f.letztesFeld, ereignis: "absenden" });
      }, 500);
    };

    // reports from components (search, tool steps), see lib/analytics/melden
    const werkzeugSchritt = (s: Seite, id: string, schritt: string) => {
      const key = `${id}|${schritt}`;
      if (s.werkzeugGesehen.has(key) || s.werkzeugGesehen.size >= 60) return;
      s.werkzeugGesehen.add(key);
      s.werkzeug.push({ id: id.slice(0, 40), schritt: schritt.slice(0, 40) });
    };
    const onMeldung = (ev: Event) => {
      const s = seite.current;
      const d = (ev as CustomEvent<HeatmapMeldung>).detail;
      if (!s || !d) return;
      if ("suche" in d) {
        s.suche.delete(d.suche.begriff); // newest count, newest last
        if (s.suche.size < 10) s.suche.set(d.suche.begriff, d.suche.treffer);
      } else if ("werkzeug" in d) werkzeugSchritt(s, d.werkzeug.id, d.werkzeug.schritt);
    };
    // calculators: an element with data-werkzeug="<id>" → "start" on the first changed value, "genutzt" after five
    // ("change", not "input": a slider drag is one change, not hundreds)
    const onEingabe = (ev: Event) => {
      const s = seite.current;
      const el = ev.target instanceof Element ? ev.target.closest<HTMLElement>("[data-werkzeug]") : null;
      if (!s || !el?.dataset.werkzeug) return;
      const id = el.dataset.werkzeug;
      const n = (s.eingaben.get(id) ?? 0) + 1;
      s.eingaben.set(id, n);
      if (n === 1) werkzeugSchritt(s, id, "start");
      if (n === 5) werkzeugSchritt(s, id, "genutzt");
    };
    const jsFehler = (text: string | null) => {
      const s = seite.current;
      if (!s || !text || s.jsGesehen.has(text) || s.jsGesehen.size >= 5) return;
      s.jsGesehen.add(text);
      s.jsfehler.push({ meldung: text });
    };
    const onError = (ev: ErrorEvent) => jsFehler(fehlerText(ev.message, ev.filename, ev.lineno));
    const onRejection = (ev: PromiseRejectionEvent) => {
      const r = ev.reason;
      jsFehler(fehlerText(`Unhandled: ${r instanceof Error ? `${r.name}: ${r.message}` : String(r)}`));
    };

    const onHidden = () => {
      if (document.visibilityState === "hidden") abschliessen(true);
    };
    const onPageHide = () => abschliessen(true);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", aktiv, { passive: true });
    window.addEventListener("keydown", aktiv, { passive: true });
    document.addEventListener("click", onClick, { capture: true, passive: true });
    document.addEventListener("focusin", onFocus);
    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener(MELDE_EVENT, onMeldung);
    document.addEventListener("change", onEingabe, true);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener(MELDE_EVENT, onMeldung);
      document.removeEventListener("change", onEingabe, true);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      window.clearInterval(tick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", aktiv);
      window.removeEventListener("keydown", aktiv);
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [erlaubt]);

  return null;
}
