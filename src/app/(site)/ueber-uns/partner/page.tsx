import Link from "next/link";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/data";
import { pageMeta, partners } from "@/content/pages/misc";
import { img } from "@/content/images";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import { SektionHero } from "@/components/ueber-uns/SektionHero";

export const metadata = pageMetadata({ ...pageMeta.partner, path: "/ueber-uns/partner" });

/**
 * Partner page: the partners grouped by what they stand for in our work, each group linked to the matching service
 * page. Names and links come from `partners` (src/content/pages/misc.ts); a name not listed in a group lands in
 * "Weitere Partner", so nothing is ever dropped.
 */
const GROUPS: { title: string; text: string; link?: { label: string; href: string }; names: string[] }[] = [
  {
    title: "Heizung",
    text: "Wärmeerzeuger, Solarthermie, Regelung und Hydraulik.",
    link: { label: "Zu unseren Heizungsleistungen", href: "/leistungen/heizung" },
    names: ["Buderus", "ELCO", "Fröling", "akotec", "Danfoss", "IMI Hydronic"],
  },
  {
    title: "Bad und Sanitär",
    text: "Keramik, Armaturen, Vorwand- und Installationstechnik.",
    link: { label: "Zu unseren Badleistungen", href: "/leistungen/bad" },
    names: ["Geberit", "GROHE", "Ideal Standard", "SCHELL", "VIGOUR", "Viega"],
  },
  {
    title: "Trinkwasser",
    text: "Wasseraufbereitung und Trinkwasserhygiene.",
    link: { label: "Zu Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser" },
    names: ["Grünbeck", "KEMPER"],
  },
  {
    title: "Großhandel und Ausstellung",
    text: "Lieferung, Lager und Produkte zum Ansehen.",
    names: ["Gienger Memmingen", "GUT Birk", "ELEMENTS Kaufbeuren"],
  },
];

export default async function PartnerPage() {
  const settings = await getSettings();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Über uns", href: "/ueber-uns" },
    { name: "Partner", href: "/ueber-uns/partner" },
  ];
  const grouped = new Set(GROUPS.flatMap((g) => g.names));
  const groups = [
    ...GROUPS,
    { title: "Weitere Partner", text: "Weitere Hersteller, mit denen wir zusammenarbeiten.", names: partners.filter((p) => !grouped.has(p.name)).map((p) => p.name) },
  ]
    .map((g) => ({ ...g, items: g.names.map((n) => partners.find((p) => p.name === n)).filter((p): p is (typeof partners)[number] => Boolean(p)) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <SektionHero
        id="partner"
        crumbs={crumbs}
        h1="Unsere Partner"
        lines={["Unsere Partner.", "Marken, die wir kennen."]}
        text="Starke Hersteller und ein zuverlässiger Großhandel, damit Ihr Projekt in Qualität und Termin aufgeht."
        image={img("partner", "Großhandelslager mit Sanitärprodukten")}
        ctas={[
          { label: "Zu den Produkten", href: "/produkte" },
          { label: "Termin vereinbaren", href: "/kontakt" },
        ]}
      />

      {/* why partners matter, in three points */}
      <section aria-labelledby="warum" className="section-y bg-keramik">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="warum" className="text-h2 font-bold">
              Qualität beginnt bei der Auswahl
            </h2>
            <p className="mt-5 text-lg text-ink-700">
              Wir arbeiten mit Herstellern zusammen, deren Produkte wir kennen und denen wir vertrauen, von der Heiztechnik über das
              Trinkwasser bis zum Bad.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-card bg-fuge ring-1 ring-fuge sm:grid-cols-3 lg:col-span-7">
            {[
              { title: "Geprüfte Qualität", text: "Produkte, die wir selbst einbauen und kennen." },
              { title: "Ersatzteile", text: "Verlässliche Versorgung, auch Jahre nach dem Einbau." },
              { title: "Garantie", text: "Garantien direkt vom Hersteller." },
            ].map((p) => (
              <li key={p.title} className="bg-white p-6">
                <Icon name="check" className="text-wasser" />
                <p className="mt-4 font-bold">{p.title}</p>
                <p className="mt-1 text-sm text-ink-700">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* the partners, grouped */}
      <section aria-labelledby="partner-liste" className="section-y border-t border-fuge bg-white">
        <div className="container-x">
          <h2 id="partner-liste" className="text-h2 font-bold">
            {partners.length} Partner, nach Gewerk
          </h2>
          <div className="mt-12 grid gap-14">
            {groups.map((g) => (
              <div key={g.title} className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h3 className="text-2xl font-bold">{g.title}</h3>
                  <p className="mt-2 text-ink-700">{g.text}</p>
                  {"link" in g && g.link && (
                    <Link href={g.link.href} className="mt-4 inline-block font-semibold underline decoration-signal/0 decoration-2 underline-offset-4 hover:decoration-signal">
                      {g.link.label}
                    </Link>
                  )}
                </div>
                <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-card bg-fuge ring-1 ring-fuge sm:grid-cols-3 lg:col-span-8">
                  {g.items.map((p) => (
                    <li key={p.name} className="bg-keramik">
                      {p.url ? (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex h-24 items-center justify-between gap-3 px-5 text-lg font-bold tracking-tight transition-colors duration-(--duration-short) hover:bg-white"
                        >
                          {p.name}
                          <Icon name="external" className="size-4 shrink-0 text-ink-700 transition-transform duration-(--duration-short) group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          <span className="sr-only">(externer Link)</span>
                        </a>
                      ) : (
                        <span className="flex h-24 items-center px-5 text-lg font-bold tracking-tight">{p.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* showroom */}
      <section aria-labelledby="erleben" className="bg-ink text-keramik">
        <div className="grid lg:grid-cols-2">
          <Img image={img("showroom", "Ausstellung mit Badmöbeln, Armaturen und Fliesenmustern", "4:3")} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-[26rem]" />
          <div className="container-x flex flex-col justify-center py-14 lg:px-16">
            <h2 id="erleben" className="text-h2 font-bold">
              Produkte live erleben
            </h2>
            <p className="mt-4 max-w-lg text-lg text-keramik/80">
              Viele Produkte unserer Partner sehen Sie in den ELEMENTS-Ausstellungen in {settings.showrooms.map((s) => s.city).join(" und ")}. Oder stöbern Sie vorab in unserem Katalog.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/produkte" arrow>
                Zu den Produkten
              </LinkButton>
              <LinkButton href="/kontakt" variant="outline-light">
                Termin vereinbaren
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
