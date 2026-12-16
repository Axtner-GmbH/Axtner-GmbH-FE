import { ArticleView, articleMetadata } from "@/components/content/ArticleView";

/** Förderung hub: federal programmes, Pflegekasse, tax bonus. The detail pages are served by [...slug]. */
export function generateMetadata() {
  return articleMetadata("foerderung");
}

export default function FoerderungPage() {
  return <ArticleView slug="foerderung" />;
}
