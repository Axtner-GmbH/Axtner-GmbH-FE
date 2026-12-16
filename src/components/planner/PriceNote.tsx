"use client";

import { useMemo } from "react";
import { estimatePlan, estimateText } from "@/lib/planner/price";
import { usePlanner } from "@/lib/planner/store";
import { cn } from "@/lib/utils";

/** Price of the plan so far. Says how many positions have no price yet instead of showing a sum that looks complete. */
export function PriceNote({ className }: { className?: string }) {
  const plan = usePlanner((s) => s.plan)!;
  const catalog = usePlanner((s) => s.catalog);
  const productMap = usePlanner((s) => s.productMap);
  const text = useMemo(() => estimateText(estimatePlan(plan, catalog, productMap)), [plan, catalog, productMap]);
  return (
    <div className={cn("rounded-card border-l-[3px] border-kupfer bg-kalk p-5 text-ink", className)} data-price>
      <p className="text-sm font-semibold">{text.title}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{text.amount}</p>
      <p className="mt-2 text-sm text-schiefer">{text.note}</p>
    </div>
  );
}
