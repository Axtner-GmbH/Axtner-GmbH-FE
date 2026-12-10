"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { anredeOptions, type BadValues, type HeizungValues } from "@/lib/validation/forms";
import { ConsentField, SelectField, TextArea, TextField } from "./fields";

type V = HeizungValues | BadValues;

/** Contact data step shared by both wizards (fields from audit 4.5 / 4.6). */
export function ContactStep({ register, errors, notesLabel }: { register: UseFormRegister<V>; errors: FieldErrors<V>; notesLabel: string }) {
  return (
    <div className="grid gap-5 sm:grid-cols-6">
      <h3 className="text-h3 font-bold sm:col-span-6">Wie erreichen wir Sie?</h3>
      <SelectField label="Anrede" options={anredeOptions} className="sm:col-span-2" {...register("anrede")} />
      <TextField label="Vorname" required autoComplete="given-name" error={errors.vorname?.message} className="sm:col-span-2" {...register("vorname")} />
      <TextField label="Nachname" required autoComplete="family-name" error={errors.nachname?.message} className="sm:col-span-2" {...register("nachname")} />
      <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} className="sm:col-span-3" {...register("email")} />
      <TextField label="Telefonnummer" type="tel" required autoComplete="tel" error={errors.telefon?.message} className="sm:col-span-3" {...register("telefon")} />
      <TextField label="Straße" autoComplete="address-line1" className="sm:col-span-3" {...register("strasse")} />
      <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} className="sm:col-span-1" {...register("plz")} />
      <TextField label="Stadt" autoComplete="address-level2" className="sm:col-span-2" {...register("stadt")} />
      <TextArea label={notesLabel} className="sm:col-span-6" {...register("nachricht")} />
      <div className="sm:col-span-6">
        <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
      </div>
    </div>
  );
}

/** Enter in a text field must go to the next step, not submit the whole wizard. */
export function preventEarlySubmit(isLast: boolean, next: () => void) {
  return (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && !isLast && (e.target as HTMLElement).tagName === "INPUT") {
      e.preventDefault();
      next();
    }
  };
}
