import { ArticleView, articleMetadata } from "@/components/content/ArticleView";
import { getArticles } from "@/lib/data";
import { KEIN_EINTRAG, mindestensEins } from "@/lib/static-params";

/** Ratgeber pillars (/ratgeber/<cluster>) and cluster articles (/ratgeber/<cluster>/<thema>). */
export async function generateStaticParams() {
  const articles = await getArticles();
  const params = articles.filter((a) => a.slug.startsWith("ratgeber/")).map((a) => ({ slug: a.slug.split("/").slice(1) }));
  return mindestensEins(params, { slug: [KEIN_EINTRAG] });
}

export async function generateMetadata({ params }: PageProps<"/ratgeber/[...slug]">) {
  const { slug } = await params;
  return articleMetadata(["ratgeber", ...slug].join("/"));
}

export default async function RatgeberArticlePage({ params }: PageProps<"/ratgeber/[...slug]">) {
  const { slug } = await params;
  return <ArticleView slug={["ratgeber", ...slug].join("/")} />;
}
