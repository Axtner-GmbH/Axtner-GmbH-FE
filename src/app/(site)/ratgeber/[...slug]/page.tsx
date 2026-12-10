import { ArticleView, articleMetadata } from "@/components/content/ArticleView";
import { getArticles } from "@/lib/data";

/** Ratgeber pillars (/ratgeber/<cluster>) and cluster articles (/ratgeber/<cluster>/<thema>). */
export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.filter((a) => a.slug.startsWith("ratgeber/")).map((a) => ({ slug: a.slug.split("/").slice(1) }));
}

export async function generateMetadata({ params }: PageProps<"/ratgeber/[...slug]">) {
  const { slug } = await params;
  return articleMetadata(["ratgeber", ...slug].join("/"));
}

export default async function RatgeberArticlePage({ params }: PageProps<"/ratgeber/[...slug]">) {
  const { slug } = await params;
  return <ArticleView slug={["ratgeber", ...slug].join("/")} />;
}
