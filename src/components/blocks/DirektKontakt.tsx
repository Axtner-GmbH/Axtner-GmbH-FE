import { getSettings } from "@/lib/data";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/** "Lieber direkt sprechen?": phone, e-mail and opening hours next to every enquiry form. */
export async function DirektKontakt({ className }: { className?: string }) {
  const s = await getSettings();
  return (
    <div className={cn("rounded-card bg-keramik p-6 ring-1 ring-fuge", className)}>
      <p className="font-bold">Lieber direkt sprechen?</p>
      <a href={s.phoneHref} className="figure mt-3 inline-flex min-h-11 items-center gap-2 text-xl font-bold hover:text-signal">
        <Icon name="phone" className="size-5 text-signal" /> {s.phone}
      </a>
      <a href={`mailto:${s.email}`} className="mt-1 block break-all text-ink-700 underline decoration-fuge underline-offset-4 hover:text-signal">
        {s.email}
      </a>
      <div className="mt-4 space-y-0.5 border-t border-fuge pt-4 text-sm text-ink-700">
        {s.openingHours.map((h) => (
          <p key={h.days}>
            {h.days}: {h.hours}
          </p>
        ))}
      </div>
    </div>
  );
}
