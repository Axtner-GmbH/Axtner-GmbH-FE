"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { categoryLabels, roomLabels, styleLabels } from "@/content/catalog-labels";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import {
  FACETTEN,
  filtere,
  preisStufen,
  SORTIERUNG,
  sortiere,
  trennt,
  zaehle,
  type CardProduct,
  type Facette,
  type Filter,
  type Sortierung,
} from "@/lib/produkte/katalog";
import { cn, formatEuro } from "@/lib/utils";
import { MerklistePille } from "./MerkButton";
import { ProductCard } from "./ProductCard";

const NAME: Record<Facette, { label: string; alle: string }> = {
  category: { label: "Kategorie", alle: "Alle Kategorien" },
  type: { label: "Art", alle: "Alle Arten" },
  brand: { label: "Marke", alle: "Alle Marken" },
  room: { label: "Raum", alle: "Alle Räume" },
  style: { label: "Stil", alle: "Alle Stile" },
};
const wertLabel = (key: Facette, wert: string) =>
  (key === "category" ? (categoryLabels as Record<string, string>) : key === "room" ? (roomLabels as Record<string, string>) : key === "style" ? (styleLabels as Record<string, string>) : {})[wert] ?? wert;

/** Products per step of "Weitere anzeigen" */
const SCHRITT = 24;

type Props = {
  products: CardProduct[];
  /** Category pages put every product in the HTML (hidden beyond the first step), so each one is linked from here. */
  alleVerlinken?: boolean;
};

const feld = "h-12 w-full rounded-chip border border-schiefer bg-keramik px-3 text-base focus:border-ink lg:text-sm";

/**
 * Filterable product list. The filters live in the address (?category=&type=&brand=&maxPrice=&q=&sort=): choosing one
 * adds a history entry, so "Zurück" undoes it, and a filtered list can be shared. Only filters that separate the
 * products are offered, and only values that still lead to a result.
 */
export function ProductBrowser(props: Props) {
  const params = useSearchParams();
  return <Ansicht {...props} params={params.toString()} />;
}

/** The same list without filters, for the static page before the address is known (no layout shift afterwards). */
export function ProductBrowserStatisch(props: Props) {
  return <Ansicht {...props} params="" />;
}

