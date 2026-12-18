import { kennung, type HeatmapKlick, type Kanal, ELEMENT_ARTEN } from "./heatmap";

/** Browser helpers for the heatmap tracker and the visual view. Never reads input values. */

const INTERAKTIV = "a[href],button,input,select,textarea,label,summary,[role=button],[role=link],[role=tab],[role=checkbox],[role=switch],[role=menuitem],[role=option],[role=slider],[tabindex]:not([tabindex='-1']),[contenteditable=true]";
const ZIEL_ELEMENT = `${INTERAKTIV},img,svg,picture,video,h1,h2,h3,h4,p,li,figure`;

/** The element a click is counted on: the interactive element around the target, else a meaningful block. */
export function klickElement(target: Element): { el: Element; interaktiv: boolean } {
  const i = target.closest(INTERAKTIV);
  if (i) return { el: i, interaktiv: true };
  return { el: target.closest(ZIEL_ELEMENT) ?? target, interaktiv: false };
}

function stabileId(el: Element): string | null {
  const id = el.id;
  // React useId values (":r1:", "«r1»") and generated ids change with the tree: not stable enough
  if (!id || /[:«»]|^\d|^radix-|^headlessui-/.test(id) || id.length > 60) return null;
  return id;
}

/** Short, stable CSS selector (ids where stable, else tag + :nth-of-type below <main>/<body>). Max 200 characters. */
export function selektor(el: Element): string | null {
  const teile: string[] = [];
  let e: Element | null = el;
  while (e && e !== document.documentElement) {
    const tag = e.tagName.toLowerCase();
    const id = stabileId(e);
    if (id) {
      teile.unshift(`#${CSS.escape(id)}`);
      break;
    }
    if (tag === "body" || tag === "main") {
      teile.unshift(tag);
      break;
    }
    const parent: Element | null = e.parentElement;
    let teil = tag;
    if (parent) {
      const gleiche = Array.from(parent.children).filter((c) => c.tagName === e!.tagName);
      if (gleiche.length > 1) teil += `:nth-of-type(${gleiche.indexOf(e) + 1})`;
    }
    teile.unshift(teil);
    e = parent;
  }
  const s = teile.join(" > ");
  return s && s.length <= 200 ? s : null;
}

/** Selector for the element, or for the nearest ancestor whose selector fits into 200 characters. */
export function selektorMitElement(el: Element): { sel: string; el: Element } | null {
  let e: Element | null = el;
  while (e && e !== document.documentElement) {
    const s = selektor(e);
    if (s) return { sel: s, el: e };
    e = e.parentElement;
  }
  return null;
}

function text(s: string | null | undefined, max: number): string | undefined {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : undefined;
}

/** Readable name of an element: label, aria-label, alt or visible text. For fields only the label, never the value. */
export function elementName(el: Element): string | undefined {
  const aria = el.getAttribute("aria-label") ?? el.getAttribute("title");
  if (aria) return text(aria, 80);
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    const label = el.labels?.[0]?.textContent ?? el.getAttribute("placeholder") ?? el.name;
    return text(label, 80);
  }
  if (el instanceof HTMLImageElement) return text(el.alt, 80);
  return text((el as HTMLElement).innerText ?? el.textContent, 80);
}

export function elementArt(el: Element, interaktiv: boolean): (typeof ELEMENT_ARTEN)[number] {
  // primary buttons/links carry .btn-squash (components/ui/Button.tsx)
  if (el.closest("[data-cta],.btn-squash")) return "cta";
  const tag = el.tagName.toLowerCase();
  if (tag === "a") return "link";
  if (tag === "button" || el.getAttribute("role") === "button" || tag === "summary") return "button";
  if (["input", "select", "textarea", "label"].includes(tag)) return "feld";
  if (["img", "svg", "picture", "video", "figure"].includes(tag)) return "bild";
  if (!interaktiv && ["p", "li", "h1", "h2", "h3", "h4"].includes(tag)) return "text";
  return "sonstiges";
}

/** Link target as shown in the analysis: internal path, external host, or the kind of link (no phone numbers/addresses). */
export function linkZiel(el: Element): { ziel?: string; art?: "intern" | "extern" | "tel" | "mail" } {
  const a = el.closest("a[href]") as HTMLAnchorElement | null;
  if (!a) return {};
  const href = a.getAttribute("href") ?? "";
  if (href.startsWith("tel:")) return { ziel: "tel", art: "tel" };
  if (href.startsWith("mailto:")) return { ziel: "mail", art: "mail" };
  try {
    const u = new URL(a.href, location.href);
    if (u.origin === location.origin) return { ziel: (u.pathname + u.hash).slice(0, 140), art: "intern" };
    return { ziel: u.hostname.slice(0, 140), art: "extern" };
  } catch {
    return {};
  }
}

/** Dead click: a click on something that is not interactive but looks clickable (picture, pointer cursor, underlined text). */
export function totKlick(el: Element, interaktiv: boolean): boolean {
  if (interaktiv) return false;
  if (window.getSelection()?.toString()) return false;
  const tag = el.tagName.toLowerCase();
  if (["img", "svg", "picture"].includes(tag)) return true;
  const st = getComputedStyle(el);
  return st.cursor === "pointer" || st.textDecorationLine.includes("underline");
}

