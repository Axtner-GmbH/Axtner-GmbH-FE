"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useState } from "react";
import { Controller, useForm, useWatch, type FieldErrors, type UseFormRegister } from "react-hook-form";
import type { BudgetRule } from "@/lib/data/types";
import { badSchema, badSteps, type BadValues, type HeizungValues } from "@/lib/validation/forms";
import { Counter } from "@/components/motion/Counter";
import { formatEuro } from "@/lib/utils";
import { spring } from "@/lib/motion/tokens";
import { Celebration } from "./Celebration";
import { ContactStep, preventEarlySubmit } from "./ContactStep";
import { ChoiceCards, FormMessage, Honeypot } from "./fields";
import { useLeadSubmit } from "./useLeadSubmit";
import { WizardShell } from "./WizardShell";

const questionKeys = ["eigentum", "vorhaben", "anzahl", "budget", "groesse", "zeitraum"] as const;
const contactKeys: (keyof BadValues)[] = ["vorname", "nachname", "email", "telefon", "plz", "datenschutz"];

const standardFromBudget = { "bis-10000": "basis", "10000-20000": "komfort", "ueber-20000": "premium" } as const;
const standardLabel = { basis: "Basis", komfort: "Komfort", premium: "Premium" };

/** Price range from the Budget Rule matrix (size × standard × scope). Several bathrooms ≈ ×1.8. */
export function estimate(rules: BudgetRule[], v: Partial<BadValues>) {
  if (!v.groesse || !v.budget || !v.vorhaben) return null;
  const standard = standardFromBudget[v.budget];
  const rule = rules.find((r) => r.size === v.groesse && r.standard === standard && r.scope === v.vorhaben);
  if (!rule) return null;
  const factor = v.anzahl === "mehrere" ? 1.8 : 1;
  const round = (n: number) => Math.round((n * factor) / 500) * 500;
  return { min: round(rule.min), max: round(rule.max), standard: standardLabel[standard] };
}

/** 4.6 Bad-Budgetkalkulator – now really shows an estimated price range before the contact step (finding 14). */
export function BadBudgetWizard({ rules }: { rules: BudgetRule[] }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const { register, control, handleSubmit, trigger, setError, formState: { errors } } = useForm<BadValues>({
    resolver: zodResolver(badSchema),
    defaultValues: { anrede: "", fax: "" },
  });
  const values = useWatch({ control });
  const { submit, pending, error, done } = useLeadSubmit<BadValues>("bad-assistent", setError);
  const resultStep = questionKeys.length;
  const total = questionKeys.length + 2;
  const isLast = step === total - 1;
  const range = estimate(rules, values);

  if (done)
    return (
      <Celebration title="Badanfrage gesendet!">
        Vielen Dank. Wir melden uns, um Ihr Bad und den Preisrahmen gemeinsam zu konkretisieren.
      </Celebration>
    );

  const go = (d: 1 | -1) => {
    setDir(d);
    setStep((s) => s + d);
  };
  const next = async () => {
    if (step === resultStep) return go(1);
    const keys = step < questionKeys.length ? [questionKeys[step]] : contactKeys;
    if (await trigger(keys)) go(1);
  };

  return (
    <form onSubmit={handleSubmit(submit)} onKeyDown={preventEarlySubmit(isLast, next)} noValidate aria-label="Bad-Budgetkalkulator">
      <WizardShell
        step={step}
        total={total}
        direction={dir}
        onBack={() => go(-1)}
        onNext={next}
        isLast={isLast}
        pending={pending}
        labels={{ next: step === resultStep ? "Unverbindlich anfragen" : undefined }}
      >
        {step < questionKeys.length && (
          <Controller
            key={questionKeys[step]}
            control={control}
            name={questionKeys[step]}
            render={({ field }) => {
              const s = badSteps[questionKeys[step]];
              return (
                <ChoiceCards
                  legend={s.question}
                  name={field.name}
                  options={s.options}
                  value={field.value as string | undefined}
                  columns={s.options.length === 3 ? 3 : 2}
                  onChange={(v) => {
                    field.onChange(v);
                    setTimeout(() => go(1), 380);
                  }}
                  error={errors[questionKeys[step]]?.message}
                />
              );
            }}
          />
        )}
        {step === resultStep && (
          <div aria-live="polite">
            <h3 className="text-h3 font-bold">Ihr geschätzter Preisrahmen</h3>
            {range ? (
              <>
                <motion.p
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={spring}
                  className="mt-6 text-[clamp(2.2rem,1.4rem+3.5vw,4.2rem)] leading-none text-ink figure"
                >
                  <Counter value={range.min} from={0} suffix=" €" /> – <Counter value={range.max} from={0} suffix=" €" />
                </motion.p>
                <p className="mt-4 text-schiefer">
                  Ausstattung „{range.standard}“, {values.vorhaben === "neubau" ? "Neubau" : "Sanierung"},{" "}
                  {values.anzahl === "mehrere" ? "für ca. zwei Bäder" : "für ein Bad"}. Inklusive Montage, unverbindliche Schätzung (brutto).
                </p>
                <p className="mt-6 rounded-card border-l-4 border-eiche bg-kalk p-4 text-sm text-ink-700">
                  Den genauen Preis ermitteln wir nach einem Termin vor Ort. Senden Sie uns Ihre Anfrage – wir melden uns mit einem
                  konkreten Angebot zwischen {formatEuro(range.min)} und {formatEuro(range.max)}.
                </p>
              </>
            ) : (
              <p className="mt-6 text-schiefer">Für diese Kombination erstellen wir Ihnen gerne ein individuelles Angebot.</p>
            )}
          </div>
        )}
        {step === total - 1 && (
          <ContactStep
            register={register as unknown as UseFormRegister<HeizungValues | BadValues>}
            errors={errors as FieldErrors<HeizungValues | BadValues>}
            notesLabel="Anmerkungen"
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
