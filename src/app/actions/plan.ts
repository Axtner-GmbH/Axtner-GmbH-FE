"use server";

import { customAlphabet } from "nanoid";
import { z } from "zod";
import { parsePlan } from "@/lib/planner/schema";
import { CONSENT_TEXT_VERSION, plannerContactSchema } from "@/lib/validation/forms";

/**
 * Planner persistence. Later: Frappe "Planner Project" via axtner_web.api.save_plan / load_plan / submit_plan
 * (server side only, keys from env). Frontend phase: an in-memory store per server process – share codes
 * survive until the dev server restarts; the browser additionally keeps its own copy (localStorage).
 */
const code = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
const g = globalThis as unknown as { __axtnerPlans?: Map<string, unknown> };
const memory = (g.__axtnerPlans ??= new Map());
const MAX_BYTES = 400_000;

const frappe = () =>
  process.env.FRAPPE_URL && process.env.FRAPPE_API_KEY && process.env.FRAPPE_API_SECRET
    ? { url: process.env.FRAPPE_URL, auth: `token ${process.env.FRAPPE_API_KEY}:${process.env.FRAPPE_API_SECRET}` }
    : null;

async function callFrappe(method: string, body: unknown) {
  const f = frappe();
  if (!f) return undefined;
  const res = await fetch(`${f.url}/api/method/axtner_web.api.${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: f.auth },
    body: JSON.stringify(body),
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) throw new Error("frappe");
  return (await res.json()).message;
}

export type SaveResult = { ok: true; code: string } | { ok: false; message: string };

export async function savePlan(input: unknown, existingCode?: string): Promise<SaveResult> {
  const plan = parsePlan(input);
  if (!plan) return { ok: false, message: "Die Planung ist ungültig und konnte nicht gespeichert werden." };
  if (JSON.stringify(plan).length > MAX_BYTES) return { ok: false, message: "Die Planung ist zu groß." };
  const c = existingCode && /^[A-Z2-9]{6}$/.test(existingCode) ? existingCode : code();
  try {
    const remote = await callFrappe("save_plan", { code: c, plan });
    if (remote === undefined) memory.set(c, plan);
  } catch {
    return { ok: false, message: "Speichern ist gerade nicht möglich. Ihre Planung bleibt in diesem Browser erhalten." };
  }
  return { ok: true, code: c };
}

export async function loadPlan(rawCode: string) {
  const c = rawCode.trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(c)) return null;
  try {
    const remote = await callFrappe("load_plan", { code: c });
    return parsePlan(remote === undefined ? memory.get(c) : remote);
  } catch {
    return null;
  }
}

export type SubmitPlanResult = { ok: true; reference: string; code: string } | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

/** Kontakt step: validates contact data + plan again on the server, records consent, creates the lead. */
export async function submitPlan(input: unknown, contact: unknown, meta?: { summary?: string; estimate?: number }): Promise<SubmitPlanResult> {
  const parsed = plannerContactSchema.safeParse(contact);
  if (!parsed.success) return { ok: false, message: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  const { fax, datenschutz, ...person } = parsed.data;
  const saved = await savePlan(input);
  if (!saved.ok) return saved;
  if (fax) return { ok: true, reference: "OK", code: saved.code };

  const lead = {
    source: "3d-planer",
    person,
    planCode: saved.code,
    summary: String(meta?.summary ?? "").slice(0, 4000),
    estimate: typeof meta?.estimate === "number" ? meta.estimate : undefined,
    consent: { given: datenschutz, timestamp: new Date().toISOString(), textVersion: CONSENT_TEXT_VERSION },
  };
  try {
    const remote = await callFrappe("submit_plan", { payload: lead });
    if (remote === undefined && process.env.NODE_ENV !== "production") console.info("[planner] lead (no backend yet)", lead);
  } catch {
    return { ok: false, message: "Ihre Anfrage konnte gerade nicht gesendet werden. Ihre Planung ist gespeichert – bitte rufen Sie uns an." };
  }
  return { ok: true, reference: `PL-${saved.code}`, code: saved.code };
}