export function klickDaten(ev: MouseEvent, hoehe: number): (HeatmapKlick & { ausstieg?: "intern" | "extern" | "tel" | "mail" }) | null {
  const target = ev.target instanceof Element ? ev.target : null;
  if (!target || target.closest("[data-no-track]")) return null;
  const { el: roh, interaktiv } = klickElement(target);
  const gefunden = selektorMitElement(roh);
  if (!gefunden) return null;
  const r = gefunden.el.getBoundingClientRect();
  const anteil = (v: number) => Math.min(1, Math.max(0, Math.round(v * 20) / 20));
  const link = linkZiel(roh);
  return {
    sel: gefunden.sel,
    rx: r.width ? anteil((ev.clientX - r.left) / r.width) : 0.5,
    ry: r.height ? anteil((ev.clientY - r.top) / r.height) : 0.5,
    name: elementName(roh),
    art: elementArt(roh, interaktiv),
    ziel: link.ziel,
    y: hoehe ? anteil((ev.clientY + window.scrollY) / hoehe) : undefined,
    tot: totKlick(roh, interaktiv) || undefined,
    ausstieg: link.art,
  };
}

/** Traffic channel of the landing page, from campaign parameters and the referrer (host only). */
export function kanalErmitteln(): Kanal {
  const q = new URLSearchParams(location.search);
  const medium = (q.get("utm_medium") ?? "").toLowerCase();
  const quelle = (q.get("utm_source") ?? "").toLowerCase();
  let ref = "";
  try {
    ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : "";
  } catch {}
  if (ref && ref === location.hostname) return "Intern";
  const ki = /chatgpt|openai|perplexity|claude\.ai|gemini\.google|copilot\.microsoft|bard\.google|you\.com|phind|mistral/;
  if (ki.test(quelle) || ki.test(ref)) return "KI-Assistent";
  if (["gclid", "gbraid", "wbraid", "msclkid", "dclid"].some((k) => q.has(k)) || /^(cpc|ppc|paid|paidsearch|paid_search|display|ads?|sea)$/.test(medium)) return "Anzeige";
  const social = /facebook|instagram|linkedin|xing|twitter|^t\.co$|^x\.com$|pinterest|youtube|tiktok|whatsapp|threads\.net|reddit/;
  if (q.has("fbclid") || /social/.test(medium) || social.test(ref) || social.test(quelle)) return "Social Media";
  if (/e-?mail|newsletter/.test(medium)) return "E-Mail";
  if (/qr|print|offline|flyer|plakat/.test(medium)) return "Offline/QR";
  if (medium || quelle || q.has("utm_campaign")) return "Kampagne";
  if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo|qwant|startpage|yandex|baidu|search\.brave|metager)\./.test(ref) || /^suche\.(web|t-online|gmx)\./.test(ref)) return "Suchmaschine";
  if (ref) return "Verweis";
  return "Direkt";
}

export type Abschnitt = { id: string; titel?: string; el: Element };

/** Top-level sections of the main content, with stable ids for the analysis. */
export function abschnitteFinden(): Abschnitt[] {
  const main = document.querySelector("main");
  if (!main) return [];
  const alle = Array.from(main.querySelectorAll("section")).filter((s) => !s.parentElement?.closest("section") && !s.closest("[data-no-track]"));
  const vergeben = new Set<string>();
  return alle.slice(0, 40).map((el, i) => {
    const titel = text(el.querySelector("h1,h2,h3")?.textContent ?? el.getAttribute("aria-label"), 80);
    let id = kennung(el.id || titel || "", 50) || `abschnitt-${i + 1}`;
    if (vergeben.has(id)) id = `${id.slice(0, 55)}-${i + 1}`;
    vergeben.add(id);
    return { id, titel, el };
  });
}

/** Short hash of the section ids: changes when the page layout changes (the app keeps clicks per version). */
export function layoutVersion(ids: string[]): string {
  let h = 0x811c9dc5;
  for (const c of ids.join("|")) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Name of a form for the analysis (aria-label, id or name). Search forms are not tracked. */
export function formularId(form: HTMLFormElement): string | null {
  if (form.getAttribute("role") === "search" || form.closest("[data-no-track]")) return null;
  const roh = form.getAttribute("aria-label") || form.id || form.getAttribute("name") || "";
  return kennung(roh, 40) || "formular";
}

export function feldId(el: Element): string | undefined {
  const f = el as HTMLInputElement;
  const roh = f.name || f.id || f.getAttribute("aria-label") || "";
  return kennung(roh, 40) || undefined;
}

/** A form whose abandonment is meaningful: it can be sent (submit button) or is a step wizard ("Weiter"). */
export function istAnfrageFormular(form: HTMLFormElement): boolean {
  if (form.querySelector("button[type=submit],input[type=submit],button:not([type])")) return true;
  return Array.from(form.querySelectorAll("button")).some((b) => /^\s*weiter/i.test(b.textContent ?? ""));
}
