import Link from "next/link";
import { RECHNER_STAND } from "@/lib/data/rechner";
import { ladeZiele } from "@/components/content/ziele";
import { RECHNER } from "@/lib/rechner/katalog";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";
import { img } from "@/content/images";
import { PageHero } from "@/components/blocks/PageHero";
import { Blocks } from "@/components/blocks/Blocks";
import { SectionTitle } from "@/components/blocks/SectionTitle";
import { JsonLd } from "@/components/seo/JsonLd";
import { Img } from "@/components/ui/Img";

const TITLE = "Rechner für Heizung & Bad: kostenlos online | Axtner";
const DESCRIPTION =
  "Wärmepumpenkosten, Förderung, Heizkostenvergleich, Fliesenbedarf und Heizlast: unsere kostenlosen Rechner mit offen gelegten Annahmen und Quellen.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner", image: img("rechner", "").src });

const BAD_BUDGET = {
  href: "/leistungen/planungshilfen/bad-budgetkalkulator",
  title: "Bad-Budgetkalkulator",
  text: "Größe, Ausstattung und Umfang wählen und einen unverbindlichen Preisrahmen für Ihr neues Bad erhalten.",
  image: { name: "bad-budget", alt: "Helles, modernes Bad mit bodengleicher Dusche und Holzwaschtisch" },
};

export default async function RechnerHubPage() {
  await ladeZiele();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Rechner", href: "/rechner" },
  ];
  const items = [...RECHNER.map((r) => ({ href: `/rechner/${r.slug}`, title: r.title, text: r.text, image: r.image })), BAD_BUDGET];

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Rechner für Heizung und Bad",
    description: DESCRIPTION,
    url: absoluteUrl("/rechner"),
    inLanguage: "de-DE",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(it.href), name: it.title })),
    },
  };

  return (
    <>
      <JsonLd data={[ld, breadcrumbLd(crumbs)]} />
      <PageHero
        eyebrow="Kostenlos und ohne Anmeldung"
        heading="Rechner für Heizung und Bad"
        text="Rechnen Sie Ihr Projekt vorab durch – mit Ihren eigenen Zahlen und offen gelegten Annahmen. Ergebnisse sehen Sie sofort, ohne Kontaktdaten."
        image={img("rechner", "Zollstock, Fliesenmuster und ein Thermostatkopf auf einer Fensterbank im Morgenlicht")}
        breadcrumbs={crumbs}
        compact
      />

      <section className="section-y">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <h2 className="font-display text-h2 font-bold">Ehrliche Zahlen statt Lockangebote</h2>
          <div className="space-y-5 text-lead text-ink-700">
            <p data-answer-first="">
              Unsere Rechner beantworten die Fragen, die vor jeder Heizungs- oder Badentscheidung stehen: Was kostet der Betrieb einer Wärmepumpe? Wie hoch
              ist die Förderung? Welche Heizung ist mit Ihren Preisen am günstigsten? Wie viele Fliesen brauchen Sie, und wie groß muss die neue Heizung sein?
            </p>
            <p>
              Jeder Rechner zeigt seine Formel, alle Annahmen mit Quelle und Stand ({RECHNER_STAND}) und seine Grenzen. Wo es keinen belegten Wert gibt,
              setzen wir keinen an – dann tragen Sie Ihren eigenen Wert ein, etwa den Strompreis aus Ihrer Rechnung.
            </p>
          </div>
        </div>
      </section>

      <section className="section-y bg-kalk">
        <div className="container-x">
          <SectionTitle title="Unsere Rechner" intro="Alle Rechner sind kostenlos und funktionieren ohne Anmeldung. Ihre Eingaben bleiben in Ihrem Browser." />
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <li key={it.href} className="overflow-hidden rounded-card border border-fuge bg-keramik transition-colors duration-(--duration-micro) hover:border-schiefer">
                <Link href={it.href} className="group block h-full">
                  <Img
                    image={img(it.image.name, it.image.alt, "16:9")}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="aspect-[16/9]"
                  />
                  <div className="p-7">
                    <h3 className="font-display text-h3 font-bold underline decoration-transparent underline-offset-4 group-hover:decoration-ink">{it.title}</h3>
                    <p className="mt-3 text-schiefer">{it.text}</p>
                    <span className="label mt-5 block text-wasser">Rechner öffnen</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Blocks
        blocks={[
          {
            type: "related",
            heading: "Hintergründe in unseren Ratgebern",
            items: [
              { label: "Ratgeber Wärmepumpe", href: "/ratgeber/waermepumpe", text: "Kosten, Technik und Eignung im Bestand." },
              { label: "Ratgeber Heizung", href: "/ratgeber/heizung", text: "Heizungstausch, Heizsysteme und Effizienz." },
              { label: "Ratgeber Bad", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf einer Badsanierung." },
              { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "KfW, BAFA, Pflegekasse und Steuerbonus im Überblick." },
              { label: "Planungshilfen", href: "/leistungen/planungshilfen", text: "3D-Planer, Assistenten und Kalkulator." },
            ],
          },
          {
            type: "cta",
            heading: "Lieber persönlich durchrechnen?",
            text: "Wir beraten Sie vor Ort im Unterallgäu oder per Videoberatung und rechnen Ihr Projekt mit echten Angebotspreisen durch.",
            primary: { label: "Heizungsanfrage-Assistent starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
            secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
          },
        ]}
      />
    </>
  );
}
