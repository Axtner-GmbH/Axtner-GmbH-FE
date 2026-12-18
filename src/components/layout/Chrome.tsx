import Link from "next/link";
import type { SiteSettings } from "@/lib/data/types";
import { CookieSettingsIcon } from "@/components/consent/ConsentSettingsButton";
import { Icon } from "@/components/ui/Icon";
import { OpenStatus } from "./OpenStatus";

/** Skip link "Zum Seiteninhalt springen" (keyboard users). */
export function SkipLink() {
  return (
    <a
      href="#inhalt"
      className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-chip bg-ink px-5 py-3 text-sm font-semibold text-keramik transition-transform focus:translate-y-0"
    >
      Zum Seiteninhalt springen
    </a>
  );
}

/**
 * Utility bar: phone, e-mail (from lg), live opening status, "Termin vereinbaren" (from md).
 * Phones keep the two things they need: status left, phone right. Red stays reserved for the header action.
 */
export function TopBar({ settings }: { settings: SiteSettings }) {
  return (
    <div className="relative z-[51] border-b border-fuge bg-kalk text-ink">
      <div className="container-x flex min-h-11 items-center gap-x-6 text-sm max-[379px]:gap-x-3 max-[379px]:text-xs">
        <a href={settings.phoneHref} className="order-2 ml-auto inline-flex min-h-11 items-center whitespace-nowrap gap-2 font-semibold tabular-nums underline-offset-4 hover:underline md:order-none md:ml-0">
          <Icon name="phone" className="size-4" />
          {settings.phone}
        </a>
        <a href={`mailto:${settings.email}`} className="hidden min-h-11 items-center gap-2 underline-offset-4 hover:underline lg:inline-flex">
          <Icon name="mail" className="size-4" />
          {settings.email}
        </a>
        <OpenStatus hours={settings.openingHours} className="order-1 text-schiefer md:order-none" />
        <Link href="/kontakt" className="ml-auto hidden min-h-11 items-center font-semibold underline-offset-4 hover:underline md:inline-flex">
          Termin vereinbaren
        </Link>
      </div>
    </div>
  );
}

/**
 * Floating contact bar (right): phone, e-mail, map and the cookie settings. Only from 1280 px on, where the page margin
 * is wide enough for it; below that it would lie on the content. There the top bar, the menu and the footer carry the
 * same entries.
 */
export function SideContactBar({ settings }: { settings: SiteSettings }) {
  const items = [
    { href: settings.phoneHref, label: `Anrufen: ${settings.phone}`, icon: "phone" as const },
    { href: `mailto:${settings.email}`, label: `E-Mail an ${settings.email}`, icon: "mail" as const },
    { href: "/kontakt#anfahrt", label: "Anfahrt und Karte", icon: "pin" as const },
  ];
  return (
    <aside aria-label="Schnellkontakt" className="fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col overflow-hidden rounded-l-card border border-r-0 border-fuge bg-keramik text-ink shadow-1">
        {items.map((i) => (
          <li key={i.icon}>
            <a
              href={i.href}
              aria-label={i.label}
              className="flex size-11 items-center justify-center transition-colors duration-(--duration-micro) hover:bg-kalk"
            >
              <Icon name={i.icon} className="size-5" />
            </a>
          </li>
        ))}
        <li className="border-t border-fuge">
          <CookieSettingsIcon className="flex size-11 items-center justify-center transition-colors duration-(--duration-micro) hover:bg-kalk" />
        </li>
      </ul>
    </aside>
  );
}

export function Breadcrumbs({ items, light = false }: { items: { name: string; href: string }[]; light?: boolean }) {
  return (
    <nav aria-label="Brotkrumen" className="text-sm">
      <ol className={light ? "flex flex-wrap items-center gap-2 text-keramik/75" : "flex flex-wrap items-center gap-2 text-schiefer"}>
        {items.map((it, i) => (
          <li key={it.href} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className={light ? "text-keramik" : "text-ink"}>{it.name}</span>
            ) : (
              <Link href={it.href} className="-my-2 py-2 underline-offset-4 hover:underline">
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
