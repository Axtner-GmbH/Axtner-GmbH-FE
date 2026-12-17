import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { ladeZiele } from "@/components/content/ziele";
import { pageMeta } from "@/content/pages/misc";
import { heizungSteps } from "@/lib/validation/forms";
import { PlanningTools } from "@/components/blocks/PlanningTools";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeizungWizard } from "@/components/forms/HeizungWizard";
import { WerkzeugBuehne } from "@/components/planungshilfen/WerkzeugBuehne";
import { BildBanner } from "@/components/planungshilfen/BildBanner";
import { LinkButton } from "@/components/ui/Button";
import { img } from "@/content/images";
import { Checkliste } from "@/components/planungshilfen/Checkliste";
import { Blocks } from "@/components/blocks/Blocks";
import { heizungAblauf, heizungBlocks, heizungVorbereitung } from "@/content/pages/planungshilfen";

export const metadata = pageMetadata({ ...pageMeta.heizungsanfrage, path: "/leistungen/planungshilfen/heizungsanfrage-assistent" });

/** The assistant is the hero: the page opens on the first question (dark tone, copper heat line). */
export default async function HeizungsanfragePage() {
  await ladeZiele();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Planungshilfen", href: "/leistungen/planungshilfen" },
    { name: "Heizungsanfrage-Assistent", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <BildBanner
        crumbs={crumbs}
        line="bg-kupfer"
        h1="Ihre neue Heizung beginnt mit einer Anfrage"
        text="Drei kurze Fragen zu Ihrem Haus, dann melden wir uns mit einer ersten Einschätzung und einem Terminvorschlag – kostenlos und unverbindlich."
        cards={[
          { title: "Ihr Haus", text: "Etagenwohnung, Reihenhaus, Ein-, Zwei- oder Mehrfamilienhaus.", image: img("ratgeber-waermepumpe-altbau", "Älteres Einfamilienhaus mit Satteldach und Außeneinheit einer Wärmepumpe im Garten", "4:5"), href: "#assistent", action: "Anfrage starten" },
          { title: "Ihre Heizung heute", text: "Heizraum, Heizkörper und Verbrauch sehen wir uns vor Ort an.", image: img("gasheizung-technik", "Technikraum mit Gas-Brennwerttherme und Speicher", "4:5"), href: "#assistent", action: "Anfrage starten" },
          { title: "Ihre neue Heizung", text: "Wärmepumpe, Hybrid, Pellets oder Solarthermie – passend zum Haus.", image: img("heizungsanfrage", "Moderner Heizungsraum mit Wärmepumpen-Inneneinheit und gedämmten Leitungen", "4:5"), href: "#assistent", action: "Anfrage starten", chip: "2–3 Min.", icon: "clock" },
          { title: "Ihre Förderung", text: "Das förderfähige Angebot und die Bestätigung zum Antrag erstellen wir.", image: img("foerderung-heizung", "Neu installierte Wärmepumpen-Inneneinheit im Technikraum, daneben ein Ordner mit Unterlagen für den Förderantrag", "4:5"), href: "/foerderung/heizungsfoerderung", action: "Förderung ansehen" },
        ]}
      >
        <LinkButton href="#assistent" arrow className="rounded-card px-6 py-3.5">
          Heizung anfragen
        </LinkButton>
        <LinkButton href="/rechner/heizungsfoerderung" variant="outline-light" arrow className="rounded-card px-6 py-3.5">
          Förderung berechnen
        </LinkButton>
      </BildBanner>
      <WerkzeugBuehne
        id="assistent"
        flow="bg-kupfer"
        heading="Ihre Heizungsanfrage in drei Fragen"
        text="Ein paar Angaben genügen, damit wir uns gezielt vorbereiten. Wir melden uns mit einer ersten Einschätzung und einem Terminvorschlag."
        questions={[...Object.values(heizungSteps).map((s) => s.question), "Wie erreichen wir Sie?"]}
        after="Technische Details zu Haus und Heizung klären wir danach gemeinsam – am Telefon oder vor Ort."
        links={[
          { label: "Neue Heizung: der große Ratgeber", href: "/ratgeber/heizung" },
          { label: "Heizung tauschen: so läuft es ab", href: "/ratgeber/heizung/heizung-tauschen-ablauf" },
          { label: "Förderung für die neue Heizung", href: "/foerderung/heizungsfoerderung" },
          { label: "Förderrechner Heizung", href: "/rechner/heizungsfoerderung" },
        ]}
      >
        <HeizungWizard />
      </WerkzeugBuehne>
      <Checkliste id="vorbereitung" data={heizungVorbereitung} flow="bg-kupfer" tone="bg-keramik" />
      <Blocks blocks={[heizungAblauf, ...heizungBlocks]} prev="keramik" trade="heizung" />
      <PlanningTools heading="Hier finden Sie weitere Planungshilfen:" exclude={["heizungsanfrage-assistent"]} />
    </>
  );
}
