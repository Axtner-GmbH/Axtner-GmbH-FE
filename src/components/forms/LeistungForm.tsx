"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type UseFormSetError } from "react-hook-form";
import { leistungSchema, type ContactValues, type LeistungValues } from "@/lib/validation/forms";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { Danke } from "./Danke";
import { ConsentField, FieldError, FormMessage, Honeypot, RequiredNote, TextArea, TextField } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";

export type AnfrageFrage = { id: string; label: string; options: string[]; required?: boolean };

/**
 * Service enquiry (#anfrage): first the page's own short questions as tap chips (what the trade needs to know),
 * then the contact details. Sent as lead source "leistung" with the topic and the answers.
 * source="wartung": the form "Wartung & Service" (own DocType in Frappe, fields of the contact form). It also asks for the
 * street, because the visit takes place there; topic and answers go into subject and message.
 */
export function LeistungForm({ source = "leistung", thema, fragen, submit: submitLabel, accent }: { source?: "leistung" | "wartung"; thema: string; fragen: AnfrageFrage[]; submit: string; accent: string }) {
  const [antworten, setAntworten] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LeistungValues>({ resolver: zodResolver(leistungSchema), defaultValues: { thema, fax: "" } });
  const [adresse, setAdresse] = useState({ strasse: "", hausnummer: "" });
  const { submit, pending, error, done } = useLeadSubmit<LeistungValues | ContactValues>(source, setError as UseFormSetError<LeistungValues | ContactValues>);

  if (done)
    return (
      <Danke title="Vielen Dank!">
        Ihre Anfrage zum Thema „{thema}“ ist bei uns angekommen. Wir melden uns so schnell wie möglich bei Ihnen.
      </Danke>
    );

  /** Marks required questions without an answer, so they show together with the open contact fields. */
  const offeneFragen = () => {
    const open = fragen.filter((f) => f.required && !antworten[f.id]).map((f) => f.id);
    setMissing(open);
    return open;
  };

  const onValid = (values: LeistungValues) => {
    const open = offeneFragen();
    if (open.length) {
      document.getElementById(`frage-${open[0]}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    // the answers go with their question text, so the lead reads well without the page
    const lesbar = Object.fromEntries(fragen.filter((f) => antworten[f.id]).map((f) => [f.label, antworten[f.id]]));
    if (source === "wartung") {
      const { vorname, nachname, email, telefon, plz, ort, nachricht, rueckmeldung, datenschutz, fax } = values;
      const zeilen = Object.entries(lesbar).map(([frage, antwort]) => `${frage} ${antwort}`);
      if (rueckmeldung) zeilen.push(`Rückmeldung per: ${rueckmeldung}`);
      const betreff = [thema, ...Object.values(lesbar)].join(", ").slice(0, 200);
      submit({ ...adresse, vorname, nachname, email, telefon, plz, ort, datenschutz, fax, betreff, nachricht: [zeilen.join("\n"), nachricht].filter(Boolean).join("\n\n").slice(0, 5000) });
      return;
    }
    submit({ ...values, thema, antworten: lesbar });
  };

  return (
    <form onSubmit={handleSubmit(onValid, offeneFragen)} noValidate className="grid gap-8" aria-label={`Anfrage: ${thema}`}>
      {fragen.map((f) => {
        const fehlt = missing.includes(f.id);
        return (
          <fieldset key={f.id} id={`frage-${f.id}`} aria-describedby={fehlt ? `frage-${f.id}-e` : undefined} className="scroll-mt-32">
            <legend className="mb-3 font-semibold">
              {f.label}
              {f.required && <span aria-hidden> *</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {f.options.map((o) => {
                const on = antworten[f.id] === o;
                return (
                  <label
                    key={o}
                    className={cn(
                      "relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
                      on ? cn("border-ink text-keramik", "bg-ink") : "border-schiefer/40 bg-keramik hover:border-ink",
                    )}
                  >
                    <input
                      type="radio"
                      name={f.id}
                      value={o}
                      checked={on}
                      onChange={() => {
                        setAntworten((a) => ({ ...a, [f.id]: o }));
                        setMissing((m) => m.filter((x) => x !== f.id));
                      }}
                      className="sr-only"
                    />
                    {on && <span aria-hidden className={cn("mr-2 size-2 rounded-full", accent)} />}
                    {o}
                  </label>
                );
              })}
            </div>
            <FieldError id={`frage-${f.id}-e`} message={fehlt ? "Bitte wählen Sie eine Antwort." : undefined} />
          </fieldset>
        );
      })}

      <div className="grid grid-cols-6 gap-x-3 gap-y-4 border-t border-fuge pt-8 sm:gap-5">
        <TextField label="Vorname" required autoComplete="given-name" error={errors.vorname?.message} className="col-span-3" {...register("vorname")} />
        <TextField label="Nachname" required autoComplete="family-name" error={errors.nachname?.message} className="col-span-3" {...register("nachname")} />
        <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} className="col-span-6 sm:col-span-3" {...register("email")} />
        <TextField label="Telefon" type="tel" autoComplete="tel" error={errors.telefon?.message} className="col-span-6 sm:col-span-3" {...register("telefon")} />
        {source === "wartung" && (
          <>
            <TextField label="Straße" autoComplete="address-line1" value={adresse.strasse} onChange={(e) => setAdresse((a) => ({ ...a, strasse: e.target.value }))} className="col-span-4" />
            <TextField label="Hausnr." value={adresse.hausnummer} onChange={(e) => setAdresse((a) => ({ ...a, hausnummer: e.target.value }))} className="col-span-2" />
          </>
        )}
        <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} className="col-span-2" {...register("plz")} />
        <TextField label="Ort" autoComplete="address-level2" className="col-span-4" {...register("ort")} />
        <TextArea label="Was sollten wir noch wissen?" className="col-span-6" {...register("nachricht")} />
        <fieldset className="col-span-6">
          <legend className="mb-3 font-semibold">Wie sollen wir uns melden?</legend>
          <div className="flex flex-wrap gap-2">
            {(["E-Mail", "Rückruf vormittags", "Rückruf nachmittags"] as const).map((o) => (
              <label
                key={o}
                className="relative inline-flex min-h-11 cursor-pointer items-center rounded-full border border-schiefer/40 bg-keramik px-4 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-keramik has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal"
              >
                <input type="radio" value={o} className="sr-only" {...register("rueckmeldung")} />
                {o}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="col-span-6">
          <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
        </div>
        <Honeypot {...register("fax")} />
        <div className="flex flex-wrap items-center justify-between gap-4 col-span-6">
          <RequiredNote />
          <Button type="submit" disabled={pending} arrow>
            {pending ? "Wird gesendet …" : submitLabel}
          </Button>
        </div>
        <p className="text-sm text-schiefer col-span-6">Unverbindlich. Ihre Daten nutzen wir nur für Ihre Anfrage.</p>
        <div className="col-span-6">
          <FormMessage>{error}</FormMessage>
        </div>
      </div>
    </form>
  );
}
