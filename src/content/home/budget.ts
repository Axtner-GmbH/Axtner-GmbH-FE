import type { BudgetRule } from "@/lib/data/types";

/**
 * Home section 6: Bad-Budget mini calculator. Text and control labels only.
 * Price ranges are NOT stored here: they come from getBudgetRules() (mock values until Axtner confirms them).
 */
export const budgetContent = {
  title: "Was kostet ein neues Bad ungefähr?",
  intro:
    "Drei Angaben genügen für einen ersten Rahmen. Sie sehen das Ergebnis sofort und müssen dafür keine Kontaktdaten angeben.",
  /** Slider bounds are input limits of this control, not a statement about real bathrooms. */
  size: {
    label: "Raumgröße",
    min: 3,
    max: 25,
    step: 1,
    initial: 8,
    /** Mapped to BudgetRule.size: a value up to and including `upTo` belongs to the class. */
    classes: [
      { value: "bis-8", upTo: 8, label: "bis 8 m²" },
      { value: "8-15", upTo: 15, label: "8 bis 15 m²" },
      { value: "ueber-15", upTo: null, label: "über 15 m²" },
    ] satisfies { value: BudgetRule["size"]; upTo: number | null; label: string }[],
  },
  standard: {
    label: "Ausstattung",
    initial: "komfort" as BudgetRule["standard"],
    options: [
      { value: "basis", label: "Basis" },
      { value: "komfort", label: "Komfort" },
      { value: "premium", label: "Premium" },
    ] satisfies { value: BudgetRule["standard"]; label: string }[],
  },
  /** The rule matrix knows exactly these two scopes. */
  scope: {
    label: "Vorhaben",
    initial: "sanierung" as BudgetRule["scope"],
    options: [
      { value: "sanierung", label: "Sanierung" },
      { value: "neubau", label: "Neubau" },
    ] satisfies { value: BudgetRule["scope"]; label: string }[],
  },
  result: {
    label: "Richtwert",
    /** Basis of the mock matrix (src/content/catalog.ts): gross, including installation. */
    basis: "Für ein Bad, inklusive Montage, brutto. Unverbindlich: Den genauen Preis nennen wir Ihnen nach einem Termin vor Ort.",
    noRule: "Für diese Kombination haben wir keinen Richtwert hinterlegt. Wir erstellen Ihnen gern ein Angebot.",
    /** Date the ranges were last confirmed, e.g. "03/2027". null = not confirmed yet, shows the PRÜFEN marker. */
    stand: null as string | null,
    standPruefen: "Datum der Richtwerte",
    pruefen: "Richtwerte von Axtner bestätigen",
  },
  actions: {
    /**
     * The Bad-Budgetkalkulator does not read query parameters yet.
     * Set `prefill` to true once it does: the link then carries ?groesse=…&standard=…&vorhaben=… and uses `prefillLabel`.
     */
    anfrage: {
      label: "Unverbindlich anfragen",
      href: "/kontakt",
      prefill: false,
      prefillLabel: "Anfrage mit diesen Werten",
      prefillHref: "/leistungen/planungshilfen/bad-budgetkalkulator",
    },
    genau: { label: "Genaue Berechnung", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
  },
};

export type BudgetContent = typeof budgetContent;
