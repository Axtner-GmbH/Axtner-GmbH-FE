import { ArticleView, articleMetadata } from "@/components/content/ArticleView";

/** Förderung hub: federal programmes, Pflegekasse, tax bonus; Bundesländer and detail pages follow in wave 3. */
export function generateMetadata() {
  return articleMetadata("foerderung");
}

export default function FoerderungPage() {
  return <ArticleView slug="foerderung" />;
}
