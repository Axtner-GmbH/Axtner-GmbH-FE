"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { anredeOptions, contactSchema, type ContactValues } from "@/lib/validation/forms";
import { Button } from "@/components/ui/Button";
import { Celebration } from "./Celebration";
import { ConsentField, FormMessage, Honeypot, RequiredNote, SelectField, TextArea, TextField } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";

/** 4.1 Kontakt and 4.2 Wartung & Service – identical fields; Wartung now has the consent checkbox (finding 2). */
export function ContactForm({ source }: { source: "kontakt" | "wartung" }) {
  const { register, handleSubmit, setError, setValue, formState: { errors } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { anrede: "", fax: "" },
  });
  const { submit, pending, error, done } = useLeadSubmit<ContactValues>(source, setError);

  // Prefill from links like /kontakt?betreff=Angebot… (product pages). Read after mount: keeps the page static.
  useEffect(() => {
    const betreff = new URLSearchParams(window.location.search).get("betreff");
    if (betreff) setValue("betreff", betreff.slice(0, 200));
  }, [setValue]);

  if (done)
    return (
      <Celebration title="Vielen Dank!">
        Ihre Nachricht ist bei uns angekommen. Wir melden uns so schnell wie möglich bei Ihnen.
      </Celebration>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-6" aria-label={source === "wartung" ? "Wartung und Service anfragen" : "Kontaktformular"}>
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
      <TextArea label="Nachricht" className="sm:col-span-6" {...register("nachricht")} />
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
