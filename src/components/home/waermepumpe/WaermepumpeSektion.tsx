import Link from "next/link";
import { getArticles } from "@/lib/data";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { img } from "@/content/images";
import { WaermepumpeBuehne } from "./WaermepumpeBuehne";
import { getWaermepumpeDaten, teilen } from "./daten";

/** The four guides shown as the way deeper, in this order. */
const VERTIEFUNG = ["kosten", "altbau", "lautstaerke-abstand", "mit-photovoltaik"];

/**
 * Homepage chapter "Wärmepumpe" – one of Axtner's main businesses, so it gets the immersive (dark) treatment and the
 * homepage's one big interaction: the heat pump scene (WaermepumpeBuehne). Below it the three things a visitor needs
 * next: does my house fit (self-check), how does it go with Axtner (steps with durations), what do I do now (buttons).
 * Then four guides. All content comes from the Wärmepumpe guide – no new claims.
 */
export async function WaermepumpeSektion() {
  const [daten, artikel] = await Promise.all([getWaermepumpeDaten(), getArticles()]);
  if (!daten) return null;
  const { pillar, stationen, schluss } = daten;

  const check = pillar.body.find((b) => b.type === "checklist");
  const punkte = check?.type === "checklist" ? check.items.map((t) => teilen(t)?.name).filter((t): t is string => Boolean(t)) : [];

  const steps = pillar.body.find((b) => b.type === "steps");
  const ablauf = steps?.type === "steps" ? steps.items : [];

  const guides = VERTIEFUNG.flatMap((s) => {
    const a = artikel.find((x) => x.slug === `ratgeber/waermepumpe/${s}`);
    return a ? [{ href: `/${a.slug}`, title: a.h1, label: a.navLabel ?? a.h1, image: img(a.image.name, a.image.alt, "4:3") }] : [];
  });

  return (
    <section aria-labelledby="wp-titel" className="section-y bg-ink text-keramik">
      <div className="container-x">
        <div data-stagger="up" className="grid gap-3 lg:grid-cols-12 lg:gap-12">
          <h2 id="wp-titel" className="text-h2 font-bold lg:col-span-6">
            Aus kalter Außenluft wird warmes Heizwasser
          </h2>
          <p className="measure text-lg text-keramik/80 lg:col-span-6 lg:pt-2">
            Eine Wärmepumpe holt Wärme aus Luft, Erde oder Wasser und hebt sie auf die Temperatur Ihrer Heizung. Stellen Sie Ihren Wintertag ein und sehen
            Sie, wie viel sie dafür leisten muss.
          </p>
        </div>

        <div data-anim="scale" className="mt-6 lg:mt-10">{stationen.length === 4 && <WaermepumpeBuehne stationen={stationen} schluss={schluss} />}</div>

        {/* what comes next: fit, process, action */}
        <div data-stagger="up" className="mt-8 grid gap-8 border-t border-keramik/20 pt-8 lg:mt-10 lg:grid-cols-12 lg:gap-12 lg:pt-10">
          {punkte.length > 0 && (
            <div className="lg:col-span-4">
              <h3 className="text-h3 font-bold">Passt sie zu Ihrem Haus?</h3>
              <p className="mt-2 text-keramik/75">Das prüfen wir mit Ihnen vor Ort:</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-1 lg:gap-3">
                {punkte.map((p) => (
                  <li key={p} className="flex items-center gap-3">
                    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 text-signal" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 8.5 3.2 3L13 4.5" />
                    </svg>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-keramik/70">
                Wenn drei oder mehr Punkte zutreffen, ist eine Wärmepumpe in der Regel gut machbar.{" "}
                <Link href="/ratgeber/waermepumpe#eignung" className="font-semibold text-keramik underline underline-offset-4 hover:decoration-2">
                  Zum Selbstcheck
                </Link>
              </p>
            </div>
          )}

          {ablauf.length > 0 && (
            <div className="lg:col-span-5">
              <h3 className="text-h3 font-bold">So bauen wir sie ein</h3>
              <ol className="mt-3 border-l-2 border-signal/60">
                {ablauf.map((s, i) => (
                  <li key={s.title} className="relative grid grid-cols-[1fr_auto] gap-4 py-2 pl-6">
                    <span aria-hidden className="absolute -left-[7px] top-[0.85rem] size-3 rounded-full bg-signal" />
                    <span>
                      <span className="mr-2 tabular-nums text-keramik/60">{i + 1}.</span>
                      {s.title}
                    </span>
                    {s.duration && <span className="text-sm text-keramik/70">{s.duration}</span>}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="lg:col-span-3">
            <h3 className="text-h3 font-bold">Ihr nächster Schritt</h3>
            <div className="mt-4 grid gap-3">
              <LinkButton href="/leistungen/planungshilfen/heizungsanfrage-assistent" arrow className="w-full">
                Wärmepumpe anfragen
              </LinkButton>
              <LinkButton href="/rechner/waermepumpe-kosten" variant="outline-light" className="w-full">
                Kosten berechnen
              </LinkButton>
              <Link href="/leistungen/heizung/waermepumpe" className="inline-flex min-h-11 items-center font-semibold underline decoration-signal decoration-2 underline-offset-[6px]">
                Wärmepumpe vom Fachbetrieb
              </Link>
              <Link href="/leistungen/heizung/foerderung-heizung" className="-mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-signal decoration-2 underline-offset-[6px]">
                Förderung für die Wärmepumpe
              </Link>
            </div>
          </div>
        </div>

        {guides.length > 0 && (
          <div className="mt-8 lg:mt-12">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h3 className="text-h3 font-bold">Weiterlesen im Wärmepumpen-Ratgeber</h3>
              <Link href="/ratgeber/waermepumpe" className="inline-flex min-h-11 items-center font-semibold underline decoration-signal decoration-2 underline-offset-[6px]">
                Alle Artikel zur Wärmepumpe
              </Link>
            </div>
            <ul className="wisch mt-3 [--wisch:68%] md:mt-5 md:grid md:grid-cols-4 md:gap-5">
              {guides.map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="lift group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-keramik">
                    <Img
                      image={g.image}
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                      className="aspect-[4/3] rounded-card"
                      imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-settle) group-hover:scale-105 motion-reduce:transition-none"
                    />
                    <p className="mt-3 text-sm text-keramik/70">{g.label}</p>
                    <p className="mt-1 font-bold leading-snug underline decoration-transparent underline-offset-4 group-hover:decoration-current">{g.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
