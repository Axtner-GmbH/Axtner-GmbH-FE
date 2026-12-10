import { Icon } from "@/components/ui/Icon";
import type { Checkliste as ChecklisteT } from "@/content/pages/planungshilfen";

/**
 * A list of what belongs together (the trades in a bathroom renovation, the papers for a heating visit):
 * heading and intro on the left (sticky on desktop), the items as a two-column list with hairlines and line icons.
 * Not numbered – it is not a sequence.
 */
export function Checkliste({ data, id, flow = "bg-wasser", tone = "bg-white" }: { data: ChecklisteT; id: string; flow?: string; tone?: string }) {
  return (
    <section aria-labelledby={id} className={`section-y ${tone}`}>
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <span aria-hidden className={`block h-1 w-10 rounded-full ${flow}`} />
            <h2 id={id} className="mt-5 text-h2 font-bold">
              {data.heading}
            </h2>
            <p className="mt-4 text-lg text-ink-700">{data.intro}</p>
          </div>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
          {data.items.map((it) => (
            <li key={it.title} className="flex gap-5 border-t border-fuge py-7">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-card bg-kalk text-ink">
                <Icon name={it.icon} className="size-6" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-snug">{it.title}</span>
                <span className="mt-1.5 block text-ink-700">{it.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
