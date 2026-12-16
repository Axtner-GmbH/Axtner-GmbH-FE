import { getSettings } from "@/lib/data";
import { cn } from "@/lib/utils";

/**
 * The phone as one quiet line beside an enquiry form ("Lieber telefonisch?"). Opening hours, e-mail and address are in the
 * footer right below, so they are not repeated here. Only used where a form is the main action, never beside another contact block.
 */
export async function DirektKontakt({ className }: { className?: string }) {
  const s = await getSettings();
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 text-ink-700", className)}>
      Lieber telefonisch?
      <a href={s.phoneHref} className="figure inline-flex min-h-11 items-center font-bold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-signal">
        {s.phone}
      </a>
    </p>
  );
}
