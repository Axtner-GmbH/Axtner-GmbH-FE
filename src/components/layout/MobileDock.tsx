"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * Thumb-reach quick actions on phones: call, plan, enquire. Comes in once the hero's own buttons have left the screen and
 * then stays, also while reading down; the spacer at the page end (SiteShell) keeps the last footer line clear of it.
 * Steps aside while a field has the focus (keyboard open) and is left out where a form or tool owns the bottom edge.
 */
const HIDE = ["/kontakt", "/leistungen/planungshilfen/", "/rechner/"];

/** The middle action fits the trade: the 3D planner for Bad, the heating enquiry assistant for Heizung, the calculators for Haustechnik. */
const TOOL_DEFAULT = { prefix: "", href: "/leistungen/planungshilfen/3d-planer", label: "3D-Planer", icon: "cube" as const };
const TOOL = [
  { prefix: "/leistungen/heizung", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", label: "Heizungs-Check", icon: "flame" as const },
  { prefix: "/ratgeber/heizung", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", label: "Heizungs-Check", icon: "flame" as const },
  { prefix: "/ratgeber/waermepumpe", href: "/rechner/waermepumpe-kosten", label: "WP-Rechner", icon: "flame" as const },
  { prefix: "/leistungen/haustechnik", href: "/rechner", label: "Rechner", icon: "euro" as const },
];

export function MobileDock({ phoneHref, phone }: { phoneHref: string; phone: string }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const FELD = "input:not([type=radio]):not([type=checkbox]):not([type=range]), textarea, select";
    const update = () => setShow(window.scrollY > 480 && !document.activeElement?.matches(FELD));
    const spaeter = () => window.setTimeout(update, 0); // focusout: the next field has the focus only afterwards
    update();
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", spaeter);
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", spaeter);
    };
  }, []);
  if (HIDE.some((p) => pathname === p || pathname.startsWith(p))) return null;
  const tool = TOOL.find((t) => pathname.startsWith(t.prefix)) ?? TOOL_DEFAULT;
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.8125rem] font-semibold active:scale-95 transition-transform duration-(--duration-micro) ease-(--ease-snap)";
  return (
    <nav
      aria-label="Schnellzugriff"
      data-noprint
      inert={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink bg-keramik/95 pb-[env(safe-area-inset-bottom)] text-ink backdrop-blur-md transition-transform duration-(--duration-medium) ease-(--ease-flow) md:hidden",
        show ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="flex h-15 divide-x divide-fuge">
        <a href={phoneHref} aria-label={`Anrufen: ${phone}`} className={item}>
          <Icon name="phone" className="size-5" />
          Anrufen
        </a>
        <Link href={tool.href} className={item}>
          <Icon name={tool.icon} className="size-5" />
          {tool.label}
        </Link>
        <Link
          href="/kontakt"
          // a page with its own enquiry form (#anfrage) sends "Anfrage" there instead of to /kontakt
          onClick={(e) => {
            const form = document.getElementById("anfrage");
            if (!form) return;
            e.preventDefault();
            form.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            history.replaceState(null, "", "#anfrage");
          }}
          className={cn(item, "bg-signal text-white")}>
          <Icon name="mail" className="size-5" />
          Anfrage
        </Link>
      </div>
    </nav>
  );
}
