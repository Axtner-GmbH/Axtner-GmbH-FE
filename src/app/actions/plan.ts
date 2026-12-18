"use server";

import { customAlphabet } from "nanoid";
import { z } from "zod";
import { parsePlan } from "@/lib/planner/schema";
import { frappeEnabled, frappeGet, frappePost } from "@/lib/frappe";
import { spamPruefen } from "@/lib/security/spam";
import { CONSENT_TEXT, CONSENT_TEXT_VERSION, plannerContactSchema } from "@/lib/validation/forms";

/**
 * Planner persistence: Frappe "Axtner Room Plan" via axtner_web.api.save_plan / load_plan, the contact step as an
 * "Axtner Web Lead" (source planner) linked to the plan. Server side only, keys from env.
 * Without FRAPPE_URL (local development): an in-memory store per server process; the browser keeps its own copy too.
 */
const code = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
const g = globalThis as unknown as { __axtnerPlans?: Map<string, unknown> };
const memory = (g.__axtnerPlans ??= new Map());
const MAX_BYTES = 400_000;

export type SaveResult = { ok: true; code: string } | { ok: false; message: string };

export async function savePlan(input: unknown, existingCode?: string): Promise<SaveResult> {
  const blockiert = await spamPruefen("planung", undefined, { mitTurnstile: false });
  if (blockiert) return { ok: false, message: blockiert };
  const plan = parsePlan(input);
  if (!plan) return { ok: false, message: "Die Planung ist ungültig und konnte nicht gespeichert werden." };
  if (JSON.stringify(plan).length > MAX_BYTES) return { ok: false, message: "Die Planung ist zu groß." };
  const c = existingCode && /^[A-Z2-9]{6}$/.test(existingCode) ? existingCode : code();
  if (!frappeEnabled()) {
    memory.set(c, plan);
    return { ok: true, code: c };
  }
  try {
    const res = await frappePost<{ code: string }>("save_plan", { plan_json: JSON.stringify(plan), code: c });
    return { ok: true, code: res.code };
  } catch {
    return { ok: false, message: "Speichern ist gerade nicht möglich. Ihre Planung bleibt in diesem Browser erhalten." };
  }
}

export async function loadPlan(rawCode: string) {
  const c = rawCode.trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(c)) return null;
  if (!frappeEnabled()) return parsePlan(memory.get(c));
  try {
    return parsePlan(await frappeGet<unknown>("load_plan", { code: c }));
  } catch {
    return null;
  }
}

export type SubmitPlanResult = { ok: true; reference: string; code: string } | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

/** Kontakt step: validates contact data + plan again on the server, records consent, creates the lead. */
export async function submitPlan(input: unknown, contact: unknown, meta?: { summary?: string; estimate?: number; turnstile?: string; code?: string }): Promise<SubmitPlanResult> {
  const parsed = plannerContactSchema.safeParse(contact);
  if (!parsed.success) return { ok: false, message: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  const { fax, datenschutz, ...person } = parsed.data;
  if (!fax) {
    const blockiert = await spamPruefen("anfrage", meta?.turnstile);
    if (blockiert) return { ok: false, message: blockiert };
  }
  // a plan the customer already saved keeps its code: no second plan in Frappe
  const saved = await savePlan(input, meta?.code);
  if (!saved.ok) return saved;
  if (fax) return { ok: true, reference: "OK", code: saved.code };

  const summary = String(meta?.summary ?? "").slice(0, 4000);
  const estimate = typeof meta?.estimate === "number" ? meta.estimate : undefined;
  if (!frappeEnabled()) {
    if (process.env.NODE_ENV !== "production") console.info("[planner] lead (no backend)", { person, planCode: saved.code, summary, estimate });
    return { ok: true, reference: `PL-${saved.code}`, code: saved.code };
  }
  try {
    const res = await frappePost<{ id?: string }>("submit_lead", {
      source: "planner",
      values: { ...person, datenschutz, zusammenfassung: summary, schaetzung: estimate },
      meta: { room_plan: saved.code, landing_page: "/leistungen/planungshilfen/3d-planer", consent_text: CONSENT_TEXT, consent_text_version: CONSENT_TEXT_VERSION },
    });
    return { ok: true, reference: res.id ?? `PL-${saved.code}`, code: saved.code };
  } catch {
    return { ok: false, message: "Ihre Anfrage konnte gerade nicht gesendet werden. Ihre Planung ist gespeichert – bitte rufen Sie uns an." };
  }
}
