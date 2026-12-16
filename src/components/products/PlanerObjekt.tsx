import type { Product } from "@/lib/data/types";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { LinkButton } from "@/components/ui/Button";

/** Furniture and decor of the 3D planner that Axtner does not sell. The planner links here; no price, no enquiry, not indexed. */
export function PlanerObjekt({ product: p }: { product: Product }) {
  return (
    <section className="section-y">
      <div className="container-x">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Produkte", href: "/produkte" },
            { name: p.name, href: `/produkte/${p.slug}` },
          ]}
        />
        <h1 className="mt-8 text-display font-bold">{p.name}</h1>
        <p className="measure mt-5 text-lg text-schiefer">
          Dieses Objekt gibt es nur im 3D-Planer. Es hilft Ihnen, Ihren Raum realistisch einzurichten, gehört aber nicht zu unserem Sortiment.
        </p>
        <p className="mt-4 tabular-nums text-schiefer">
          Größe im Planer (B × T × H): {p.width} × {p.depth} × {p.height} mm
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <LinkButton href="/leistungen/planungshilfen/3d-planer">Zum 3D-Planer</LinkButton>
          <LinkButton href="/produkte" variant="outline">
            Produkte ansehen
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
