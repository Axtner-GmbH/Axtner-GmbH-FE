"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { NavItem, SiteSettings } from "@/lib/data/types";
import { Icon } from "@/components/ui/Icon";
import { buttonClass, iconButton } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { useReducedMotion } from "@/lib/motion/hooks";
import { ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";
import { KopfMerkliste } from "./KopfMerkliste";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SearchButton } from "@/components/search/SiteSearch";

/** Preview picture per mega-menu (existing page images, decorative). */
const PREVIEW: Record<string, string> = {
  "/leistungen": "/images/leistungen-hero.webp",
  "/ueber-uns": "/images/ueber-uns.webp",
  "/leistungen/planungshilfen": "/images/planungshilfen.webp",
  "/ratgeber": "/images/ratgeber.webp",
};

/**
 * Keyboard: Tab reaches everything. On top of that the arrows work as in a menu:
 * ← → between the top-level entries, ↓ (or Enter / Space) opens a menu and ↓ moves into it,
 * ↑ ↓ through its links, ← → between its columns, Home / End, Escape closes and returns to the entry.
 */
export function Header({
  nav,
  settings,
}: {
  nav: NavItem[];
  settings: SiteSettings;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const reduced = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHome = pathname === "/";

  // Close menus on navigation (state reset during render, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setMobileOpen(false);
  }

  // Solid background after scroll; shrinks on the way down (from 120 px), leaves the reading area further down,
  // returns in full size on the way up
  useEffect(() => {
    // The direction only counts once the page has moved 24 px one way from the last turning point.
    // Small steps (smooth scrolling easing out, trackpad jitter) keep the current state, so the bar never flickers.
    let anchor = window.scrollY;
    let down = false;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - anchor) >= 24) {
        down = y > anchor;
        anchor = y;
      } else if ((down && y > anchor) || (!down && y < anchor)) {
        anchor = y; // still moving the same way: follow, so a turn is measured from the furthest point
      }
      setHidden(down && y > 400);
      setCompact(down && y > 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Esc + click outside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const btn = headerRef.current?.querySelector<HTMLButtonElement>(
          `[data-menu="${open}"]`,
        );
        setOpen(null);
        btn?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  /** ← → between the top-level entries (both halves of the navigation). */
  const onTopKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const tops = Array.from(
      headerRef.current?.querySelectorAll<HTMLElement>("[data-top]") ?? [],
    );
    const i = tops.indexOf(e.currentTarget);
    if (i < 0) return;
    e.preventDefault();
    tops[
      (i + (e.key === "ArrowRight" ? 1 : -1) + tops.length) % tops.length
    ]?.focus();
  };

  /** Arrows inside the open panel. */
  const onPanelKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    const keys = [
      "ArrowDown",
      "ArrowUp",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ];
    if (!keys.includes(e.key)) return;
    const links = Array.from(
      e.currentTarget.querySelectorAll<HTMLAnchorElement>("a[href]"),
    );
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === "Home") return links[0]?.focus();
    if (e.key === "End") return links[links.length - 1]?.focus();
    if (e.key === "ArrowDown") return links[(i + 1) % links.length]?.focus();
    if (e.key === "ArrowUp") {
      if (i === 0)
        return headerRef.current
          ?.querySelector<HTMLElement>(
            `[data-menu="${CSS.escape(open ?? "")}"]`,
          )
          ?.focus();
      return links[i - 1]?.focus();
    }
    const cols = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("[data-col]"),
    );
    const c = cols.findIndex((col) => col.contains(links[i]));
    if (c < 0) return;
    cols[(c + (e.key === "ArrowRight" ? 1 : -1) + cols.length) % cols.length]
      ?.querySelector<HTMLAnchorElement>("a[href]")
      ?.focus();
  };

  const enter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 180);
  };

  const transparent = isHome && !scrolled && !open;
  const shrunk = compact && !mobileOpen;
  const items = nav.filter((n) => n.href !== "/");
  const left = items.slice(0, 3);
  const right = items.slice(3);
  // exactly one entry is marked: the closest one. /leistungen/planungshilfen/… lies below /leistungen too, but belongs to "Planungshilfen"
  const activeHref = items
    .map((i) => i.href)
    .filter((href) => pathname === href || pathname.startsWith(href + "/"))
    .sort((a, b) => b.length - a.length)[0];

  const renderItem = (item: NavItem) => {
    const active = item.href === activeHref;
    if (!item.children)
      return (
        <li key={item.href}>
          <Link
            href={item.href}
            data-top
            onKeyDown={onTopKey}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative whitespace-nowrap px-2 py-2 text-sm font-semibold xl:px-3 underline-offset-[6px] hover:underline",
              active && "underline decoration-2",
            )}
          >
            {item.label}
          </Link>
        </li>
      );
    const isOpen = open === item.label;
    return (
      <li
        key={item.href}
        onMouseEnter={() => enter(item.label)}
        onMouseLeave={leave}
      >
        <button
          type="button"
          data-menu={item.label}
          data-top
          aria-expanded={isOpen}
          aria-controls={`menu-${item.label}`}
          onClick={() => setOpen(isOpen ? null : item.label)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(item.label);
              requestAnimationFrame(() =>
                headerRef.current
                  ?.querySelector<HTMLAnchorElement>(
                    `#menu-${CSS.escape(item.label)} a`,
                  )
                  ?.focus(),
              );
            } else onTopKey(e);
          }}
          className={cn(
            "flex items-center gap-1 whitespace-nowrap px-2 py-2 text-sm font-semibold xl:px-3 underline-offset-[6px]",
            active && "underline decoration-2",
          )}
        >
          {item.label}
          <Icon
            name="chevron"
            className={cn(
              "size-4 transition-transform duration-(--duration-short) ease-(--ease-snap)",
              isOpen && "rotate-180",
            )}
          />
        </button>
      </li>
    );
  };

  const openItem = items.find((i) => i.label === open);

  return (
    <>
      <header
        ref={headerRef}
        onBlur={(e) => {
          // Tab out of the header closes an open menu (a click on empty space has no relatedTarget and is handled below)
          if (
            open &&
            e.relatedTarget instanceof Node &&
            !e.currentTarget.contains(e.relatedTarget)
          )
            setOpen(null);
        }}
        className={cn(
          "pointer-events-none sticky top-0 z-50 transition-[transform,color] duration-(--duration-medium) ease-(--ease-flow)",
          "text-ink",
          hidden && !open && !mobileOpen && "-translate-y-full",
        )}
      >
        {/* Background as its own layer: the shrink is a transform (the layer slides 16 px up behind the
            viewport edge, the row follows by 8 px), so nothing below the header moves. */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-auto absolute inset-0 -z-10 transition-[transform,background-color,border-color] duration-(--duration-medium) ease-(--ease-flow)",
            transparent
              ? "border-b border-transparent bg-transparent"
              : "border-b border-fuge bg-keramik/95 backdrop-blur-md",
            shrunk && "-translate-y-4",
          )}
        />
        <div
          className={cn(
            "container-x grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-3 xl:gap-4 transition-transform duration-(--duration-medium) ease-(--ease-flow) *:pointer-events-auto",
            shrunk && "-translate-y-2",
          )}
        >
          <div className="flex flex-nowrap items-center">
            <nav aria-label="Hauptnavigation links" className="hidden lg:block">
              <ul className="flex flex-nowrap items-center gap-0 xl:gap-1">
                {left.map(renderItem)}
              </ul>
            </nav>
            <button
              type="button"
              className={cn(iconButton, "-ml-2.5 lg:hidden")}
              aria-label="Menü öffnen"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <KopfMerkliste />
          </div>

          <Link
            href="/"
            aria-label="Axtner GmbH – zur Startseite"
            className={cn(
              "justify-self-center transition-transform duration-(--duration-medium) ease-(--ease-flow)",
              shrunk && "scale-[0.86]",
            )}
          >
            <Logo />
          </Link>

          <div className="flex flex-nowrap items-center justify-end gap-1 xl:gap-2">
            <nav
              aria-label="Hauptnavigation rechts"
              className="hidden lg:block"
            >
              <ul className="flex flex-nowrap items-center gap-0 xl:gap-1">
                {right.map(renderItem)}
              </ul>
            </nav>
            <SearchButton />
            <Magnetic className="ml-1 hidden shrink-0 sm:inline-block xl:ml-2">
              <Link
                href="/kontakt"
                className={buttonClass(
                  "primary",
                  "whitespace-nowrap xl:px-5",
                  "sm",
                )}
              >
                Anfrage senden
              </Link>
            </Magnetic>
            <a
              href={settings.phoneHref}
              className={cn(iconButton, "-mr-2.5 sm:hidden")}
              aria-label={`Anrufen: ${settings.phone}`}
            >
              <Icon name="phone" />
            </a>
          </div>
        </div>

        <AnimatePresence>
          {openItem?.children && (
            <motion.div
              key={openItem.label}
              id={`menu-${openItem.label}`}
              onMouseEnter={() => enter(openItem.label)}
              onMouseLeave={leave}
              onKeyDown={onPanelKey}
              initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }}
              animate={{
                clipPath: "inset(0 0 0% 0)",
                transition: { duration: reduced ? 0 : 0.48, ease: ease.inOut },
              }}
              exit={{
                clipPath: "inset(0 0 100% 0)",
                transition: { duration: reduced ? 0 : 0.32, ease: ease.inOut },
              }}
              className={cn(
                "pointer-events-auto absolute inset-x-0 hidden border-b border-fuge bg-keramik text-ink shadow-3 lg:block",
                shrunk ? "top-16" : "top-full",
              )}
            >
              <MegaPanel item={openItem} reduced={reduced} />
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        nav={nav}
        settings={settings}
      />
    </>
  );
}

