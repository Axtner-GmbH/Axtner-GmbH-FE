"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/** Thumb-reach quick actions on phones: call, plan, enquire. Slides in after the first screen; hidden where a form or tool owns the bottom edge. */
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
    // hides while reading down, returns on the way up (and stays near the page end)
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const end = y + window.innerHeight > document.documentElement.scrollHeight - 200;
      if (y < 480) setShow(false);
      else if (y < last - 4 || end) setShow(true);
      else if (y > last + 4) setShow(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (HIDE.some((p) => pathname === p || pathname.startsWith(p))) return null;
  const tool = TOOL.find((t) => pathname.startsWith(t.prefix)) ?? TOOL_DEFAULT;
  const item = "flex flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold active:scale-95 transition-transform duration-(--duration-micro) ease-(--ease-snap)";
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
      <div className="flex h-16 divide-x divide-fuge">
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
