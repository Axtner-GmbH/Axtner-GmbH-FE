import { z } from "zod";

/*
 * Form schemas – same fields and steps as the audit (chapter 4), clean keys (no umlauts/spaces/HTML).
 * Shared by client (react-hook-form) and server action (submitLead).
 */

export const CONSENT_TEXT_VERSION = "2026-12-v1";
export const CONSENT_TEXT =
  "Ich habe die Datenschutzerklärung zur Kenntnis genommen. Ich stimme zu, dass meine Angaben zur Kontaktaufnahme und für Rückfragen gespeichert werden.";

const req = (label: string) => z.string().trim().min(1, `Bitte geben Sie ${label} an.`);
const opt = z.string().trim().max(500).optional().or(z.literal(""));
const email = z.email({ error: "Bitte geben Sie eine gültige E-Mail-Adresse an." });
const plz = z.string().trim().regex(/^(\d{5})?$/, "Bitte geben Sie eine gültige PLZ (5 Ziffern) an.").optional().or(z.literal(""));
const phoneReq = z.string().trim().regex(/^[+\d][\d\s/()-]{5,}$/, "Bitte geben Sie eine gültige Telefonnummer an.");
const phoneOpt = z.string().trim().regex(/^([+\d][\d\s/()-]{5,})?$/, "Bitte geben Sie eine gültige Telefonnummer an.").optional().or(z.literal(""));
const consent = z.literal(true, { error: "Bitte stimmen Sie der Datenschutzerklärung zu." });
/** Honeypot – must stay empty (replaces the old "fax-feld"). */
const honeypot = z.string().max(0).optional().or(z.literal(""));
const anrede = z.enum(["", "herr", "frau"]).optional();

export const anredeOptions = [
  { value: "", label: "Bitte wählen" },
  { value: "herr", label: "Herr" },
  { value: "frau", label: "Frau" },
];

/* 4.1 Kontakt · 4.2 Wartung & Service (now WITH consent, finding 2) */
export const contactSchema = z.object({
  anrede,
  vorname: req("Ihren Vornamen"),
  nachname: req("Ihren Nachnamen"),
  strasse: opt,
  hausnummer: opt,
  plz,
  ort: opt,
  email,
  telefon: phoneOpt,
  betreff: opt,
  nachricht: z.string().trim().max(5000).optional().or(z.literal("")),
  datenschutz: consent,
  fax: honeypot,
});
export type ContactValues = z.input<typeof contactSchema>;

/* 4.3 Samsung lead */
export const samsungSchema = z.object({
  vorname: opt,
  nachname: req("Ihren Nachnamen"),
  email,
  telefon: phoneOpt,
  plz,
  datenschutz: consent,
  fax: honeypot,
});
export type SamsungValues = z.input<typeof samsungSchema>;

/* 4.4 Job application */
export const experienceOptions = [
  { value: "0-2", label: "0–2 Jahre" },
  { value: "unter-5", label: "unter 5 Jahre" },
  { value: "5-10", label: "5–10 Jahre" },
  { value: "ueber-10", label: "mehr als 10 Jahre" },
  { value: "keine", label: "keine Erfahrung bisher" },
] as const;
export const startOptions = [
  { value: "sofort", label: "sofort" },
  { value: "1-monat", label: "in 1 Monat" },
  { value: "2-monate", label: "in 2 Monaten" },
  { value: "3-monate", label: "in 3 Monaten" },
  { value: "unklar", label: "kann ich aktuell noch nicht sagen" },
] as const;

export const jobSchema = z.object({
  bewerbung_als: req("die gewünschte Stelle"),
  ausbildung_als: req("Ihre abgeschlossene Ausbildung"),
  erfahrung: z.enum(["0-2", "unter-5", "5-10", "ueber-10", "keine"], { error: "Bitte wählen Sie Ihre Erfahrung." }),
  startdatum: z.enum(["sofort", "1-monat", "2-monate", "3-monate", "unklar"], { error: "Bitte wählen Sie ein Startdatum." }),
  vorname: opt,
  nachname: req("Ihren Nachnamen"),
  email,
  telefon: phoneOpt,
  plz,
  datenschutz: consent,
  fax: honeypot,
});
export type JobValues = z.input<typeof jobSchema>;

/* 4.5 Heizungsanfrage-Assistent */
export const heizungSteps = {
  eigentum: { question: "Welches Eigentumsverhältnis liegt vor?", options: [{ value: "eigentuemer", label: "Eigentümer" }, { value: "mieter", label: "Mieter" }] },
  gebaeudetyp: {
    question: "Für welchen Gebäudetyp suchen Sie eine Heizung?",
    options: [
      { value: "etagenwohnung", label: "Etagenwohnung" },
      { value: "reihenhaus", label: "Reihenhaus" },
      { value: "einfamilienhaus", label: "Einfamilienhaus (freistehend)" },
      { value: "zweifamilienhaus", label: "Zweifamilienhaus" },
      { value: "mehrfamilienhaus", label: "Mehrfamilienhaus" },
    ],
  },
  zeitraum: { question: "Wann soll die Ausführung erfolgen?", options: [{ value: "1-3", label: "1–3 Monate" }, { value: "4-6", label: "4–6 Monate" }, { value: "spaeter", label: "später" }] },
} as const;

const wizardContact = {
  anrede,
  vorname: req("Ihren Vornamen"),
  nachname: req("Ihren Nachnamen"),
  email,
  stadt: opt,
  strasse: opt,
  plz,
  telefon: phoneReq,
  nachricht: z.string().trim().max(5000).optional().or(z.literal("")),
  datenschutz: consent,
  fax: honeypot,
};

