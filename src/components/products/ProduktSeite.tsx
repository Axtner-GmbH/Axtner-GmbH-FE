import Link from "next/link";
import type { Product } from "@/lib/data/types";
import { kategorieVon, ratgeberNachTyp } from "@/content/catalog-kategorien";
import { roomLabels } from "@/content/catalog-labels";
import { missingPhotos } from "@/content/catalog-photos";
import { breadcrumbLd } from "@/lib/seo";
import { isPublishedPath } from "@/lib/routes";
import { aehnliche, angaben, dazu, einleitung } from "@/lib/produkte/angaben";
import { farbeVon, masseText, toCards, type CardProduct } from "@/lib/produkte/katalog";
import { produktLd } from "@/lib/produkte/ld";
import { alsEintrag, anfrageHref } from "@/lib/produkte/merkeintrag";
import { formatPrice } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { AnfrageAblauf } from "./AnfrageAblauf";
import { MerkButton } from "./MerkButton";
import { ProductCard } from "./ProductCard";
import { ProductDetailClient } from "./ProductDetailClient";

type Zeile = [string, string];

function Tabelle({ zeilen }: { zeilen: Zeile[] }) {
  return (
    <dl className="divide-y divide-fuge border-y border-fuge">
      {zeilen.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[minmax(7.5rem,2fr)_3fr] gap-4 py-3 text-sm">
          <dt className="text-schiefer">{k}</dt>
          <dd className="min-w-0 font-semibold tabular-nums [overflow-wrap:anywhere]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Reihe({ id, title, text, products }: { id: string; title: string; text?: string; products: CardProduct[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-h3 font-bold">
        {title}
      </h2>
      {text && <p className="measure mt-2 text-schiefer">{text}</p>}
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
        {products.map((r) => (
          <li key={r.slug}>
            <ProductCard product={r} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Product page: what it is, what we know for certain, what happens next, what else fits. */
export function ProduktSeite({ product: p, alle }: { product: Product; alle: Product[] }) {
  const karten = new Map(toCards(alle).map((c) => [c.slug, c]));
  const karte = karten.get(p.slug) ?? toCards([p])[0];
  const alsKarten = (list: Product[]) => list.flatMap((r) => karten.get(r.slug) ?? []);
  const kategorie = kategorieVon(p.category);
  const eintrag = alsEintrag(karte);
  const farbe = farbeVon(p);
  const masse = masseText(p.manufacturerDims);
  // the manufacturer lists the same three numbers in another order: one labelled row is enough
  const zahlen = (s: string) => (s.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join();
  const masseGleich = !p.approxDimensions && zahlen(masse ?? "") === zahlen(`${p.width} ${p.depth} ${p.height}`);
  const text = einleitung(p);
  const details = angaben(p);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Produkte", href: "/produkte" },
    ...(kategorie ? [{ name: kategorie.name, href: `/produkte/${kategorie.slug}` }] : []),
    { name: p.name, href: `/produkte/${p.slug}` },
  ];
  const fakten: Zeile[] = [["Hersteller", p.brand]];
  fakten.push(["Art", p.productType ?? p.categoryLabel]);
  if (farbe) fakten.push(["Ausführung", farbe]);
  if (masse && !masseGleich) fakten.push(["Maße laut Hersteller", masse]);
  fakten.push(
    p.approxDimensions
      ? ["Ungefähre Maße im 3D-Planer (B × T × H)", `ca. ${p.width} × ${p.depth} × ${p.height} mm`]
      : [masseGleich ? "Maße laut Hersteller (B × T × H)" : "Maße (B × T × H)", `${p.width} × ${p.depth} × ${p.height} mm`],
  );
  if (karte.sku) fakten.push(["Artikelnummer", karte.sku]);
  if (p.manufacturerNumber) fakten.push(["Herstellernummer", p.manufacturerNumber]);
  fakten.push(["Räume", p.roomTypes.map((r) => roomLabels[r]).join(", ")]);

  const links = [...ratgeberNachTyp.filter(([re]) => re.test(p.productType ?? "")).map(([, l]) => l), ...(kategorie ? [...kategorie.ratgeber, kategorie.leistung] : [])]
    .filter((l, i, a) => isPublishedPath(l.href) && a.findIndex((x) => x.href === l.href) === i)
    .slice(0, 4);
  const gleich = alsKarten(aehnliche(p, alle));
  const passend = alsKarten(dazu(p, alle));
  const texte = details.absaetze.length + details.punkte.length > 0;

  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), produktLd(p, karte.sku, text)]} />
      <section className="pb-16 pt-8 md:pb-20 md:pt-10">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <div className="mt-6 grid gap-x-16 gap-y-8 lg:mt-10 lg:grid-cols-2">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <ProductDetailClient product={p} missingPhotos={process.env.NODE_ENV === "development" ? missingPhotos(p.slug) : []} />
            </div>
            <div className="min-w-0">
              <h1 className="text-h2 font-bold lg:text-display">{p.name}</h1>
              <p className="measure mt-4 text-lg text-schiefer">{text}</p>
              <p className="mt-6 text-xl font-bold">{formatPrice(p.price, "ab ")}</p>
              <p className="measure mt-1 text-sm text-schiefer">
                {p.price > 0 ? "Den genauen Preis für Ihre Ausführung nennen wir im Angebot." : "Der Preis hängt von Ausführung, Zubehör und Montage ab. Sie erhalten ihn mit Ihrem Angebot."}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <LinkButton href={anfrageHref(eintrag)}>Angebot anfragen</LinkButton>
                <MerkButton produkt={eintrag} />
              </div>
              <p className="mt-3">
                <Link href={`/leistungen/planungshilfen/3d-planer?produkt=${p.slug}`} className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                  Im 3D-Planer verwenden
                </Link>
              </p>

              <h2 className="mb-4 mt-8 text-h3 font-bold">Auf einen Blick</h2>
              <Tabelle zeilen={fakten} />
              {p.approxDimensions && (
                <p className="mt-4 border-l-2 border-kupfer pl-4 text-sm text-schiefer">
                  Die ungefähren Maße dienen nur der Planung in 3D. Bitte richten Sie Anschlüsse oder Nischen nicht danach ein: Die verbindlichen Maße nennen wir Ihnen mit dem Angebot.
                </p>
              )}
            </div>
          </div>

          {(texte || details.fakten.length > 0) && (
            <section aria-labelledby="details" className="mt-14 border-t border-fuge pt-10">
              <h2 id="details" className="text-h3 font-bold">
                Angaben des Herstellers
              </h2>
              <div className="mt-6 grid gap-x-16 gap-y-8 lg:grid-cols-2">
                {texte && (
                  <div className="measure space-y-4 text-schiefer">
                    {details.absaetze.map((a) => (
                      <p key={a}>{a}</p>
                    ))}
                    {details.punkte.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-5 marker:text-schiefer/60">
                        {details.punkte.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                {details.fakten.length > 0 && (
                  <div>
                    <Tabelle zeilen={details.fakten} />
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </section>

      <div className="border-y border-fuge bg-kalk">
        <div className="container-x py-14">
          <AnfrageAblauf id="ablauf" />
          {links.length > 0 && (
            <div className="mt-10 flex flex-col gap-x-8 gap-y-1 border-t border-fuge pt-6 md:flex-row md:flex-wrap md:items-center">
              <p className="font-bold">Mehr dazu</p>
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                  {l.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {gleich.length + passend.length > 0 && (
        <div className="section-y">
          <div className="container-x space-y-16">
            {gleich.length > 0 && <Reihe id="aehnlich" title="Ähnliche Produkte" products={gleich} />}
            {passend.length > 0 && <Reihe id="dazu" title="Dazu ansehen" text="Ob Teile verschiedener Hersteller technisch zusammenpassen, prüfen wir vor dem Angebot." products={passend} />}
            {kategorie && (
              <LinkButton href={`/produkte/${kategorie.slug}`} variant="outline">
                Alle {kategorie.name} ansehen
              </LinkButton>
            )}
          </div>
        </div>
      )}
    </>
  );
}
