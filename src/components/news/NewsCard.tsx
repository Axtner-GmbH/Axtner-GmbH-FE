import Link from "next/link";
import { ViewTransition } from "react";
import type { NewsArticle } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { cn, formatDate, vtName } from "@/lib/utils";

export function NewsCard({ article, className, headingLevel = "h3" }: { article: NewsArticle; className?: string; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <Link href={`/news/${article.slug}`} className={cn("group block", className)} data-cursor-label="Lesen">
      <ViewTransition name={vtName(`/news/${article.slug}`)}>
        <Img
          image={article.cover}
          sizes="(min-width: 1024px) 30vw, 80vw"
          className="aspect-[16/10] rounded-card"
        />
      </ViewTransition>
      <div className="mt-4 flex items-center gap-3 text-sm text-schiefer">
        <span className="font-semibold text-ink">{article.category}</span>
        <time dateTime={article.publishedOn}>{formatDate(article.publishedOn)}</time>
      </div>
      <H className="mt-2 text-lg font-bold leading-snug underline decoration-transparent underline-offset-4 transition-[text-decoration-color] group-hover:decoration-ink">{article.cardTitle}</H>
      <p className="mt-2 line-clamp-2 text-sm text-schiefer">{article.excerpt}</p>
    </Link>
  );
}
