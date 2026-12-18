"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { eintragSchema, type MerkEintrag } from "./merkeintrag";

/**
 * Merkliste: the visitor's enquiry list. Kept only in this browser (localStorage) until the visitor sends it with the
 * contact form or empties it. Each entry is a small copy of the product, so the contact page needs no catalogue.
 * Everything read back (storage or URL) is validated: both can be edited by anyone.
 */

const KEY = "axtner-merkliste";
const MAX = 30;

const LEER: MerkEintrag[] = [];
let liste = LEER;
let gelesen = false;
const hoerer = new Set<() => void>();

function lesen(): MerkEintrag[] {
  try {
    const roh: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const items = z.object({ v: z.literal(1), items: z.array(z.unknown()) }).safeParse(roh);
    if (!items.success) return LEER;
    // a broken entry is dropped, the rest stays
    const gut = items.data.items.flatMap((i) => eintragSchema.safeParse(i).data ?? []);
    const einmal = [...new Map(gut.map((e) => [e.slug, e])).values()].slice(0, MAX);
    return einmal.length ? einmal : LEER;
  } catch {
    return LEER;
  }
}

export function getMerkliste() {
  if (!gelesen && typeof window !== "undefined") {
    liste = lesen();
    gelesen = true;
  }
  return liste;
}

function setzen(neu: MerkEintrag[]) {
  liste = neu.length ? neu : LEER;
  gelesen = true;
  try {
    if (neu.length) localStorage.setItem(KEY, JSON.stringify({ v: 1, items: neu }));
    else localStorage.removeItem(KEY);
  } catch {
    // storage blocked or full: the list still works until the page is closed
  }
  hoerer.forEach((h) => h());
}

/** Adds or removes a product. false = the list is full. */
export function merken(e: MerkEintrag) {
  const alt = getMerkliste();
  if (alt.some((x) => x.slug === e.slug)) setzen(alt.filter((x) => x.slug !== e.slug));
  else if (alt.length >= MAX) return false;
  else setzen([...alt, e]);
  return true;
}
export const MERKLISTE_MAX = MAX;
export const merklisteSetzen = setzen;
export const merklisteLeeren = () => setzen(LEER);

function abonnieren(h: () => void) {
  hoerer.add(h);
  const andererTab = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    liste = lesen();
    h();
  };
  window.addEventListener("storage", andererTab);
  return () => {
    hoerer.delete(h);
    window.removeEventListener("storage", andererTab);
  };
}

/** The list as React state; empty during server rendering. */
export const useMerkliste = () => useSyncExternalStore(abonnieren, getMerkliste, () => LEER);

/* ───────── hand-over to the contact form ───────── */

/** Products named in the address of the contact page. */
export function produkteAusAdresse(search: string): MerkEintrag[] {
  const q = new URLSearchParams(search);
  if (q.get("merkliste") === "1") return getMerkliste();
  const einzeln = eintragSchema.safeParse({
    slug: q.get("produkt"),
    name: q.get("name"),
    marke: q.get("marke") ?? "",
    nummer: q.get("nummer") ?? "",
    farbe: q.get("farbe") ?? "",
  });
  return einzeln.success ? [einzeln.data] : LEER;
}
