"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { anredeOptions, contactSchema, type ContactValues } from "@/lib/validation/forms";
import { betreffFuer, nachrichtMit, type MerkEintrag } from "@/lib/produkte/merkeintrag";
import { merklisteLeeren, produkteAusAdresse } from "@/lib/produkte/merkliste";
import { Button } from "@/components/ui/Button";
import { Celebration } from "./Celebration";
import { ConsentField, FormMessage, Honeypot, RequiredNote, SelectField, TextArea, TextField } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";

/** 4.1 Kontakt and 4.2 Wartung & Service – identical fields; Wartung now has the consent checkbox (finding 2). */
export function ContactForm({ source }: { source: "kontakt" | "wartung" }) {
  const [runde, setRunde] = useState(0);
  const gesendet = useRef(false);
  // Next.js keeps a page alive after leaving it: whoever comes back after sending gets a fresh form, not the old thank-you
  useLayoutEffect(
    () => () => {
      if (!gesendet.current) return;
      gesendet.current = false;
      setRunde((r) => r + 1);
    },
    [],
  );
  return <Formular key={runde} source={source} onGesendet={() => (gesendet.current = true)} />;
}

/** Brings an element into view below the sticky header and focuses it (Lenis keeps its own scroll position). */
function zeige(el: HTMLElement | null) {
  if (!el) return;
  const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
  const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120);
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });
  el.focus({ preventScroll: true });
}

function Formular({ source, onGesendet }: { source: "kontakt" | "wartung"; onGesendet: () => void }) {
  const { register, handleSubmit, setError, setValue, getValues, formState: { errors } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { anrede: "", fax: "" },
  });
  const { submit, pending, error, done } = useLeadSubmit<ContactValues>(source, setError);

  /** Products handed over by the Merkliste or a product page; they end up as text in "Nachricht" */
  const [produkte, setProdukte] = useState<MerkEintrag[]>([]);
  const ausListe = useRef(false);
  const hinweis = useRef<HTMLParagraphElement>(null);
  const danke = useRef<HTMLDivElement>(null);
  /** Subject written by this form, so it may be brought up to date without touching the visitor's own words */
  const eigenerBetreff = useRef("");

  // Prefill from links: /kontakt?betreff=…, ?produkt=… (product page), ?merkliste=1. Read after mount: keeps the page static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const betreff = q.get("betreff");
    if (betreff) setValue("betreff", betreff.slice(0, 200));
    if (source !== "kontakt") return;
    const neu = produkteAusAdresse(window.location.search);
    ausListe.current = q.get("merkliste") === "1";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- address and storage exist only in the browser, after the static page
    setProdukte(neu);
    if (!neu.length) return;
    // what the visitor typed stays
    if ((getValues("betreff") ?? "") === eigenerBetreff.current) setValue("betreff", (eigenerBetreff.current = betreffFuer(neu)));
    setValue("nachricht", nachrichtMit(neu, getValues("nachricht") ?? ""));
    // after the jump to the top that every page change makes (SmoothScroll)
    const t = window.setTimeout(() => zeige(hinweis.current), 120);
    return () => window.clearTimeout(t);
  }, [source, setValue, getValues]);

  useEffect(() => {
    if (!done) return;
    onGesendet();
    zeige(danke.current); // the long form is gone: without this the visitor would look at the section below
    if (ausListe.current) merklisteLeeren(); // sent: nothing needs to stay on the device
  }, [done, onGesendet]);

  if (done)
    return (
      <div ref={danke} tabIndex={-1} className="outline-none">
        <Celebration title="Vielen Dank!">
          Ihre Nachricht ist bei uns angekommen. Wir melden uns so schnell wie möglich bei Ihnen.
          {produkte.length > 0 && (
            <p className="mt-4">
              <Link href="/produkte" className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4">
                Zurück zu den Produkten
              </Link>
            </p>
          )}
        </Celebration>
      </div>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-6" aria-label={source === "wartung" ? "Wartung und Service anfragen" : "Kontaktformular"}>
      {produkte.length > 0 && (
        <p ref={hinweis} tabIndex={-1} className="rounded-card bg-kalk p-4 text-sm outline-none sm:col-span-6">
          <strong>{produkte.length === 1 ? produkte[0].name : `${produkte.length} Produkte`}</strong> {produkte.length === 1 ? "steht" : "stehen"} schon in Ihrer Nachricht. Sie können den Text unten ändern.
        </p>
      )}
      <SelectField label="Anrede" options={anredeOptions} className="sm:col-span-2" {...register("anrede")} />
      <TextField label="Vorname" required autoComplete="given-name" error={errors.vorname?.message} className="sm:col-span-2" {...register("vorname")} />
      <TextField label="Nachname" required autoComplete="family-name" error={errors.nachname?.message} className="sm:col-span-2" {...register("nachname")} />
      <TextField label="Straße" autoComplete="address-line1" className="sm:col-span-4" {...register("strasse")} />
      <TextField label="Hausnummer" className="sm:col-span-2" {...register("hausnummer")} />
      <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} className="sm:col-span-2" {...register("plz")} />
      <TextField label="Ort" autoComplete="address-level2" className="sm:col-span-4" {...register("ort")} />
      <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} className="sm:col-span-3" {...register("email")} />
      <TextField label="Telefon" type="tel" autoComplete="tel" error={errors.telefon?.message} className="sm:col-span-3" {...register("telefon")} />
      <TextField label="Betreff" className="sm:col-span-6" {...register("betreff")} />
      <TextArea label="Nachricht" rows={produkte.length ? Math.min(14, produkte.length + 6) : 5} error={errors.nachricht?.message} className="sm:col-span-6" {...register("nachricht")} />
      <div className="sm:col-span-6">
        <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
      </div>
      <Honeypot {...register("fax")} />
      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
        <RequiredNote />
        <Button type="submit" disabled={pending} arrow>
          {pending ? "Wird gesendet …" : "Senden"}
        </Button>
      </div>
      <div className="sm:col-span-6">
        <FormMessage>{error}</FormMessage>
      </div>
    </form>
  );
}
