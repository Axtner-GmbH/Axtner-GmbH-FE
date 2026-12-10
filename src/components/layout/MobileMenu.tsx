"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { NavItem, SiteSettings } from "@/lib/data/types";
import { Icon } from "@/components/ui/Icon";
import { ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export function MobileMenu({ open, onClose, nav, settings }: { open: boolean; onClose: () => void; nav: NavItem[]; settings: SiteSettings }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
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
          className="fixed inset-0 z-[80] overflow-y-auto bg-keramik text-ink lg:hidden"
        >
          <div className="container-x flex h-20 items-center justify-between">
            <button type="button" onClick={onClose} aria-label="Mobilmenü öffnen und schließen" className="rounded-chip p-2">
              <Icon name="close" />
            </button>
            <a href={settings.phoneHref} className="text-sm font-semibold tabular-nums">
              {settings.phone}
            </a>
          </div>
          <nav aria-label="Mobile Navigation" className="container-x pb-16">
            <ul className="divide-y divide-fuge">
              {nav.map((item, i) => (
                <MobileItem key={item.href} item={item} index={i} />
              ))}
              <MobileItem item={{ label: "Kontakt", href: "/kontakt" }} index={nav.length} />
            </ul>
          </nav>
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
      className={cn(level === 0 ? "py-3" : "py-1.5")}
    >
      <div className="flex items-center justify-between gap-4">
        <Link href={item.href} className={cn(level === 0 ? "text-3xl font-bold" : "text-lg font-medium text-ink-700")}>
          {item.label}
        </Link>
        {item.children && (
          <button
            type="button"
            aria-expanded={open}
            aria-label="Untermenü öffnen und schließen"
            onClick={() => setOpen((o) => !o)}
            className="rounded-chip p-2"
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
