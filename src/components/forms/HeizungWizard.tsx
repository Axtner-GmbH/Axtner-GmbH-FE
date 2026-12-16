"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, type UseFormRegister, type FieldErrors } from "react-hook-form";
import { heizungSchema, heizungSteps, type BadValues, type HeizungValues } from "@/lib/validation/forms";
import { Celebration } from "./Celebration";
import { ContactStep, preventEarlySubmit } from "./ContactStep";
import { ChoiceCards, FormMessage, Honeypot } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";
import { meldeWerkzeug } from "@/lib/analytics/melden";
import { WizardShell } from "./WizardShell";

const questionKeys = ["eigentum", "gebaeudetyp", "zeitraum"] as const;
const contactKeys: (keyof HeizungValues)[] = ["vorname", "nachname", "email", "telefon", "plz", "datenschutz"];

/** 4.5 Heizungsanfrage-Assistent – each answer reveals the next question. */
export function HeizungWizard() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const { register, control, handleSubmit, trigger, setError, formState: { errors } } = useForm<HeizungValues>({
    resolver: zodResolver(heizungSchema),
    defaultValues: { anrede: "", fax: "" },
  });
  const { submit, pending, error, done } = useLeadSubmit<HeizungValues>("heizung-assistent", setError);
  const total = questionKeys.length + 1;
  const isLast = step === total - 1;

  if (done)
    return (
      <Celebration title="Heizungsanfrage gesendet!">
        Vielen Dank. Wir prüfen Ihre Angaben und melden uns mit einem Terminvorschlag für die Beratung vor Ort.
      </Celebration>
    );

  const go = (d: 1 | -1) => {
    setDir(d);
    setStep((s) => s + d);
    meldeWerkzeug("heizungsassistent", `schritt-${step + d + 1}`);
  };
  const next = async () => {
    const keys = step < questionKeys.length ? [questionKeys[step]] : contactKeys;
    if (await trigger(keys)) go(1);
  };

  return (
    <form onSubmit={handleSubmit(submit)} onKeyDown={preventEarlySubmit(isLast, next)} noValidate aria-label="Heizungsanfrage-Assistent">
      <WizardShell step={step} total={total} direction={dir} onBack={() => go(-1)} onNext={next} isLast={isLast} pending={pending} danach={["Ihre Kontaktdaten"]} labels={{ submit: "Heizung anfragen" }}>
        {step < questionKeys.length ? (
          <Controller
            key={questionKeys[step]}
            control={control}
            name={questionKeys[step]}
            render={({ field }) => {
              const s = heizungSteps[questionKeys[step]];
              return (
                <ChoiceCards
                  legend={s.question}
                  name={field.name}
                  options={s.options}
                  value={field.value as string | undefined}
                  columns={s.options.length > 3 ? 2 : (s.options.length as 2 | 3)}
                  onChange={(v) => {
                    field.onChange(v);
                    setTimeout(() => go(1), 380);
                  }}
                  error={errors[questionKeys[step]]?.message}
                />
              );
            }}
          />
        ) : (
          <ContactStep
            register={register as unknown as UseFormRegister<HeizungValues | BadValues>}
            errors={errors as FieldErrors<HeizungValues | BadValues>}
            notesLabel="Ihre Wünsche"
          />
        )}
      </WizardShell>
      <Honeypot {...register("fax")} />
      <div className="mt-4">
        <FormMessage>{error}</FormMessage>
      </div>
    </form>
  );
}
