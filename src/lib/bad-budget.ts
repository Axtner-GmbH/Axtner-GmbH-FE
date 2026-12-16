import type { BudgetRule } from "@/lib/data/types";
import type { BadValues } from "@/lib/validation/forms";

const standardFromBudget = { "bis-10000": "basis", "10000-20000": "komfort", "ueber-20000": "premium" } as const;
const standardLabel = { basis: "Basis", komfort: "Komfort", premium: "Premium" };

/** Price range of the Bad-Budgetkalkulator from the Budget Rule matrix (size × standard × scope). Several bathrooms ≈ ×1.8.
 *  Shared by the wizard (shown to the visitor) and the server action (stored with the enquiry). */
export function estimate(rules: BudgetRule[], v: Partial<BadValues>) {
  if (!v.groesse || !v.budget || !v.vorhaben) return null;
  const standard = standardFromBudget[v.budget];
  const rule = rules.find((r) => r.size === v.groesse && r.standard === standard && r.scope === v.vorhaben);
  if (!rule) return null;
  const factor = v.anzahl === "mehrere" ? 1.8 : 1;
  const round = (n: number) => Math.round((n * factor) / 500) * 500;
  return { min: round(rule.min), max: round(rule.max), standard: standardLabel[standard] };
}
