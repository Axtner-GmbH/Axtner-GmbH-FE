import type { ReactNode } from "react";
import { breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Chrome";

/** Simple text layout for legal pages (noindex – the only noindex pages, finding 0). */
export function LegalPage({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: title, href: path },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <section className="bg-kalk pb-12 pt-20">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-6 text-display font-bold">{title}</h1>
        </div>
      </section>
      <div className="container-x py-16">
        <div className="prose-axtner max-w-3xl">{children}</div>
      </div>
    </>
  );
}

/** Marks text that must be supplied by Axtner (migration from the existing site). */
export function Pending({ children }: { children: ReactNode }) {
  return <p className="rounded-card border border-dashed border-schiefer bg-kalk p-5 text-sm text-schiefer">{children}</p>;
}
