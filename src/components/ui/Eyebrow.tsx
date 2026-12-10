import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section eyebrow with the short red line before it: the site's signature mark (HOMEPAGE-STIL §5). */
export function Eyebrow({ children, light, className }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em]", light ? "text-keramik/75" : "text-schiefer", className)}>
      <span aria-hidden className="h-0.5 w-8 bg-signal" />
      {children}
    </p>
  );
}
