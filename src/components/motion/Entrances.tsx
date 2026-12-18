"use client";

import { useEffect } from "react";

/**
 * Scroll-triggered entrances for the whole site (mounted once in SiteShell).
 *
 * Explicit, per element:
 *   data-anim="up" | "scale" | "fade" | "left" | "right" | "letters"   the element enters when it scrolls into view
 *   data-stagger[="up" | "scale" | …]                                  its children enter one after another
 *   data-no-anim                                                       nothing inside is animated automatically
 *
 * Automatic, on every page (inside <main>, never in the page hero, forms, dialogs, sticky parts or the 3D planner):
 *   1 every section: its content blocks (columns, text, images, buttons) come in one after another,
 *   2 card grids and lists inside a block follow item by item, 3 images grow into place,
 *   and card links (rounded-card) rise under the pointer (data-lift). Sections with hand-placed attributes keep their
 *   own timing, but every list and card grid in them that has none still comes in item by item.
 * CSS (globals.css, "Entrances") holds the looks. Only elements below the visible area are put on hold (data-wait), so
 * nothing above the fold ever flickers and without JavaScript everything is simply there. The page is tagged once React has
 * hydrated it; what has scrolled into view by then simply stays, so waiting costs an entrance at most, never a flash.
 */

/** Visible part of the viewport that counts as "arrived": a little above the bottom edge. */
const ROOT_MARGIN = "0px 0px -12% 0px";
/** Parts that are left alone by the automatic pass. */
const SKIP = "[data-anim], [data-stagger], [data-no-anim], .rise, .reveal, header, nav, aside, dialog, [role=dialog], form, details, .sticky, .fixed, [data-leitung-aus], .pin-spacer";
/** Parts nothing is added inside (but which may move as a whole). */
const HARD = "[data-no-anim], .rise, .reveal, header, nav, aside, dialog, [role=dialog], form, details, .sticky, .fixed, [data-leitung-aus], .pin-spacer";
/** Routes that are applications, not pages: no automatic entrances there. */
const APP_ROUTES = ["/3d-planer"];

/**
 * Has React already taken over this element? Parts of a page hydrate one after another (Suspense boundaries), and
 * attributes added to server HTML before that are reported as a hydration mismatch. React marks an element it has
 * compared with a private key; there is no public signal for it. Should the key ever change, WAIT_MAX below lets
 * everything through, so the entrances keep working.
 */
const hydrated = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
/** Everything the passes below may write to. */
const TOUCHED = "section, h2, h2 + p, ul, ol, .grid, figure, img, details, a[class*='rounded-card'], [data-anim], [data-stagger], [data-stagger] > *, .container-x > *";
const RETRY_MS = 120;
const WAIT_MAX_MS = 8000;

/** The element whose children are the blocks of a section: its container, without single wrapper divs. */
function contentRoot(section: Element) {
  let root: Element = section.querySelector(".container-x") ?? section;
  if (root.closest("section") !== section) root = section;
  while (root.children.length === 1 && root.firstElementChild!.tagName === "DIV") root = root.firstElementChild!;
  return root;
}

/** Runs again whenever content changes (lists that render late, filters), so every step is repeatable. */
function tagSection(section: Element, blocked: (el: Element) => boolean) {
  // decided once, on first sight: handcrafted sections (attributes in the markup) and wrapper sections keep their own
  // choreography ("hand"); all others are tagged here ("auto")
  if (!section.hasAttribute("data-auto")) {
    const hand = blocked(section) || section.closest("[data-anim], [data-stagger]") || section.querySelector("[data-anim], [data-stagger], section");
    section.setAttribute("data-auto", hand ? "hand" : "auto");
  }
  if (section.getAttribute("data-auto") !== "auto") return;
  const root = contentRoot(section);
  if (root.children.length === 0) return;
  // 1 the blocks of the section, one after another
  root.setAttribute("data-stagger", "up");
  // 2 card grids and lists inside the blocks, item by item (the outermost one only)
  root.querySelectorAll("ul, ol, .grid").forEach((g) => {
    if (g.children.length < 2 || blocked(g) || g.parentElement?.closest("[data-stagger]") !== root) return;
    // a layout grid that only arranges lists (filters beside a product list) leaves the stagger to the list
    if (!/^(UL|OL)$/.test(g.tagName) && g.querySelector("ul > li + li, ol > li + li")) return;
    g.setAttribute("data-stagger", g.classList.contains("grid") ? "scale" : "up");
  });
  // 3 images grow into place (not the ones that are a block or an item themselves)
  root.querySelectorAll("img").forEach((img) => {
    const w = img.parentElement;
    if (!w || w === root || w.parentElement === root || w.hasAttribute("data-anim") || blocked(w)) return;
    if (w.closest("[data-stagger]") !== root || w.parentElement?.hasAttribute("data-stagger")) return;
    // a layer stacked over another (before/after, crossfades) moves with its frame, never alone
    if (getComputedStyle(w).position === "absolute") return;
    w.setAttribute("data-anim", "scale");
  });
}

