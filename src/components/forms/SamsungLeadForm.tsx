"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { samsungSchema, type SamsungValues } from "@/lib/validation/forms";
import { Button } from "@/components/ui/Button";
import { Celebration } from "./Celebration";
import { ConsentField, FormMessage, Honeypot, RequiredNote, TextField } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";

/** 4.3 Samsung Klimaanlage lead form. */
export function SamsungLeadForm() {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<SamsungValues>({ resolver: zodResolver(samsungSchema), defaultValues: { fax: "" } });
  const { submit, pending, error, done } = useLeadSubmit<SamsungValues>("samsung", setError);

  if (done)
    return (
      <Celebration title="Anfrage gesendet!">
        Wir melden uns innerhalb von 24 Stunden mit Ihrem persönlichen Angebot für eine Samsung Split-Klimaanlage.
      </Celebration>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-2" aria-label="Angebot für eine Klimaanlage anfordern">
      <TextField label="Vorname" autoComplete="given-name" {...register("vorname")} />
      <TextField label="Nachname" required autoComplete="family-name" error={errors.nachname?.message} {...register("nachname")} />
      <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Telefon" type="tel" autoComplete="tel" error={errors.telefon?.message} {...register("telefon")} />
      <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} {...register("plz")} />
      <div className="sm:col-span-2">
        <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
      </div>
      <Honeypot {...register("fax")} />
      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
        <RequiredNote />
        <Button type="submit" disabled={pending} arrow>
          {pending ? "Wird gesendet …" : "Senden"}
        </Button>
      </div>
      <div className="sm:col-span-2">
        <FormMessage>{error}</FormMessage>
      </div>
    </form>
  );
}
