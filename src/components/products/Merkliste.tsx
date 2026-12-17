"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { buttonClass, LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { MERKLISTE_ANFRAGE, type MerkEintrag } from "@/lib/produkte/merkeintrag";
import { merken, merklisteLeeren, merklisteSetzen, useMerkliste } from "@/lib/produkte/merkliste";

const nichts = () => () => {};

/** The enquiry list: check, remove, send. `leer` is shown while nothing is on it. */
export function Merkliste({ leer }: { leer: ReactNode }) {
  const liste = useMerkliste();
  // the list lives in the browser: show neither "empty" nor products before it has been read
  const bereit = useSyncExternalStore(nichts, () => true, () => false);
  const [vorher, setVorher] = useState<{ liste: MerkEintrag[]; text: string } | null>(null);

  const rueckgaengig = (
    <p role="status" className="mt-6 flex flex-wrap items-center gap-x-4 text-sm empty:hidden">
      {vorher && (
        <>
          <span>{vorher.text}</span>
          <button
            type="button"
            onClick={() => {
              merklisteSetzen(vorher.liste);
              setVorher(null);
            }}
            className="min-h-11 font-semibold text-wasser underline underline-offset-4"
          >
            Rückgängig machen
          </button>
        </>
      )}
    </p>
  );

  if (!bereit) return <div className="min-h-80" aria-busy="true" />;

  if (!liste.length)
    return (
      <>
        <p className="measure mt-5 text-lg text-schiefer">
          Noch ist nichts gemerkt. Öffnen Sie eine Kategorie und tippen Sie bei einem Produkt auf das Lesezeichen. Hier sammeln Sie alles für eine gemeinsame Anfrage.
        </p>
        {rueckgaengig}
        <div className="mt-8">{leer}</div>
      </>
    );

  return (
    <div className="mt-5 grid gap-x-16 gap-y-10 lg:grid-cols-[1.7fr_1fr]" data-no-anim>
      <div className="min-w-0">
        <p className="measure text-lg text-schiefer">
          {liste.length === 1 ? "Ein Produkt liegt bereit." : `${liste.length} Produkte liegen bereit.`} Die Liste ist nur in diesem Browser gespeichert, bis Sie sie senden oder leeren.
        </p>
        {rueckgaengig}
        <ul className="mt-6 divide-y divide-fuge border-y border-fuge">
          {liste.map((e) => (
            <li key={e.slug} className="flex items-center gap-4 py-4 sm:gap-6">
              <span className="relative size-20 shrink-0 overflow-hidden rounded-card border border-fuge bg-white sm:size-24">
                {e.bild && <Image src={e.bild} alt="" fill sizes="96px" className="object-contain p-1" />}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold leading-snug">
                  <Link href={`/produkte/${e.slug}`} className="underline-offset-4 hover:underline">
                    {e.name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-schiefer [overflow-wrap:anywhere]">
                  {e.marke}
                  {e.farbe && `, ${e.farbe}`}
                </p>
                {e.nummer && <p className="text-sm tabular-nums text-schiefer hyphens-none [overflow-wrap:anywhere]">Artikelnummer {e.nummer}</p>}
              </div>
              <button
                type="button"
                aria-label={`${e.name} entfernen`}
                title="Entfernen"
                onClick={() => {
                  setVorher({ liste, text: `${e.name} entfernt.` });
                  merken(e);
                }}
                className="grid size-11 shrink-0 place-items-center rounded-card text-schiefer hover:bg-kalk hover:text-ink"
              >
                <Icon name="close" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <Link href="/produkte" className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4">
            Weitere Produkte ansehen
          </Link>
          <button
            type="button"
            onClick={() => {
              setVorher({ liste, text: "Merkliste geleert." });
              merklisteLeeren();
            }}
            className="min-h-11 text-sm font-semibold text-schiefer underline underline-offset-4 hover:text-ink"
          >
            Merkliste leeren
          </button>
        </div>
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-card bg-kalk p-6 sm:p-8">
          <h2 className="text-h3 font-bold">Angebot für diese Auswahl</h2>
          <p className="mt-3 text-schiefer">Im nächsten Schritt stehen die Produkte schon in Ihrer Nachricht. Sie ergänzen Ihre Kontaktdaten und können alles noch ändern.</p>
          <LinkButton href={MERKLISTE_ANFRAGE} className="mt-6 w-full" magnetic={false}>
            Anfrage senden
          </LinkButton>
          <Link href="/leistungen/planungshilfen/3d-planer" className={buttonClass("ghost", "mt-3")}>
            Erst im 3D-Planer ausprobieren
          </Link>
        </div>
      </div>
    </div>
  );
}
