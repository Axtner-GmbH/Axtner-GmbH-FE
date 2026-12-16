import { getSettings } from "@/lib/data";
import Link from "next/link";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";
import { SectionTitle } from "@/components/blocks/SectionTitle";
import { Accordion } from "@/components/ui/Accordion";
import { LinkButton } from "@/components/ui/Button";
import { pageMeta } from "@/content/pages/misc";
import { img } from "@/content/images";
import { PageHero } from "@/components/blocks/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContactForm } from "@/components/forms/ContactForm";
import { Icon } from "@/components/ui/Icon";
import { Anfahrt } from "./Anfahrt";

export const metadata = pageMetadata({ ...pageMeta.kontakt, path: "/kontakt" });

export default async function KontaktPage() {
  const s = await getSettings();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Kontakt", href: "/kontakt" },
  ];
  const address = [s.street, `${s.zip} ${s.city}`].filter(Boolean);
  const ziel = `${s.companyName}, ${address.join(", ")}`;
  // answers only repeat what the site states elsewhere (service area, showrooms, tools)
  const faq = [
    { question: "In welchem Gebiet sind Sie vor Ort?", answer: "Einbau, Wartung und Kundendienst übernehmen wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – etwa 50 Kilometer rund um Bad Wörishofen." },
    { question: "Ich wohne weiter weg. Können Sie trotzdem helfen?", answer: "Ja, mit Online-Badplanung und Videoberatung. Den 3D-Planer, die Rechner und unsere Ratgeber können Sie überall in Deutschland kostenlos nutzen." },
    { question: "Kann ich Bäder in einer Ausstellung ansehen?", answer: "Ja, in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen. Bitte vereinbaren Sie vorher einen Termin, damit wir uns Zeit für Sie nehmen können." },
    { question: "Welche Angaben helfen Ihnen bei einer Anfrage?", answer: "Ihre PLZ, worum es geht und – wenn vorhanden – ein paar Fotos sowie Hersteller und Baujahr Ihrer Heizung. Alles Weitere klären wir im Gespräch." },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      {/* H1 added (the old page had none in the content area) */}
      <PageHero heading="Wir freuen uns auf Ihre Nachricht" text="Rufen Sie uns an, schreiben Sie uns oder nutzen Sie das Formular – wir melden uns schnell und persönlich." image={img("kontakt", "Empfangstheke eines Handwerksbetriebs mit Pflanzen und warmem Licht")} breadcrumbs={crumbs} compact />
      {/* id="anfrage": the footer then links here instead of showing a second form (Footer.tsx) */}
      <section id="anfrage" className="section-y scroll-mt-24">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="text-h2 font-bold">So erreichen Sie uns</h2>
            {/* Contact methods as hairline rows, not cards */}
            <ul className="mt-8 divide-y divide-fuge border-y border-fuge">
              <li>
                <a href={s.phoneHref} className="group flex items-center gap-4 py-6">
                  <Icon name="phone" className="shrink-0 text-schiefer" />
                  <span>
                    <span className="label block text-schiefer">Telefon</span>
                    <span className="figure text-2xl text-ink underline-offset-4 group-hover:underline">{s.phone}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${s.email}`} className="group flex items-center gap-4 py-6">
                  <Icon name="mail" className="shrink-0 text-schiefer" />
                  <span>
                    <span className="label block text-schiefer">E-Mail</span>
                    <span className="text-lg font-bold text-wasser underline-offset-4 group-hover:underline">{s.email}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href="#anfahrt" className="group flex items-center gap-4 py-6">
                  <Icon name="pin" className="shrink-0 text-schiefer" />
                  <span>
                    <span className="label block text-schiefer">Adresse</span>
                    {address.map((zeile) => (
                      <span key={zeile} className="block text-lg font-bold underline-offset-4 group-hover:underline">
                        {zeile}
                      </span>
                    ))}
                  </span>
                </a>
              </li>
              <li className="py-6">
                <p className="flex items-center gap-4 font-bold">
                  <Icon name="clock" className="shrink-0 text-schiefer" /> Öffnungszeiten
                </p>
                <dl className="mt-4 space-y-1 text-sm">
                  {s.openingHours.map((o) => (
                    <div key={o.days} className="flex justify-between gap-4">
                      <dt className="text-schiefer">{o.days}</dt>
                      <dd className="figure font-semibold">{o.hours}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            </ul>
          </div>
          <div className="rounded-card border border-fuge bg-keramik p-6 sm:p-10">
            <h2 className="text-h2 font-bold">Kontaktformular</h2>
            <div className="mt-8">
              <ContactForm source="kontakt" />
            </div>
          </div>
        </div>
      </section>
      <section id="anfahrt" aria-labelledby="anfahrt-titel" className="scroll-mt-20 bg-kalk py-14 md:py-20">
        <div className="container-x grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="anfahrt-titel" className="text-h2 font-bold">
              Anfahrt
            </h2>
            <address className="mt-5 text-lg not-italic leading-relaxed">
              <strong>{s.companyName}</strong>
              {address.map((zeile) => (
                <span key={zeile} className="block">
                  {zeile}
                </span>
              ))}
            </address>
            <p className="measure mt-4 text-schiefer">Für eine Beratung vereinbaren Sie bitte vorher einen Termin, dann nehmen wir uns Zeit für Sie.</p>
            {/* a plain link: nothing is sent to Google before the visitor follows it */}
            <LinkButton href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ziel)}`} variant="dark" className="mt-6">
              Route in Google Maps öffnen
            </LinkButton>
          </div>
          <Anfahrt ziel={ziel} />
        </div>
      </section>
      <section aria-labelledby="kontakt-faq" className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <SectionTitle id="kontakt-faq" eyebrow="Häufige Fragen" title="Bevor Sie uns schreiben" />
          <Accordion items={faq.map((f) => ({ title: f.question, content: f.answer }))} />
        </div>
        <JsonLd data={faqLd(faq)} />
      </section>
      {/* the quick way for visitors who want numbers first */}
      <section className="border-t border-fuge bg-kalk py-12">
        <div className="container-x flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-2xl text-xl font-semibold">Lieber gleich konkret? Einen ersten Preisrahmen für Ihr Bad erhalten Sie in 2–3 Minuten.</p>
          <div className="flex flex-wrap items-center gap-6">
            <LinkButton href="/leistungen/planungshilfen/bad-budgetkalkulator" arrow>
              Bad-Budget berechnen
            </LinkButton>
            <Link href="/leistungen/planungshilfen" className="font-semibold underline decoration-schiefer/40 underline-offset-4 hover:decoration-ink">
              Alle Planungshilfen
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
