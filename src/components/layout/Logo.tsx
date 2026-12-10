import { cn } from "@/lib/utils";

/** Text wordmark (the original logo file is not in the project yet – replace with the official SVG when supplied). */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col items-center leading-none", className)}>
      <span className="text-[1.65rem] font-extrabold tracking-[-0.04em]">
        AXTNER<span className="text-signal">.</span>
      </span>
      <span className="mt-1 text-[0.58rem] font-bold uppercase tracking-[0.32em] opacity-80">Heizung &amp; Bad</span>
    </span>
  );
}
