import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

/** Sentence-case label above a heading (no all-caps eyebrow). Meta parts joined with " · " render as separate spans. */
export function Label({ children, light, className }: { children: string; light?: boolean; className?: string }) {
  const parts = children.split(" · ").filter(Boolean);
  return (
    <p className={cn("label flex flex-wrap gap-x-4 gap-y-1", light ? "text-keramik/80" : "text-schiefer", className)}>
      {parts.map((p) => (
        <span key={p}>{p}</span>
      ))}
    </p>
  );
}

/** Section header (HOMEPAGE-STIL §5): eyebrow with the red line, H2, short intro. `id` goes on the heading for aria-labelledby. */
export function SectionTitle({
  eyebrow,
  title,
  intro,
  className,
  light,
  id,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  className?: string;
  light?: boolean;
  id?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <Tag id={id} className={cn("text-h2 font-bold text-balance", eyebrow && "mt-3", light ? "text-keramik" : "text-ink")}>
        {title}
      </Tag>
      {intro && <p className={cn("measure mt-5 text-lead", light ? "text-keramik/80" : "text-schiefer")}>{intro}</p>}
    </div>
  );
}
