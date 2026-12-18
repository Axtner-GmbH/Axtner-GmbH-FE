import { cn } from "@/lib/utils";

/** Text wordmark (the original logo file is not in the project yet – replace with the official SVG when supplied). */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col items-center leading-none", className)}>
      <span className="text-[1.65rem] font-extrabold tracking-[-0.04em]">
        AXTNER<span className="text-signal">.</span>
      </span>
      <span className="mt-1 whitespace-nowrap text-xs font-semibold uppercase leading-none tracking-[0.07em] text-current/85">Heizung &amp; Bad</span>
    </span>
  );
}
