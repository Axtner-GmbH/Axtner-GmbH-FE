import Link from "next/link";
import type { Kategorie } from "@/content/catalog-kategorien";
import type { CardProduct } from "@/lib/produkte/katalog";
import { ProductThumb } from "./ProductCard";

/** The shelf: one real product per category, standing on a common line. Way into the category pages. */
export function KategorieRegal({ kategorien, products }: { kategorien: Kategorie[]; products: CardProduct[] }) {
  return (
    <nav aria-label="Produktkategorien">
      <ul className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-5 xl:grid-cols-9">
        {kategorien.map((k) => {
          const eigene = products.filter((p) => p.category === k.category);
          const bild = eigene.find((p) => p.productType === k.typen?.[0] && p.image) ?? eigene.find((p) => p.image) ?? eigene[0];
          return (
            <li key={k.slug}>
              <Link href={`/produkte/${k.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-fuge bg-white transition-colors duration-(--duration-micro) hover:border-ink">
                <span className="block aspect-square">
                  <ProductThumb product={bild} sizes="(min-width: 1280px) 10vw, (min-width: 768px) 18vw, 30vw" />
                </span>
                <span className="mt-auto border-t border-fuge bg-keramik px-2 py-2 text-[0.8125rem] font-bold leading-tight sm:px-3 sm:text-sm">
                  <span className="underline-offset-4 group-hover:underline">{k.name}</span>
                  <span className="block font-normal tabular-nums text-schiefer">
                    {eigene.length}
                    <span className="sr-only"> {eigene.length === 1 ? "Produkt" : "Produkte"}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Other categories as one line of links (scrolls sideways on phones). */
export function KategorieLeiste({ kategorien, aktuell }: { kategorien: Kategorie[]; aktuell: string }) {
  return (
    <nav aria-label="Weitere Kategorien" className="-mx-(--pad-x) overflow-x-auto px-(--pad-x) py-1 [scrollbar-width:none]">
      <ul className="flex gap-2">
        {kategorien.map((k) => (
          <li key={k.slug} className="shrink-0">
            <Link
              href={`/produkte/${k.slug}`}
              aria-current={k.slug === aktuell ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-card border border-schiefer/50 px-4 text-sm font-semibold hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-keramik"
            >
              {k.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
