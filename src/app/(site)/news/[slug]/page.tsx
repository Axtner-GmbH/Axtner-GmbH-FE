import { notFound } from "next/navigation";
import { getNews, getNewsArticle, getSettings } from "@/lib/data";
import { breadcrumbLd, newsLd, pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/blocks/PageHero";
import { Cta } from "@/components/blocks/Blocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { NewsCard } from "@/components/news/NewsCard";
import { Icon } from "@/components/ui/Icon";
import { formatDate, vtName } from "@/lib/utils";
import { RichNodes } from "@/components/content/RichNodes";
import { RichText } from "@/components/content/RichText";
import { ladeZiele } from "@/components/content/ziele";
import type { NewsArticle } from "@/lib/data/types";
import { KEIN_EINTRAG, mindestensEins } from "@/lib/static-params";

/** Related Ratgeber/service pages per news category (wave 1: news link into the topic clusters). Unpublished targets are skipped. */
const RELATED_BY_CATEGORY: Record<NewsArticle["category"], { label: string; href: string; text?: string }[]> = {
  Bad: [
    { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf" },
    { label: "Badmodernisierung mit Axtner", href: "/leistungen/bad/badmodernisierung", text: "Ihr Bad aus einer Hand" },
  ],
  Heizung: [
    { label: "Neue Heizung: der große Ratgeber", href: "/ratgeber/heizung", text: "Heizungsarten im Vergleich" },
    { label: "Heizungsmodernisierung mit Axtner", href: "/leistungen/heizung/heizungsmodernisierung", text: "Beratung, Planung, Einbau" },
  ],
  Küche: [
    { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Trinkwasser und Warmwasser" },
    { label: "Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser", text: "Filter, Enthärtung, Installation" },
  ],
  Haustechnik: [{ label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Alle Anlagen im Überblick" }],
};
const RELATED_BY_SLUG: Record<string, { label: string; href: string; text?: string }[]> = {
  "dusch-wc-nachruesten": [{ label: "WC-Arten im Vergleich", href: "/ratgeber/bad/wc-arten", text: "Wand-WC, spülrandlos, Dusch-WC" }],
  "barrierefreies-bad": [
    { label: "Barrierefreies Bad vom Fachbetrieb", href: "/leistungen/bad/barrierefreies-bad", text: "Umbau nach DIN 18040-2" },
    { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "Pflegekasse, KfW, Steuerbonus" },
  ],
  "gas-hybridheizung": [
    { label: "Heizen mit Gas und Hybrid", href: "/leistungen/heizung/heizen-mit-gas", text: "Brennwert und Hybrid vom Fachbetrieb" },
    { label: "Hybridheizung erklärt", href: "/ratgeber/heizung/hybridheizung", text: "Wärmepumpe und Gas kombiniert" },
  ],
  "broetje_waermepumpe_eco1": [
    { label: "Wärmepumpe: der große Ratgeber", href: "/ratgeber/waermepumpe", text: "Technik, Kosten und Eignung" },
    { label: "Wärmepumpe vom Fachbetrieb", href: "/leistungen/heizung/waermepumpe", text: "Planung, Einbau und Förderantrag" },
  ],
  "froeling-die-kombiheizung-fuer-pellets-und-holz": [
    { label: "Pelletheizung vom Fachbetrieb", href: "/leistungen/heizung/pelletheizung", text: "Kessel, Lager und Speicher aus einer Hand" },
    { label: "Regenerativ heizen", href: "/leistungen/heizung/regenerativ-heizen", text: "Wärmepumpe, Pellets, Solar im Überblick" },
  ],
};

export async function generateStaticParams() {
  const { items } = await getNews(1, 1000);
  return mindestensEins(items.map((n) => ({ slug: n.slug })), { slug: KEIN_EINTRAG });
}

/** Keyword map: news titles ≤ 65 chars, brand suffix only when it fits. */
function newsTitle(t: string) {
  const branded = `${t} | Axtner`;
  return branded.length <= 65 ? branded : t;
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const a = await getNewsArticle(slug);
  if (!a) return {};
  // Self-referencing canonical (the old page had a wrong canonical to /news/vigour-individual-grace).
  return pageMetadata({ title: newsTitle(a.seoTitle ?? a.title), description: a.description, path: `/news/${a.slug}`, image: a.cover.src, type: "article" });
}

export default async function NewsArticlePage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const [article, settings, { items }] = await Promise.all([getNewsArticle(slug), getSettings(), getNews(1, 100), ladeZiele()]);
  if (!article) notFound();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Aktuelles", href: "/ueber-uns/aktuelles" },
    { name: article.cardTitle, href: `/news/${article.slug}` },
  ];
  const more = items.filter((n) => n.slug !== article.slug).slice(0, 3);

  return (
    <>
      <JsonLd data={[newsLd(article, settings), breadcrumbLd(crumbs)]} />
      <PageHero eyebrow={article.category} heading={article.h1} image={article.cover} breadcrumbs={crumbs} transitionName={vtName(`/news/${article.slug}`)} compact />
      <article className="section-y">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-[14rem_1fr]">
          <aside className="text-sm">
            <dl className="space-y-4 border-t border-fuge pt-4">
              <div>
                <dt className="label text-schiefer">Veröffentlicht am</dt>
                <dd className="tabular-nums">
                  <time dateTime={article.publishedOn}>{formatDate(article.publishedOn)}</time>
                </dd>
              </div>
              {article.brand && (
                <div>
                  <dt className="label text-schiefer">Marke</dt>
                  <dd>{article.brand}</dd>
                </div>
              )}
            </dl>
          </aside>
          <div className="prose-axtner max-w-3xl">
            <p className="text-lead font-semibold text-ink">{article.excerpt}</p>
            {article.body.map((n, i) => {
              if (n.type === "h2") return <h2 key={i}>{n.text}</h2>;
              if (n.type === "h3") return <h3 key={i}>{n.text}</h3>;
              if (n.type === "ul")
                return (
                  <ul key={i}>
                    {n.items.map((it) => (
                      <li key={it}>
                        <RichText text={it} />
                      </li>
                    ))}
                  </ul>
                );
              return (
                <p key={i}>
                  <RichText text={n.text} />
                </p>
              );
            })}
            {article.manufacturerLinks.length > 0 && (
              <>
                <h2>Mehr Infos vom Hersteller</h2>
                <ul className="!list-none !pl-0">
                  {article.manufacturerLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                        {l.label} <Icon name="external" className="size-4" />
                        <span className="sr-only">(externer Link)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </article>
      <section className="pb-16">
        <div className="container-x prose-axtner max-w-5xl">
          <RichNodes nodes={[{ type: "links", title: "Weiterlesen im Ratgeber", items: [...(RELATED_BY_SLUG[article.slug] ?? []), ...RELATED_BY_CATEGORY[article.category]] }]} />
        </div>
      </section>
      <Cta block={{ type: "cta", heading: "Interesse geweckt?", text: "Wir beraten Sie gerne persönlich – in Bad Wörishofen, bei Ihnen zu Hause oder in der Ausstellung.", primary: { label: "Beratung anfragen", href: "/kontakt" }, secondary: { label: settings.phone, href: settings.phoneHref } }} />
      <section className="section-y bg-kalk">
        <div className="container-x">
          <h2 className="text-h2 font-bold">Weitere News</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {more.map((n) => (
              <li key={n.slug}>
                <NewsCard article={n} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
