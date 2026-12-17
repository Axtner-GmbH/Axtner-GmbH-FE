import { getBudgetRules } from "@/lib/data";
import { ladeZiele } from "@/components/content/ziele";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { badSteps } from "@/lib/validation/forms";
import { PlanningTools } from "@/components/blocks/PlanningTools";
import { JsonLd } from "@/components/seo/JsonLd";
import { BadBudgetWizard } from "@/components/forms/BadBudgetWizard";
import { WerkzeugBuehne } from "@/components/planungshilfen/WerkzeugBuehne";
import { BildBanner } from "@/components/planungshilfen/BildBanner";
import { LinkButton } from "@/components/ui/Button";
import { img } from "@/content/images";
import { Checkliste } from "@/components/planungshilfen/Checkliste";
import { Blocks } from "@/components/blocks/Blocks";
import { budgetAblauf, budgetBlocks, budgetPosten } from "@/content/pages/planungshilfen";

export const metadata = pageMetadata({ ...pageMeta.badBudget, path: "/leistungen/planungshilfen/bad-budgetkalkulator" });

/** The calculator is the hero: the page opens on the first question (light limestone tone, water line). */
export default async function BadBudgetPage() {
  const [rules] = await Promise.all([getBudgetRules(), ladeZiele()]);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Planungshilfen", href: "/leistungen/planungshilfen" },
    { name: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <BildBanner
        crumbs={crumbs}
        line="bg-wasser"
        h1="Was kostet Ihr neues Bad?"
        text="Drei Dinge bestimmen den Preis Ihres Bades. Sechs kurze Fragen genügen, dann sehen Sie Ihren unverbindlichen Preisrahmen – kostenlos und ohne Anmeldung."
        cards={[
          { title: "Größe", text: "Bis 8 m², 8 bis 15 m² oder mehr – und wie viele Bäder.", image: img("ratgeber-bad-masse-im-bad", "Helles Bad in Frontalansicht mit wandhängendem WC, Waschtisch und bodengleicher Dusche, ein aufgeklappter Zollstock auf dem Boden zeigt die freie Bewegungsfläche", "4:5"), href: "#rechner", action: "Angeben" },
          { title: "Ausstattung", text: "Fliesen, Armaturen, Keramik und Möbel nach Ihrem Budget.", image: img("ratgeber-bad-fliesen-auswahl", "Großformatige, matte Bodenfliesen in warmem Greige neben glasierten Wandfliesen in Sandtönen", "4:5"), href: "#rechner", action: "Angeben" },
          { title: "Umfang", text: "Sanierung im Bestand oder neues Bad im Neubau.", image: img("ratgeber-bad-badsanierung-kosten", "Rohbauzustand eines Badezimmers mit neuen Wasserleitungen und Vorwandelementen", "4:5"), href: "#rechner", action: "Angeben" },
          { title: "Ihr Preisrahmen", text: "Sofort nach sechs Fragen – bevor Sie Kontaktdaten angeben.", image: img("bad-budget", "Helles, modernes Bad mit bodengleicher Dusche und Holzwaschtisch", "4:5"), href: "#rechner", action: "Jetzt berechnen", chip: "2–3 Min.", icon: "clock" },
        ]}
      >
        <LinkButton href="#rechner" arrow className="rounded-card px-6 py-3.5">
          Preisrahmen berechnen
        </LinkButton>
        <LinkButton href="/leistungen/planungshilfen/3d-planer" variant="outline-light" arrow className="rounded-card px-6 py-3.5">
          Bad in 3D planen
        </LinkButton>
      </BildBanner>
      <WerkzeugBuehne
        id="rechner"
        heading="Ihr Preisrahmen in sechs Fragen"
        text="Sechs kurze Fragen, dann sehen Sie Ihren unverbindlichen Preisrahmen – kostenlos, ohne Anmeldung und bevor Sie Kontaktdaten angeben."
        questions={Object.values(badSteps).map((s) => s.question)}
        after="Danach sehen Sie Ihren Preisrahmen. Kontaktdaten geben Sie nur an, wenn Sie ein Angebot möchten."
        facts={{
          heading: "Was den Preis bewegt",
          items: [
            "Größe des Bades und Zahl der Bäder",
            "Ausstattung: Fliesen, Armaturen, Keramik und Möbel",
            "Sanierung im Bestand oder Bad im Neubau",
            "Zustand der Leitungen hinter Wand und Boden",
          ],
        }}
        links={[
          { label: "Badsanierung: Kosten im Überblick", href: "/ratgeber/bad/badsanierung-kosten" },
          { label: "Förderung für die Badsanierung", href: "/foerderung/foerderung-badsanierung" },
          { label: "Checkliste Badplanung", href: "/ratgeber/bad/badplanung-checkliste" },
        ]}
        note="Der Preisrahmen ist eine unverbindliche Orientierung auf Basis typischer Projekte. Ihr verbindliches Angebot erstellen wir nach einem Termin vor Ort."
      >
        <BadBudgetWizard rules={rules} />
      </WerkzeugBuehne>
      <Checkliste id="posten" data={budgetPosten} tone="bg-keramik" />
      <Blocks blocks={[budgetAblauf, ...budgetBlocks]} prev="keramik" />
      <PlanningTools heading="Hier finden Sie weitere Planungshilfen:" exclude={["bad-budgetkalkulator"]} />
    </>
  );
}
