"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, type Path } from "react-hook-form";
import { submitPlan } from "@/app/actions/plan";
import { turnstileErneuern, turnstileToken } from "@/components/forms/SpamSchutz";
import { meldeWerkzeug } from "@/lib/analytics/melden";
import { roomLabels } from "@/content/catalog";
import { areaM2 } from "@/lib/planner/geometry";
import { estimatePlan, usePlanner } from "@/lib/planner/store";
import { plannerContactSchema, type PlannerContactValues } from "@/lib/validation/forms";
import { formatEuro } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { IssueList, usePlanIssues } from "./PlanChecks";
import { Celebration } from "@/components/forms/Celebration";
import { ConsentField, FormMessage, Honeypot, RequiredNote, TextArea, TextField } from "@/components/forms/fields";

/** Step 5: summary + contact. Sends the plan (saved server side) and the contact data as one lead. */
export function KontaktStep() {
  const plan = usePlanner((s) => s.plan)!;
  const catalog = usePlanner((s) => s.catalog);
  const productMap = usePlanner((s) => s.productMap);
  const setShareCode = usePlanner((s) => s.setShareCode);
  const shareCode = usePlanner((s) => s.shareCode);
  const est = estimatePlan(plan, catalog, productMap);
  const issues = usePlanIssues();
  const [accepted, setAccepted] = useState(false);
  const [pending, start] = useTransition();
  const [error, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<PlannerContactValues>({ resolver: zodResolver(plannerContactSchema), defaultValues: { fax: "" } });

  const summary = [
    `${plan.name} (${plan.mode === "bad" ? "Bad" : "Wohnung"})`,
    ...plan.rooms.map((r) => `${r.name || roomLabels[r.type]}: ${areaM2(r)} m²`),
    ...plan.items.map((it) => productMap.get(it.productSlug)?.name ?? it.productSlug),
    ...(issues.length ? ["Noch offen:", ...issues.map((i) => i.text)] : []),
  ].join("\n");

  const onSubmit = (values: PlannerContactValues) => {
    if (issues.length && !accepted) return setErr("Ihre Planung hat noch offene Punkte. Bitte ergänzen Sie diese in der Liste oder bestätigen Sie, dass wir sie gemeinsam klären.");
    start(async () => {
      setErr(null);
      const res = await submitPlan(plan, values, { summary, estimate: est.total, turnstile: turnstileToken(), code: shareCode ?? undefined });
      turnstileErneuern();
      if (!res.ok) {
        setErr(res.message);
        for (const [k, v] of Object.entries(res.fieldErrors ?? {})) if (v?.[0]) setError(k as Path<PlannerContactValues>, { message: v[0] });
        return;
      }
      setShareCode(res.code);
      setDone(res.code);
      meldeWerkzeug("3d-planer", "angefragt");
    });
  };

  if (done)
    return (
      <div className="mx-auto max-w-xl p-8">
        <Celebration title="Vielen Dank für Ihre Planung!">
          Wir sehen uns Ihre Planung an und melden uns mit Rückfragen und einem Terminvorschlag. Ihr Planungscode: <strong>{done}</strong>
        </Celebration>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-5xl gap-10 p-6 lg:grid-cols-[1fr_1.3fr] lg:p-10">
      <div>
        <h2 className="text-h3 font-bold">Ihre Planung</h2>
        <dl className="mt-6 space-y-2 text-sm">
          {plan.rooms.map((r) => (
            <div key={r.id} className="flex justify-between gap-4">
              <dt>{r.name || roomLabels[r.type]}</dt>
              <dd className="font-semibold">{areaM2(r).toLocaleString("de-DE")} m²</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-stone-200 pt-2">
            <dt>Produkte</dt>
            <dd className="font-semibold">{plan.items.length}</dd>
          </div>
        </dl>
        {issues.length > 0 && (
          <div className="mt-8 rounded-card border border-red/40 p-5">
            <h3 className="font-bold">Vor dem Absenden prüfen</h3>
            <p className="mb-4 mt-1 text-sm text-schiefer">Ohne Türen und Fenster können wir Ihre Planung nicht richtig einschätzen.</p>
            <IssueList issues={issues} />
            <label className="mt-5 flex items-start gap-2.5 border-t border-stone-200 pt-4 text-sm font-semibold">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 size-4 accent-[#cb241e]" />
              Trotzdem senden, offene Punkte klären wir gemeinsam
            </label>
          </div>
        )}
        <div className="mt-8 rounded-card border-l-[3px] border-kupfer bg-kalk p-6 text-ink">
          <p className="text-sm text-schiefer">Unverbindliche Schätzung (Produkte + Beläge, ohne Montage)</p>
          <p className="mt-2 text-3xl font-bold">{formatEuro(est.total)}</p>
          <p className="mt-3 text-sm text-schiefer">Beispielpreise. Ihr verbindliches Angebot erstellen wir nach einem Termin vor Ort.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2" aria-label="Planung anfragen">
        <h2 className="text-h3 font-bold sm:col-span-2">Planung anfragen</h2>
        <TextField label="Name" required autoComplete="name" error={errors.name?.message} className="sm:col-span-2" {...register("name")} />
        <TextField label="E-Mail" type="email" required autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField label="Telefon" type="tel" autoComplete="tel" error={errors.telefon?.message} {...register("telefon")} />
        <TextField label="PLZ" inputMode="numeric" autoComplete="postal-code" error={errors.plz?.message} {...register("plz")} />
        <TextArea label="Nachricht (optional)" className="sm:col-span-2" {...register("nachricht")} />
        <div className="sm:col-span-2">
          <ConsentField error={errors.datenschutz?.message} {...register("datenschutz")} />
        </div>
        <Honeypot {...register("fax")} />
        <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
          <RequiredNote />
          <Button type="submit" disabled={pending} arrow>
            {pending ? "Wird gesendet …" : "Planung senden"}
          </Button>
        </div>
        <div className="sm:col-span-2">
          <FormMessage>{error}</FormMessage>
        </div>
      </form>
    </div>
  );
}
