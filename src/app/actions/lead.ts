"use server";

import { z } from "zod";
import { CONSENT_TEXT_VERSION, leadSchemas, type LeadSource } from "@/lib/validation/forms";

export type LeadResult = { ok: true; reference: string } | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

/**
 * submit_lead – server side only. Validates again (never trust the client), checks the honeypot and consent,
 * then creates a Web Lead. Frontend phase: no backend yet, so the lead is logged and a reference returned.
 * Later: POST to Frappe `axtner_web.api.submit_lead` with the API key from env (server only) + Turnstile token.
 */
export async function submitLead(source: LeadSource, payload: unknown, meta?: { utm?: Record<string, string>; path?: string }): Promise<LeadResult> {
  const schema = leadSchemas[source];
  if (!schema) return { ok: false, message: "Unbekanntes Formular." };

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: z.flattenError(parsed.error as z.ZodError).fieldErrors as Record<string, string[]> };
  }
  const { fax, datenschutz, ...answers } = parsed.data as Record<string, unknown> & { fax?: string; datenschutz: true };
  // Honeypot filled → pretend success, store nothing.
  if (fax) return { ok: true, reference: "OK" };

  const lead = {
    source,
    answers,
    consent: { given: datenschutz, timestamp: new Date().toISOString(), textVersion: CONSENT_TEXT_VERSION },
    utm: meta?.utm ?? {},
    path: meta?.path,
  };

  if (process.env.FRAPPE_URL && process.env.FRAPPE_API_KEY && process.env.FRAPPE_API_SECRET) {
    const res = await fetch(`${process.env.FRAPPE_URL}/api/method/axtner_web.api.submit_lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `token ${process.env.FRAPPE_API_KEY}:${process.env.FRAPPE_API_SECRET}` },
      body: JSON.stringify({ payload: lead }),
      cache: "no-store",
    }).catch(() => null);
    if (!res?.ok) return { ok: false, message: "Ihre Anfrage konnte gerade nicht gesendet werden. Bitte rufen Sie uns an oder versuchen Sie es später erneut." };
    const data = (await res.json()) as { message?: { name?: string } };
    return { ok: true, reference: data.message?.name ?? "OK" };
  }

  if (process.env.NODE_ENV !== "production") console.info("[submitLead]", JSON.stringify(lead));
  return { ok: true, reference: `WL-${Date.now().toString(36).toUpperCase()}` };
}