/* Columns slide in one after the other (overlapping action); the preview picture opens with clip-path
   while it settles from a slight zoom (secondary action). With reduced motion everything is simply there. */
const columns = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const column = {
  hidden: { opacity: 0, x: -24 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: ease.out } },
};
const preview = {
  hidden: { clipPath: "inset(0 0 100% 0)" },
  show: {
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.7, delay: 0.18, ease: ease.inOut },
  },
};
const previewImage = {
  hidden: { scale: 1.14 },
  show: {
    scale: 1,
    transition: { duration: 1.1, delay: 0.18, ease: ease.out },
  },
};

function MegaPanel({ item, reduced }: { item: NavItem; reduced: boolean }) {
  const deep = item.children!.some((c) => c.children?.length);
  const image = PREVIEW[item.href] ?? PREVIEW["/leistungen"];
  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      animate="show"
      className={cn(
        "container-x grid gap-10 py-10",
        deep
          ? "lg:grid-cols-[1fr_20rem]"
          : "lg:grid-cols-[1fr_30rem] lg:items-start",
      )}
    >
      {/* content-start: the rows keep their own height instead of stretching to the preview card next to them;
          flat lists (Über uns, Planungshilfen) are compact rows divided by hairlines */}
      <div>
        {!deep && (
          <Link
            href={item.href}
            className="group mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-schiefer hover:text-ink"
          >
            {item.label} im Überblick
            <svg
              viewBox="0 0 16 16"
              aria-hidden
              className="size-4 transition-transform duration-(--duration-short) group-hover:translate-x-0.5"
            >
              <path
                d="M1 8h13M9 3l5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.75"
                fill="none"
              />
            </svg>
          </Link>
        )}
        <motion.ul
          variants={columns}
          className={cn(
            "grid content-start",
            deep
              ? "grid-cols-4 gap-8"
              : "grid-cols-2 gap-x-10 border-t border-fuge",
          )}
        >
          {item.children!.map((child) => (
            <motion.li
              key={child.href}
              data-col
              variants={column}
              className={cn(!deep && "border-b border-fuge")}
            >
              <Link
                href={child.href}
                className={cn("group block", !deep && "py-4")}
              >
                <span className="text-lg font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] group-hover:decoration-ink">
                  {child.label}
                </span>
                {child.description && (
                  <span className="mt-1 block text-sm text-schiefer">
                    {child.description}
                  </span>
                )}
              </Link>
              {child.children && (
                <ul className="mt-4 space-y-2 border-l-[3px] border-fuge pl-4">
                  {child.children.map((g) => (
                    <li key={g.href}>
                      <Link
                        href={g.href}
                        className="text-sm font-medium text-ink-700 underline-offset-4 hover:text-ink hover:underline"
                      >
                        {g.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </motion.li>
          ))}
        </motion.ul>
      </div>
      {/* short menus get the card side by side, so the panel is only as tall as its list */}
      <div
        data-col
        className={cn(
          "overflow-hidden rounded-card border-l-[3px] border-wasser bg-kalk text-ink",
          !deep && "grid grid-cols-[11rem_1fr]",
        )}
      >
        <motion.div
          variants={preview}
          className={cn(
            "relative overflow-hidden",
            deep ? "aspect-[16/9]" : "h-full min-h-44",
          )}
        >
          <motion.div variants={previewImage} className="absolute inset-0">
            <Image
              src={image}
              alt=""
              fill
              sizes="320px"
              className="object-cover"
            />
          </motion.div>
        </motion.div>
        <div className={deep ? "p-6" : "p-5"}>
          <p className="label text-schiefer">Neu</p>
          <p
            className={cn("font-bold", deep ? "mt-3 text-xl" : "mt-2 text-lg")}
          >
            Ihr Bad in 3D planen
          </p>
          <p className="mt-2 text-sm text-schiefer">
            Grundriss zeichnen, einrichten, Materialien wählen – und direkt
            anfragen.
          </p>
          <Link
            href="/leistungen/planungshilfen/3d-planer"
            className={buttonClass("primary", "mt-5", "sm")}
          >
            Zum 3D-Planer
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