function Ansicht({ products, alleVerlinken = false, params }: Props & { params: string }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const kopf = useRef<HTMLDivElement>(null);
  const liste = useRef<HTMLUListElement>(null);

  const facetten = useMemo(() => FACETTEN.filter((k) => trennt(products, k)), [products]);
  const preise = useMemo(() => preisStufen(products), [products]);
  const { filter, sort } = useMemo(() => {
    const q = new URLSearchParams(params);
    const filter: Filter = { q: q.get("q")?.slice(0, 80) ?? "" };
    // values that fit no product, and filters that are not offered (old links with ?style=), are ignored
    for (const k of facetten) {
      const w = q.get(k);
      if (w && zaehle(products, k).has(w)) filter[k] = w;
    }
    const max = Number(q.get("maxPrice"));
    if (preise.includes(max)) filter.maxPrice = max;
    const s = q.get("sort") ?? "";
    const sort = s in SORTIERUNG && (s !== "preis" || preise.length) ? (s as Sortierung) : undefined;
    return { filter, sort };
  }, [params, products, facetten, preise]);
  const treffer = useMemo(() => sortiere(filtere(products, filter), sort), [products, filter, sort]);

  const aktiv = [
    ...facetten.flatMap((k) => (filter[k] ? [{ key: k as string, label: wertLabel(k, filter[k]) }] : [])),
    ...(filter.maxPrice ? [{ key: "maxPrice", label: `bis ${formatEuro(filter.maxPrice)}` }] : []),
    ...(filter.q ? [{ key: "q", label: `„${filter.q}“` }] : []),
  ];

  /* the list starts again at the first step whenever the filters change */
  const [gezeigt, setGezeigt] = useState({ params, n: SCHRITT });
  const n = gezeigt.params === params ? gezeigt.n : SCHRITT;
  const rest = treffer.length - n;

  /* ── address ── */
  const schreiben = (aendern: (q: URLSearchParams) => void, verlauf: "push" | "replace" = "push") => {
    const q = new URLSearchParams(window.location.search);
    aendern(q);
    const ziel = `${window.location.pathname}${q.size ? `?${q}` : ""}`;
    if (verlauf === "push") window.history.pushState(null, "", ziel);
    else window.history.replaceState(null, "", ziel);
  };
  const setze = (key: string, wert: string) =>
    schreiben((q) => {
      if (wert) q.set(key, wert);
      else q.delete(key);
      if (key === "category") q.delete("type");
    });

  // Search field: typed text is ahead of the address (written after a short pause); changes from outside (back, links) win.
  const [text, setText] = useState(filter.q ?? "");
  const geschrieben = useRef(filter.q ?? "");
  const pause = useRef(0);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    if (q === geschrieben.current) return;
    geschrieben.current = q;
    setText(q);
  }, [params]);
  useEffect(() => () => window.clearTimeout(pause.current), []);
  const suchen = (wert: string, sofort = false) => {
    setText(wert);
    window.clearTimeout(pause.current);
    pause.current = window.setTimeout(
      () => {
        const q = wert.trim().slice(0, 80);
        if (q === geschrieben.current) return;
        geschrieben.current = q;
        schreiben((p) => (q ? p.set("q", q) : p.delete("q")), "replace");
      },
      sofort ? 0 : 250,
    );
  };
  const entfernen = (key: string) => (key === "q" ? suchen("", true) : setze(key, ""));
  const zuruecksetzen = () => {
    window.clearTimeout(pause.current);
    setText("");
    geschrieben.current = "";
    schreiben((q) => ["q", "maxPrice", ...FACETTEN].forEach((k) => q.delete(k)));
  };

  // a hidden page keeps its DOM (Cache Components): never come back to an open filter sheet
  useLayoutEffect(() => {
    const d = dialog.current;
    return () => d?.close();
  }, []);
  const ergebnisseZeigen = () => {
    dialog.current?.close();
    kopf.current?.scrollIntoView({ block: "start" });
  };

  const anzahl = treffer.length === products.length ? `${products.length} Produkte` : `${treffer.length} von ${products.length} Produkten`;

  const felder = (ort: string) => (
    <>
      {facetten.map((k) => {
        // counts follow the other filters, so no choice ends in an empty list
        const zahlen = zaehle(filtere(products, { ...filter, [k]: undefined, ...(k === "category" ? { type: undefined } : {}) }), k);
        const werte = [...zaehle(products, k).keys()]
          .filter((w) => zahlen.has(w) || filter[k] === w)
          .sort((a, b) => wertLabel(k, a).localeCompare(wertLabel(k, b), "de"));
        return (
          <div key={k}>
            <label htmlFor={`${id}${ort}${k}`} className="label">
              {NAME[k].label}
            </label>
            <select id={`${id}${ort}${k}`} value={filter[k] ?? ""} onChange={(e) => setze(k, e.target.value)} className={cn(feld, "mt-1.5", filter[k] && "border-ink font-semibold shadow-[inset_0_0_0_1px_var(--color-ink)]")}>
              <option value="">{NAME[k].alle}</option>
              {werte.map((w) => (
                <option key={w} value={w}>
                  {wertLabel(k, w)} ({zahlen.get(w) ?? 0})
                </option>
              ))}
            </select>
          </div>
        );
      })}
      {preise.length > 0 && (
        <div>
          <label htmlFor={`${id}${ort}preis`} className="label">
            Preis
          </label>
          <select id={`${id}${ort}preis`} value={filter.maxPrice ?? ""} onChange={(e) => setze("maxPrice", e.target.value)} className={cn(feld, "mt-1.5")}>
            <option value="">Alle Preise</option>
            {preise.map((p) => (
              <option key={p} value={p}>
                bis {formatEuro(p)}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-schiefer">Produkte ohne festen Preis werden dann ausgeblendet.</p>
        </div>
      )}
    </>
  );

  return (
    <div data-no-anim data-leitung-aus className="grid gap-x-10 lg:grid-cols-[15rem_1fr]">
      <form role="search" aria-label="Produkte filtern" className="mb-6 space-y-5 lg:sticky lg:top-28 lg:mb-0 lg:self-start" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={`${id}suche`} className="label">
            Suchen
          </label>
          <input
            id={`${id}suche`}
            type="search"
            enterKeyHint="search"
            value={text}
            onChange={(e) => suchen(e.target.value)}
            placeholder="Name, Marke, Artikelnummer"
            className={cn(feld, "mt-1.5")}
          />
        </div>
        <div className="hidden space-y-5 lg:block">{felder("seite")}</div>
      </form>

      <div className="min-w-0">
        <div ref={kopf} className="flex scroll-mt-28 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-fuge pb-4">
          <p className="font-semibold tabular-nums" role="status">
            {anzahl}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-schiefer">Sortieren</span>
            <select value={sort ?? ""} onChange={(e) => setze("sort", e.target.value)} className="h-11 rounded-chip border border-schiefer bg-keramik px-2 text-base lg:text-sm">
              <option value="">Gemischt</option>
              {Object.entries(SORTIERUNG)
                .filter(([k]) => k !== "preis" || preise.length)
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
            </select>
          </label>
        </div>

        {aktiv.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Aktive Filter">
            {aktiv.map((a) => (
              <li key={a.key}>
                <button type="button" onClick={() => entfernen(a.key)} className="inline-flex min-h-11 items-center gap-2 rounded-chip border border-ink bg-kalk px-3 text-sm font-semibold hover:bg-fuge">
                  <span className="sr-only">Filter entfernen: </span>
                  {a.label}
                  <Icon name="close" className="size-4" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={zuruecksetzen} className="min-h-11 px-2 text-sm font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                Alle Filter zurücksetzen
              </button>
            </li>
          </ul>
        )}

        {treffer.length > 0 ? (
          <ul ref={liste} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
            {(alleVerlinken ? treffer : treffer.slice(0, n)).map((p, i) => (
              <li key={p.slug} hidden={i >= n}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 max-w-xl">
            <p className="text-h3 font-bold">Dazu haben wir hier kein Produkt.</p>
            <p className="mt-3 text-schiefer">
              Entfernen Sie einen Filter oder suchen Sie nach Marke oder Produktart, zum Beispiel „Geberit“ oder „Spiegel“. Der Katalog zeigt nur eine Auswahl: Fragen Sie uns gern nach anderen Modellen.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="button" onClick={zuruecksetzen} className={buttonClass("dark")}>
                Alle Filter zurücksetzen
              </button>
              <Link href="/kontakt#anfrage" className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4">
                Modell anfragen
              </Link>
            </div>
          </div>
        )}

        {rest > 0 && (
          <div className="mt-12 text-center">
            <p className="mb-4 text-sm tabular-nums text-schiefer">
              {n} von {treffer.length} Produkten angezeigt
            </p>
            <button
              type="button"
              className={buttonClass("outline")}
              onClick={() => {
                setGezeigt({ params, n: n + SCHRITT });
                // keyboard and screen reader users continue at the first new product
                requestAnimationFrame(() => liste.current?.children[n]?.querySelector("a")?.focus({ preventScroll: true }));
              }}
            >
              {Math.min(rest, SCHRITT)} weitere anzeigen
            </button>
          </div>
        )}

        <MerklistePille>
          {facetten.length + preise.length > 0 && (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
              className="inline-flex min-h-11 items-center gap-2 px-4 font-semibold focus-visible:-outline-offset-4 focus-visible:outline-keramik lg:hidden"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="M3 7h10M19 7h2M3 17h4M13 17h8" />
                <circle cx="16" cy="7" r="2.5" />
                <circle cx="10" cy="17" r="2.5" />
              </svg>
              Filter{aktiv.length > 0 && <span className="tabular-nums"> ({aktiv.length})</span>}
            </button>
          )}
        </MerklistePille>
      </div>

      {/* phones and tablets: filters in a sheet at the bottom edge, within reach of the thumb */}
      <dialog
        ref={dialog}
        aria-labelledby={`${id}titel`}
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-float bg-keramik text-ink shadow-3 backdrop:bg-ink/55 lg:hidden"
      >
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between">
            <h2 id={`${id}titel`} className="text-h3 font-bold">
              Filter
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Filter schließen" className="-mr-2 grid size-11 place-items-center">
              <Icon name="close" />
            </button>
          </div>
          <div className="mt-4 space-y-4">{felder("blatt")}</div>
        </div>
        <div className="sticky bottom-0 mt-6 flex items-center gap-3 border-t border-fuge bg-keramik px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          {aktiv.length > 0 && (
            <button type="button" onClick={zuruecksetzen} className="min-h-12 shrink-0 px-2 text-sm font-semibold text-wasser underline underline-offset-4">
              Zurücksetzen
            </button>
          )}
          <button type="button" onClick={ergebnisseZeigen} className={buttonClass("dark", "min-h-12 flex-1")}>
            {treffer.length === 1 ? "1 Produkt anzeigen" : `${treffer.length} Produkte anzeigen`}
          </button>
        </div>
      </dialog>
    </div>
  );
}
