"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/lib/search-index";
import { meldeSuche } from "@/lib/analytics/melden";
import { cn } from "@/lib/utils";
import { indexieren, suche, type Indexed } from "./rank";

/**
 * Command palette search (Strg/⌘ + K or "/"): first-party index from /api/search, loaded on first open.
 * Combobox pattern: the input keeps focus, arrow keys move the active option, Enter opens it.
 */

export const SEARCH_EVENT = "axtner:search";
export function openSearch() {
  window.dispatchEvent(new Event(SEARCH_EVENT));
}

/** Start suggestions before anything is typed: the tools people look for most. */
const SUGGEST = ["/leistungen/planungshilfen/3d-planer", "/rechner/waermepumpe-kosten", "/foerderung", "/leistungen/planungshilfen/bad-budgetkalkulator", "/ratgeber", "/kontakt"];

/** Ways out when nothing (or only part of the question) fits. */
const THEMEN = [
  { label: "Bad", href: "/leistungen/bad" },
  { label: "Heizung", href: "/leistungen/heizung" },
  { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
  { label: "Förderung", href: "/foerderung" },
  { label: "Ratgeber", href: "/ratgeber" },
  { label: "Kontakt", href: "/kontakt" },
];

export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<Indexed[] | null>(null);
  const [tel, setTel] = useState<{ phone: string; phoneHref: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const loading = useRef(false);

  useEffect(() => {
    const open = () => {
      const d = dialog.current;
      if (!d || d.open) return;
      d.showModal();
      input.current?.select();
      if (!loading.current) {
        loading.current = true;
        fetch("/api/search")
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then((r: { entries: SearchEntry[]; phone: string; phoneHref: string }) => {
            setFailed(false);
            setTel(r);
            setIndex(indexieren(r.entries));
          })
          .catch(() => {
            loading.current = false;
            setFailed(true);
          });
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener(SEARCH_EVENT, open);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(SEARCH_EVENT, open);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const { items: results, ohne } = useMemo(() => {
    if (!index) return { items: [], ohne: [] };
    if (!query.trim()) return { items: SUGGEST.map((h) => index.find((e) => e.h === h)).filter((e): e is Indexed => !!e), ohne: [] };
    return suche(index, query);
  }, [index, query]);
  // nothing found, or a word of the question is unknown to the site: offer the main topics and the phone
  const hilfe = failed || (!!index && !!query.trim() && (results.length === 0 || ohne.length > 0));
  const current = Math.min(active, Math.max(0, results.length - 1));

  // heatmap (only with consent, see lib/analytics/melden): the settled search term and how many hits it found
  const treffer = query.trim() ? results.length : -1;
  useEffect(() => {
    if (!index || treffer < 0) return;
    const t = window.setTimeout(() => meldeSuche(query, treffer), 1500);
    return () => window.clearTimeout(t);
  }, [index, query, treffer]);

  const go = (e: SearchEntry) => {
    dialog.current?.close();
    router.push(e.h);
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Suche"
      data-noprint
      onClose={() => {
        setQuery("");
        setActive(0);
      }}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close(); // click on the backdrop
      }}
      className="search-dialog m-0 mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-float border border-ink bg-keramik p-0 text-ink shadow-3 backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-fuge px-5">
        <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-schiefer" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l5 5" />
        </svg>
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results.length ? `${listId}-${current}` : undefined}
          aria-autocomplete="list"
          aria-label="Website durchsuchen"
          placeholder="Wonach suchen Sie? Zum Beispiel Wärmepumpe, Förderung, Dusche"
          autoComplete="off"
          enterKeyHint="go"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((current + 1) % Math.max(1, results.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((current - 1 + results.length) % Math.max(1, results.length));
            } else if (e.key === "Enter" && results[current]) {
              e.preventDefault();
              go(results[current]);
            }
          }}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-schiefer [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" onClick={() => dialog.current?.close()} className="rounded-chip border border-fuge px-2 py-1 text-xs font-semibold text-schiefer hover:border-ink hover:text-ink">
          Esc
        </button>
      </div>

      <div className="max-h-[min(60vh,28rem)] overflow-y-auto overscroll-contain p-2">
        {!query.trim() && results.length > 0 && <p className="px-3 pt-2 pb-1 text-xs font-semibold text-schiefer">Häufig gesucht</p>}
        <ul id={listId} role="listbox" aria-label="Suchergebnisse" className={cn(results.length === 0 && "hidden")}>
          {results.map((r, i) => (
            <li
              key={r.h}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === current}
              onMouseMove={() => setActive(i)}
              onClick={() => go(r)}
              className={cn("relative flex cursor-pointer items-baseline gap-3 rounded-card py-2.5 pr-3 pl-4", i === current && "bg-kalk")}
            >
              <span aria-hidden className={cn("absolute inset-y-2 left-0 w-[3px] origin-top bg-wasser transition-transform duration-(--duration-micro)", i === current ? "scale-y-100" : "scale-y-0")} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{r.t}</span>
                <span className="block truncate text-sm text-schiefer">{r.d}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-schiefer">{r.k}</span>
            </li>
          ))}
        </ul>
        <p role="status" className={cn("px-3 pt-4 pb-2 text-sm text-ink-700", !hilfe && (results.length > 0 || (!index && !query)) && "sr-only")}>
          {failed
            ? "Die Suche ist gerade nicht erreichbar. Diese Seiten helfen weiter:"
            : !index
              ? "Suche wird geladen …"
              : results.length === 0
                ? `Zu „${query.trim()}“ gibt es keine Seite. Versuchen Sie ein einzelnes Wort, zum Beispiel „Dusche“, oder wählen Sie ein Thema:`
                : ohne.length > 0
                  ? `Zu „${ohne.join(" ")}“ gibt es keine eigene Seite. Nichts Passendes dabei? Wählen Sie ein Thema:`
                  : `${results.length} Ergebnisse`}
        </p>
        {hilfe && (
          <div className="px-3 pb-3">
            <ul className="flex flex-wrap gap-2">
              {THEMEN.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} onClick={() => dialog.current?.close()} className="inline-flex min-h-11 items-center rounded-chip border border-schiefer/50 px-4 text-sm font-semibold hover:border-ink">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
            {tel && (
              <p className="mt-3 text-sm text-ink-700">
                Oder fragen Sie uns direkt:{" "}
                <a href={tel.phoneHref} className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-signal decoration-2 underline-offset-4">
                  {tel.phone}
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      <p aria-hidden className="hidden items-center gap-4 border-t border-fuge px-5 py-2.5 text-xs text-schiefer sm:flex">
        <span><kbd className="font-sans font-semibold">↑↓</kbd> wählen</span>
        <span><kbd className="font-sans font-semibold">Enter</kbd> öffnen</span>
        <span><kbd className="font-sans font-semibold">Esc</kbd> schließen</span>
      </p>
    </dialog>
  );
}

/** Header trigger. On wide screens it shows the shortcut. */
export function SearchButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openSearch} aria-label="Suche öffnen" aria-keyshortcuts="Control+K" className={cn("group/s flex shrink-0 items-center gap-2 rounded-chip p-2 text-sm font-semibold", className)}>
      <svg viewBox="0 0 24 24" className="size-5 transition-transform duration-(--duration-short) ease-(--ease-snap) group-hover/s:scale-110" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l5 5" />
      </svg>
      <kbd aria-hidden className="hidden whitespace-nowrap rounded-chip border border-current/30 px-1.5 py-0.5 font-sans text-[0.7rem] opacity-70 xl:inline">
        Strg K
      </kbd>
    </button>
  );
}