function autoTag(main: HTMLElement) {
  if (APP_ROUTES.some((r) => location.pathname.includes(r))) return;
  // the page hero (the section with the h1) keeps its own opening
  // (only its own content: sections nested inside it, as on product pages that wrap the whole page, are sections of their own)
  const hero = main.querySelector("h1")?.closest("section") ?? null;
  const inHero = (el: Element) => !!hero && el.closest("section") === hero;
  const blocked = (el: Element) => !!el.closest(HARD) || inHero(el);
  const free = (el: Element) => !el.parentElement?.closest(SKIP) && !el.matches(SKIP) && !inHero(el);

  main.querySelectorAll("section").forEach((section) => tagSection(section, blocked));

  // lists still on the older scroll-position "rise": a whole row reached the same position together and so rose as one;
  // the item-by-item stagger takes them over (globals.css switches the old animation off once data-stagger is set)
  main.querySelectorAll(".rise").forEach((list) => {
    if (list.hasAttribute("data-stagger") || inHero(list) || list.parentElement?.closest(HARD)) return;
    list.setAttribute("data-stagger", list.classList.contains("grid") ? "scale" : "up");
  });

  // what is left (handcrafted sections, content outside sections): headings, grids, FAQ lists, figures
  main.querySelectorAll("section h2").forEach((h) => {
    if (!free(h)) return;
    h.setAttribute("data-anim", "up");
    const next = h.nextElementSibling;
    if (next?.tagName === "P" && free(next)) {
      next.setAttribute("data-anim", "up");
      (next as HTMLElement).style.setProperty("--i", "1");
    }
  });
  // every other list and card grid on the page, also inside handcrafted sections: item by item
  main.querySelectorAll("ul, ol, .grid").forEach((g) => {
    if (g.hasAttribute("data-stagger") || g.children.length < 2 || blocked(g)) return;
    // not in drawings, decorative or widget parts, and not a list inside a list item (chips inside a card)
    if (g.closest("svg, [aria-hidden='true'], [role=tablist], [role=radiogroup], [role=listbox], [data-anim='letters']")) return;
    if (g.parentElement?.closest("li")) return;
    // items with their own hand-placed timing keep it
    if (Array.from(g.children).some((c) => c.matches("[data-anim], [data-stagger]"))) return;
    // a layout grid that only arranges lists leaves the stagger to the list
    const list = /^(UL|OL)$/.test(g.tagName);
    if (!list && g.querySelector("ul > li + li, ol > li + li")) return;
    // card grids grow in, plain lists and layout grids (columns) rise
    g.setAttribute("data-stagger", list && g.classList.contains("grid") ? "scale" : "up");
  });
  main.querySelectorAll("details + details").forEach((d) => {
    const list = d.parentElement;
    if (list && !list.hasAttribute("data-stagger") && free(list)) list.setAttribute("data-stagger", "up");
  });
  main.querySelectorAll("figure").forEach((f) => {
    if (free(f)) f.setAttribute("data-anim", "scale");
  });
  // hover lift for card links (not where the card already moves on hover)
  main.querySelectorAll<HTMLElement>("a[class*='rounded-card']").forEach((a) => {
    if (!a.closest("[data-no-anim], form, dialog, nav") && !/translate-y|scale-/.test(a.className)) a.setAttribute("data-lift", "");
  });
}

export function Entrances() {
  useEffect(() => {
    const root = document.documentElement;
    const seen = new WeakSet<Element>();

    const show = (el: Element) => el.setAttribute("data-in", "");
    const io = new IntersectionObserver(
      (entries) => {
        // children of one stagger group that arrive together get 0, 1, 2 … (a new row of a long grid starts at 0 again)
        const perGroup = new Map<Element, number>();
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const group = e.target.parentElement;
          if (group?.hasAttribute("data-stagger")) {
            const k = perGroup.get(group) ?? 0;
            perGroup.set(group, k + 1);
            (e.target as HTMLElement).style.setProperty("--i", String(Math.min(k, 6)));
          }
          show(e.target);
          io.unobserve(e.target);
          // arrived: hand the element its own transitions back (the entrance one only applies while data-wait is set)
          const el = e.target;
          const delay = Number((el as HTMLElement).style.getPropertyValue("--i") || 0) * 130;
          window.setTimeout(() => el.removeAttribute("data-wait"), delay + 1900);
        }
      },
      { rootMargin: ROOT_MARGIN, threshold: 0.01 },
    );

    /** Tags the page; anything already passed or in view shows at once, the rest waits for its entrance. */
    const started = performance.now();
    let retry = 0;
    const prepare = () => {
      const main = document.querySelector<HTMLElement>("main") ?? document.body;
      clearTimeout(retry);
      if (performance.now() - started < WAIT_MAX_MS && !Array.from(main.querySelectorAll(TOUCHED)).every(hydrated)) {
        retry = window.setTimeout(prepare, RETRY_MS);
        return;
      }
      autoTag(main);
      main.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
        const kind = group.dataset.stagger || "up";
        for (const child of Array.from(group.children) as HTMLElement[]) if (!child.dataset.anim) child.dataset.anim = kind;
      });
      main.querySelectorAll("[data-anim]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // in view or already scrolled past (back/forward, anchor links): no entrance, just there. The whole screen counts,
        // not the arrival line above: what waits in the lowest strip would leave it blank until the visitor scrolls
        if (el.getBoundingClientRect().top < window.innerHeight) show(el);
        else {
          el.setAttribute("data-wait", "");
          io.observe(el);
        }
      });
    };

    root.classList.add("ax-motion");
    prepare();

    // new content (page changes, filtered lists): tag again, once per burst of changes
    let timer = 0;
    const mo = new MutationObserver((list) => {
      if (!list.some((m) => m.addedNodes.length)) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => requestAnimationFrame(prepare), 60);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(timer);
      clearTimeout(retry);
      io.disconnect();
      mo.disconnect();
      root.classList.remove("ax-motion");
    };
  }, []);
  return null;
}