export const heizungSchema = z.object({
  eigentum: z.enum(["eigentuemer", "mieter"], { error: "Bitte wählen Sie eine Antwort." }),
  gebaeudetyp: z.enum(["etagenwohnung", "reihenhaus", "einfamilienhaus", "zweifamilienhaus", "mehrfamilienhaus"], { error: "Bitte wählen Sie eine Antwort." }),
  zeitraum: z.enum(["1-3", "4-6", "spaeter"], { error: "Bitte wählen Sie eine Antwort." }),
  ...wizardContact,
});
export type HeizungValues = z.input<typeof heizungSchema>;

/* 4.6 Bad-Budgetkalkulator */
export const badSteps = {
  eigentum: { question: "Sind Sie Eigentümer oder Mieter?", options: [{ value: "eigentuemer", label: "Eigentümer" }, { value: "mieter", label: "Mieter" }] },
  vorhaben: { question: "Planen Sie eine Sanierung oder einen Neubau?", options: [{ value: "sanierung", label: "Sanierung" }, { value: "neubau", label: "Neubau" }] },
  anzahl: { question: "In wie vielen Bädern wollen Sie etwas erneuern?", options: [{ value: "1", label: "1 Bad" }, { value: "mehrere", label: "mehrere Bäder" }] },
  budget: {
    question: "Mit welchem Budget planen Sie?",
    options: [
      { value: "bis-10000", label: "bis 10.000 €" },
      { value: "10000-20000", label: "10.000–20.000 €" },
      { value: "ueber-20000", label: "20.000 € und mehr" },
    ],
  },
  groesse: { question: "Wie groß ist Ihr Badezimmer?", options: [{ value: "bis-8", label: "bis 8 m²" }, { value: "8-15", label: "8–15 m²" }, { value: "ueber-15", label: "> 15 m²" }] },
  zeitraum: { question: "Wann soll die Ausführung erfolgen?", options: [{ value: "1-3", label: "1–3 Monate" }, { value: "4-6", label: "4–6 Monate" }, { value: "spaeter", label: "Später" }] },
} as const;

export const badSchema = z.object({
  eigentum: z.enum(["eigentuemer", "mieter"], { error: "Bitte wählen Sie eine Antwort." }),
  vorhaben: z.enum(["sanierung", "neubau"], { error: "Bitte wählen Sie eine Antwort." }),
  anzahl: z.enum(["1", "mehrere"], { error: "Bitte wählen Sie eine Antwort." }),
  budget: z.enum(["bis-10000", "10000-20000", "ueber-20000"], { error: "Bitte wählen Sie eine Antwort." }),
  groesse: z.enum(["bis-8", "8-15", "ueber-15"], { error: "Bitte wählen Sie eine Antwort." }),
  zeitraum: z.enum(["1-3", "4-6", "spaeter"], { error: "Bitte wählen Sie eine Antwort." }),
  ...wizardContact,
});
export type BadValues = z.input<typeof badSchema>;

/* Planner contact (step 5) */
export const plannerContactSchema = z.object({
  name: req("Ihren Namen"),
  email,
  telefon: phoneOpt,
  plz,
  nachricht: z.string().trim().max(5000).optional().or(z.literal("")),
  datenschutz: consent,
  fax: honeypot,
});
export type PlannerContactValues = z.input<typeof plannerContactSchema>;

/* Homepage short form: one contact field (e-mail or phone) */
export const homeSchema = z.object({
  name: req("Ihren Namen"),
  kontakt: z
    .string()
    .trim()
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^[+\d][\d\s/()-]{5,}$/.test(v), "Bitte geben Sie eine E-Mail-Adresse oder Telefonnummer an."),
  plz: z.string().trim().regex(/^\d{5}$/, "Bitte geben Sie eine 5-stellige PLZ ein."),
  nachricht: z.string().trim().max(5000).optional().or(z.literal("")),
  datenschutz: consent,
  fax: honeypot,
});

/* Service enquiry (#anfrage on every service page): contact details plus the page's own short questions */
export const leistungSchema = z.object({
  thema: z.string().trim().min(1).max(200),
  antworten: z.record(z.string().max(80), z.string().max(200)).optional(),
  vorname: req("Ihren Vornamen"),
  nachname: req("Ihren Nachnamen"),
  email,
  telefon: phoneOpt,
  plz,
  ort: opt,
  nachricht: z.string().trim().max(5000).optional().or(z.literal("")),
  /** how the customer wants to hear back; a callback needs a phone number */
  rueckmeldung: z.enum(["E-Mail", "Rückruf vormittags", "Rückruf nachmittags"]).optional(),
  datenschutz: consent,
  fax: honeypot,
}).refine((v) => !v.rueckmeldung?.startsWith("Rückruf") || Boolean(v.telefon?.trim()), {
  path: ["telefon"],
  message: "Für einen Rückruf brauchen wir Ihre Telefonnummer.",
});
export type LeistungValues = z.input<typeof leistungSchema>;

export const leadSchemas = {
  leistung: leistungSchema,
  home: homeSchema,
  kontakt: contactSchema,
  wartung: contactSchema,
  samsung: samsungSchema,
  jobs: jobSchema,
  "heizung-assistent": heizungSchema,
  "bad-assistent": badSchema,
} as const;
export type LeadSource = keyof typeof leadSchemas;
