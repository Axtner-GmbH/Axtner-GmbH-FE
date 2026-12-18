import { ArticleView, articleMetadata } from "@/components/content/ArticleView";
import { getArticles } from "@/lib/data";
import { KEIN_EINTRAG, mindestensEins } from "@/lib/static-params";

/** Förderung detail pages (/foerderung/<thema>). Unknown addresses get a real 404 in proxy.ts (see isKnownPath). */
export async function generateStaticParams() {
  const articles = await getArticles();
  const params = articles.filter((a) => a.slug.startsWith("foerderung/")).map((a) => ({ slug: a.slug.split("/").slice(1) }));
  return mindestensEins(params, { slug: [KEIN_EINTRAG] });
}

export async function generateMetadata({ params }: PageProps<"/foerderung/[...slug]">) {
  const { slug } = await params;
  return articleMetadata(["foerderung", ...slug].join("/"));
}

export default async function FoerderungArticlePage({ params }: PageProps<"/foerderung/[...slug]">) {
  const { slug } = await params;
  return <ArticleView slug={["foerderung", ...slug].join("/")} />;
}
