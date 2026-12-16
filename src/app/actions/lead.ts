"use server";

import { z } from "zod";
import { estimate } from "@/lib/bad-budget";
import { getBudgetRules } from "@/lib/data";
import { FrappeError, frappeEnabled, frappePost } from "@/lib/frappe";
import { spamPruefen } from "@/lib/security/spam";
import { CONSENT_TEXT, CONSENT_TEXT_VERSION, leadSchemas, type LeadSource } from "@/lib/validation/forms";

export type LeadResult = { ok: true; reference: string; notice?: string } | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

type FrappeLeadResult = { ok: boolean; id?: string; outside_service_area?: boolean; message?: string | null };

/**
 * submit_lead – server side only. Validates again (never trust the client), checks the honeypot and consent,
 * then saves it in Frappe in the DocType of that form (Axtner Kontaktanfrage, Axtner Heizungsanfrage, …; "jobs" → Axtner Job Application).
 * Without FRAPPE_URL (local development) the lead is only logged.
 */
export async function submitLead(source: LeadSource, payload: unknown, meta?: { utm?: Record<string, string>; path?: string; jobSlug?: string; turnstile?: string }): Promise<LeadResult> {
  const schema = leadSchemas[source];
  if (!schema) return { ok: false, message: "Unbekanntes Formular." };

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: z.flattenError(parsed.error as z.ZodError).fieldErrors as Record<string, string[]> };
  }
  const { fax, datenschutz, ...answers } = parsed.data as Record<string, unknown> & { fax?: string; datenschutz: true };
  // Honeypot filled → pretend success, store nothing.
  if (fax) return { ok: true, reference: "OK" };
  // limit per visitor IP + Turnstile (when configured)
  const blockiert = await spamPruefen(source === "jobs" ? "bewerbung" : "anfrage", meta?.turnstile);
  if (blockiert) return { ok: false, message: blockiert };

  const values = { ...answers, datenschutz };
  const leadMeta: Record<string, unknown> = { landing_page: meta?.path, ...(meta?.utm ?? {}), consent_text: CONSENT_TEXT, consent_text_version: CONSENT_TEXT_VERSION };
  // Bad-Budgetkalkulator: store the same price range the visitor saw (computed here again, never taken from the client)
  if (source === "bad-assistent") {
    const range = estimate(await getBudgetRules(), answers);
    if (range) leadMeta.estimate = { min: range.min, max: range.max };
  }

  if (frappeEnabled()) {
    try {
      const res =
        source === "jobs"
          ? await frappePost<FrappeLeadResult>("submit_application", { values, meta: { ...leadMeta, job_slug: meta?.jobSlug ?? meta?.path?.replace(/^\/+|\/+$/g, "") } })
          : await frappePost<FrappeLeadResult>("submit_lead", { source, values, meta: leadMeta });
      return { ok: true, reference: res.id ?? "OK", notice: res.outside_service_area ? (res.message ?? undefined) : undefined };
    } catch (e) {
      const user = e instanceof FrappeError && e.status < 500 ? e.userMessage : undefined;
      return { ok: false, message: user ?? "Ihre Anfrage konnte gerade nicht gesendet werden. Bitte rufen Sie uns an oder versuchen Sie es später erneut." };
    }
  }

  if (process.env.NODE_ENV !== "production") console.info("[submitLead]", JSON.stringify({ source, values, meta: leadMeta }));
  return { ok: true, reference: `WL-${Date.now().toString(36).toUpperCase()}` };
}
