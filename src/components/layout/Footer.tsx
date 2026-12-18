import Link from "next/link";
import type { NavItem, SiteSettings } from "@/lib/data/types";
import { Icon } from "@/components/ui/Icon";
import { KontaktSchritte } from "@/components/home/kontakt/KontaktSchritte";
import { KontaktTitel } from "@/components/home/kontakt/KontaktTitel";
import { KarteSkizze } from "./KarteSkizze";
import { Logo } from "./Logo";
import { OpenStatus } from "./OpenStatus";
import { CookieSettingsLink, QualityToggle } from "./QualityToggle";

const linkClass = "underline decoration-transparent underline-offset-4 hover:decoration-ink";
/** Footer lists: 44 px per link where fingers tap, denser rows for the mouse (still above the 24 px minimum). */
const listClass = "mt-2 text-base lg:mt-4 lg:text-sm";
const itemClass = `flex min-h-11 items-center lg:min-h-8 ${linkClass}`;

export function Footer({ settings, legal, nav }: { settings: SiteSettings; legal: NavItem[]; nav: NavItem[] }) {
  const address = [settings.street, `${settings.zip} ${settings.city}`].filter(Boolean);
  const mapQuery = `${settings.companyName}, ${address.join(", ")}`;
  const leistungen = nav.find((n) => n.href === "/leistungen")?.children ?? [];
  const tools = nav.find((n) => n.href === "/leistungen/planungshilfen")?.children ?? [];
  const ratgeber = nav.find((n) => n.href === "/ratgeber");

  return (
    <footer className="relative text-ink">
      {/* ───────── Three ways to reach us: call, write, visit (map drawn in code, opens a map app on click) ───────── */}
      <section className="section-y bg-ink text-keramik" aria-labelledby="kontakt-titel">
        <div className="container-x">
          <KontaktTitel id="kontakt-titel" text="Drei Wege zu uns" />
          <div className="mt-7 grid gap-10 md:grid-cols-2 lg:mt-10 lg:grid-cols-[1fr_1.35fr_1.25fr] lg:gap-0 lg:divide-x lg:divide-keramik/20">
            <div className="lg:pr-10">
              <h3 className="text-lg font-bold text-keramik">Anrufen</h3>
              <a href={settings.phoneHref} className="figure mt-3 flex min-h-11 w-fit items-center text-3xl underline decoration-transparent underline-offset-4 hover:decoration-keramik">
                {settings.phone}
              </a>
              <OpenStatus hours={settings.openingHours} className="mt-3 font-semibold" />
              <dl className="mt-4 space-y-1 text-sm">
                {settings.openingHours.map((o) => (
                  <div key={o.days} className="flex justify-between gap-3">
                    <dt>{o.days}</dt>
                    <dd className="font-semibold tabular-nums">{o.hours}</dd>
                  </div>
                ))}
              </dl>
              {/* mailto link (audit finding 13) */}
              <a href={`mailto:${settings.email}`} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-transparent underline-offset-4 hover:decoration-keramik">
                <Icon name="mail" className="size-5" /> {settings.email}
              </a>
            </div>
            {/* pages with their own enquiry form (#anfrage) point to it instead of showing a second form here */}
            <div className="md:col-start-2 md:row-span-2 md:row-start-1 lg:px-10 [body:has(#anfrage)_&]:hidden">
              <h3 className="text-lg font-bold text-keramik">Schreiben</h3>
              <div className="mt-4">
                <KontaktSchritte />
              </div>
            </div>
            <div className="hidden md:col-start-2 md:row-span-2 md:row-start-1 lg:px-10 [body:has(#anfrage)_&]:block">
              <h3 className="text-lg font-bold text-keramik">Schreiben</h3>
              <p className="mt-4 text-keramik/80">Ihre Anfrage zu diesem Thema stellen Sie am besten direkt im Formular auf dieser Seite – mit den passenden Fragen.</p>
              <a href="#anfrage" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-signal decoration-2 underline-offset-8 hover:text-keramik">
                Zum Anfrageformular <span aria-hidden>↑</span>
              </a>
            </div>
            <div className="lg:col-start-3 lg:row-start-1 lg:pl-10">
              <h3 className="text-lg font-bold text-keramik">Vorbeikommen</h3>
              <address className="mt-4 text-lg not-italic">
                <span className="font-bold">{settings.companyName}</span>
                {address.map((a) => (
                  <span key={a} className="block">
                    {a}
                  </span>
                ))}
              </address>
              <div className="mt-4">
                <KarteSkizze query={mapQuery} place={settings.city} label={settings.companyName} geo={settings.geo} />
              </div>
              <p className="mt-4 text-sm text-keramik/80">Für eine Beratung im Betrieb oder in der Ausstellung vereinbaren Sie bitte vorher einen Termin.</p>
              <Link href="/kontakt" className="mt-1 inline-flex min-h-11 items-center font-semibold text-keramik underline underline-offset-4 hover:decoration-2">
                Anfahrt und Kontakt
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t-[3px] border-ink bg-kalk">
        <div className="container-x relative grid gap-8 py-10 lg:grid-cols-[1.3fr_3fr] lg:gap-12 lg:py-14">
          <div>
            <Logo className="items-start" />
            <p className="mt-5 max-w-xs text-sm text-schiefer">
              {settings.tagline}. Inhaber {settings.owner}.
            </p>
            {settings.socials.instagram && (
              <a href={settings.socials.instagram} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${linkClass}`}>
                <Icon name="instagram" className="size-5" /> Instagram
              </a>
            )}
          </div>

          <nav aria-label="Footer-Navigation" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            <div>
              <h2 className="label text-schiefer">Leistungen</h2>
              <ul className={listClass}>
                {leistungen.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={itemClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {ratgeber && (
              <div>
                <h2 className="label text-schiefer">Ratgeber</h2>
                <ul className={listClass}>
                  <li>
                    <Link href={ratgeber.href} className={itemClass}>
                      Alle Ratgeber
                    </Link>
                  </li>
                  {ratgeber.children?.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={itemClass}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h2 className="label text-schiefer">Planungshilfen</h2>
              <ul className={listClass}>
                {tools.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={itemClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        {/* Giant wordmark: the letters rise from below one after the other as the footer enters (CSS scroll-driven,
            static without support or with reduced motion). Decorative: the name is in the logo and the address above. */}
        <div aria-hidden data-noprint className="wordmark-rise container-x flex select-none justify-between overflow-hidden text-[clamp(3.6rem,20.5vw,19.5rem)] font-extrabold leading-[0.78] tracking-[-0.04em]">
          {"AXTNER".split("").map((letter, i) => (
            <span key={i} className="block">
              {letter}
              {i === 5 && <span className="ml-[0.04em] inline-block size-[0.17em] bg-signal" />}
            </span>
          ))}
        </div>
        <div className="border-t border-fuge">
          <div className="container-x flex flex-col gap-3 py-5 text-sm text-schiefer lg:flex-row lg:items-center lg:justify-between">
            <p>© {settings.companyName}</p>
            <ul className="flex flex-wrap items-center gap-x-6">
              {legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 hover:text-ink hover:decoration-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsLink className="min-h-11" />
              </li>
            </ul>
            <QualityToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
