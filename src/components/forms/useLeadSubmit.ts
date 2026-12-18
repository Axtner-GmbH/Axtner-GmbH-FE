"use client";

import { useState, useTransition } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { submitLead, type LeadResult } from "@/app/actions/lead";
import type { LeadSource } from "@/lib/validation/forms";
import { turnstileErneuern, turnstileToken } from "./SpamSchutz";

function utm() {
  const p = new URLSearchParams(location.search);
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const v = p.get(k);
    if (v) out[k] = v;
  }
  return out;
}

export function useLeadSubmit<T extends FieldValues>(source: LeadSource, setError: UseFormSetError<T>) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<LeadResult | null>(null);

  const submit = (values: T) =>
    startTransition(async () => {
      const res = await submitLead(source, values, { utm: utm(), path: location.pathname, turnstile: turnstileToken() });
      turnstileErneuern();
      if (!res.ok && res.fieldErrors) {
        for (const [k, msgs] of Object.entries(res.fieldErrors)) setError(k as Path<T>, { message: msgs?.[0] });
      }
      setResult(res);
    });

  return { submit, pending, result, error: result && !result.ok ? result.message : undefined, done: Boolean(result?.ok) };
}
