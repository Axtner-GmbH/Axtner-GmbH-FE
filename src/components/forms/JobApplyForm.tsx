"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { experienceOptions, jobSchema, startOptions, type JobValues } from "@/lib/validation/forms";
import { Celebration } from "./Celebration";
import { ChoiceCards, ConsentField, FormMessage, Honeypot, TextField } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";
import { WizardShell } from "./WizardShell";

const steps: (keyof JobValues)[][] = [
  ["bewerbung_als", "ausbildung_als"],
  ["erfahrung"],
  ["startdatum"],
  ["vorname", "nachname", "email", "telefon", "plz", "datenschutz"],
];

/** 4.4 Job application ("Dein neuer Job") – quick apply in 4 short steps. */
export function JobApplyForm({ jobTitle }: { jobTitle?: string }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const { register, control, handleSubmit, trigger, setError, formState: { errors } } = useForm<JobValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: { bewerbung_als: jobTitle ?? "", fax: "" },
    shouldUnregister: false,
  });
  const { submit, pending, error, done } = useLeadSubmit<JobValues>("jobs", setError);

  if (done)
    return (
      <Celebration title="Bewerbung gesendet!">
        Danke für Ihr Interesse. Wir behandeln Ihre Bewerbung vertraulich und melden uns zeitnah bei Ihnen.
      </Celebration>
    );

  const next = async () => {
    if (await trigger(steps[step])) {
      setDir(1);
      setStep((s) => s + 1);
    }
  };
  const back = () => {
    setDir(-1);
    setStep((s) => s - 1);
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate aria-label="Bewerbung">
      <WizardShell step={step} total={steps.length} direction={dir} onBack={back} onNext={next} isLast={step === steps.length - 1} pending={pending}>
        {step === 0 && (
          <div className="grid gap-5">
            <h3 className="text-h3 font-bold">Wofür bewerben Sie sich?</h3>
            <TextField label="Bewerbung als" required error={errors.bewerbung_als?.message} {...register("bewerbung_als")} />
            <TextField label="Ich habe eine abgeschlossene Ausbildung als" required error={errors.ausbildung_als?.message} {...register("ausbildung_als")} />
          </div>
        )}
        {step === 1 && (
          <Controller
            control={control}
            name="erfahrung"
            render={({ field }) => (
              <ChoiceCards legend="Erfahrung *" name={field.name} options={experienceOptions} value={field.value} onChange={field.onChange} error={errors.erfahrung?.message} />
            )}
          />
        )}
        {step === 2 && (
          <Controller
            control={control}
            name="startdatum"
            render={({ field }) => (
              <ChoiceCards legend="Startdatum *" name={field.name} options={startOptions} value={field.value} onChange={field.onChange} error={errors.startdatum?.message} />
            )}
          />
        )}
        {step === 3 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <h3 className="text-h3 font-bold sm:col-span-2">Wie erreichen wir Sie?</h3>
            <TextField label="Vorname" autoComplete="given-name" {...register("vorname")} />
            <TextField label="Nachname" required autoComplete="family-name" error={errors.nachname?.message} {...register("nachname")} />
            <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} {...register("email")} />
            <TextField label="Telefon" type="tel" autoComplete="tel" error={errors.telefon?.message} {...register("telefon")} />
            <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} {...register("plz")} />
            <div className="sm:col-span-2">
              <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
            </div>
          </div>
        )}
      </WizardShell>
      <Honeypot {...register("fax")} />
      <div className="mt-4">
        <FormMessage>{error}</FormMessage>
      </div>
    </form>
  );
}
