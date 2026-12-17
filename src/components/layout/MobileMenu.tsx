"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { NavItem, SiteSettings } from "@/lib/data/types";
import { buttonClass, iconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { MerklisteLink } from "@/components/products/MerkButton";
import { CookieSettingsLink } from "./QualityToggle";
import { ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/**
 * Full-screen menu up to lg: bar with close and phone, the scrolling list, and a fixed foot with the two main actions
 * (the homepage's "Bad planen" and the header's "Anfrage senden") plus the call, always in thumb reach.
 */
export function MobileMenu({ open, onClose, nav, settings }: { open: boolean; onClose: () => void; nav: NavItem[]; settings: SiteSettings }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      // keep the focus inside the open menu
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>("a[href], button")).filter((x) => x.checkVisibility({ visibilityProperty: true }));
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Mobilmenü"
          data-lenis-prevent
          initial={{ clipPath: "circle(0% at 2.5rem 2.5rem)" }}
          animate={{ clipPath: "circle(150% at 2.5rem 2.5rem)", transition: { duration: 0.7, ease: ease.inOut } }}
          exit={{ clipPath: "circle(0% at 2.5rem 2.5rem)", transition: { duration: 0.45, ease: ease.inOut } }}
          className="fixed inset-0 z-[80] flex flex-col bg-keramik text-ink lg:hidden"
        >
          <div className="container-x flex h-16 shrink-0 items-center justify-between border-b border-fuge">
            <button type="button" onClick={onClose} aria-label="Menü schließen" className={cn(iconButton, "-ml-2.5")}>
              <Icon name="close" />
            </button>
            <Link href="/kontakt" onClick={onClose} className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
              Kontakt
            </Link>
          </div>
          <nav aria-label="Mobile Navigation" className="container-x min-h-0 grow overflow-y-auto overscroll-contain pb-6">
            <ul className="divide-y divide-fuge">
              {nav.map((item, i) => (
                <MobileItem key={item.href} item={item} index={i} />
              ))}
            </ul>
            {/* both leave the menu: the list (shown once something is on it) and the consent dialog */}
            <div onClick={onClose} className="mt-3 flex flex-col items-start gap-1 border-t border-fuge pt-3">
              <MerklisteLink className="text-lg" />
              <CookieSettingsLink className="min-h-11 text-schiefer" />
            </div>
          </nav>
          <div className="container-x grid shrink-0 grid-cols-2 gap-3 border-t border-fuge bg-kalk pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
            <Link href="/leistungen/planungshilfen/3d-planer" onClick={onClose} className={buttonClass("primary", "px-3")}>
              Bad planen
            </Link>
            <Link href="/kontakt" onClick={onClose} className={buttonClass("outline", "px-3")}>
              Anfrage senden
            </Link>
            <a href={settings.phoneHref} className={buttonClass("dark", "col-span-2 tabular-nums")}>
              <Icon name="phone" className="size-5" />
              Anrufen: {settings.phone}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileItem({ item, index, level = 0 }: { item: NavItem; index: number; level?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li
      initial={level === 0 ? { opacity: 0, x: -24 } : false}
      animate={{ opacity: 1, x: 0, transition: { delay: 0.25 + index * 0.05, duration: 0.5, ease: ease.out } }}
      className={cn(level === 0 ? "py-1.5" : "")}
    >
      <div className="flex items-center justify-between gap-4">
        <Link href={item.href} className={cn("flex min-h-11 grow items-center", level === 0 ? "text-2xl font-bold" : "text-lg font-medium text-ink-700")}>
          {item.label}
        </Link>
        {item.children && (
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${item.label}: Unterpunkte ${open ? "ausblenden" : "anzeigen"}`}
            onClick={() => setOpen((o) => !o)}
            className={cn(iconButton, "-mr-2.5")}
          >
            <Icon name="chevron" className={cn("transition-transform duration-(--duration-short) ease-(--ease-snap)", open && "rotate-180")} />
          </button>
        )}
      </div>
      {item.children && (
        <div className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)]", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <ul className={cn("overflow-hidden pl-4", !open && "invisible")}>
            {item.children.map((c, i) => (
              <MobileItem key={c.href} item={c} index={i} level={level + 1} />
            ))}
          </ul>
        </div>
      )}
    </motion.li>
  );
}
