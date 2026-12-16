import { budgetContent } from "@/content/home/budget";
import { getBudgetRules } from "@/lib/data";
import { BudgetMiniPanel } from "./BudgetMiniPanel";

/** Home section 6: three choices, one honest range. Rules come from the data layer; the panel is the client island. */
export async function BudgetMini() {
  const rules = await getBudgetRules();
  return (
    <section aria-labelledby="budget-titel" className="section-y bg-kalk">
      <div className="container-x">
        <div data-stagger="up" className="max-w-3xl">
          <h2 id="budget-titel" className="text-h2 font-bold">
            {budgetContent.title}
          </h2>
          <p className="measure mt-5 text-lead text-ink-700">{budgetContent.intro}</p>
        </div>
        <div data-anim="scale">
          <BudgetMiniPanel rules={rules} />
        </div>
      </div>
    </section>
  );
}
