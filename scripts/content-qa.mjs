#!/usr/bin/env node
/**
 * Content QA crawler (wave 1).
 *
 * Crawls a running server (next start / next dev), reads every URL from /sitemap.xml
 * (rewritten to the base URL host) and writes a Markdown report to docs/seo/qa/wave-1.md.
 *
 *   node scripts/content-qa.mjs [baseUrl] [--out <file>] [--concurrency <n>]
 *   npm run qa:content -- http://localhost:3000
 *
 * No dependencies: Node 20+ fetch, regex-based HTML extraction.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ------------------------------------------------------------------ */
/* Pure helpers (exported for tests)                                   */
/* ------------------------------------------------------------------ */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", shy: "", ndash: "–", mdash: "—", bdquo: "„", ldquo: "“", rdquo: "”", euro: "€", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß" };

export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e] ?? m;
  });
}

/** Tags → spaces, entities decoded, whitespace collapsed. */
export function textOf(html) {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? "") : null;
}

export function extractTitle(html) {
  const m = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return m ? textOf(m[1]) : null;
}

export function extractMetaDescription(html) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if ((attr(tag, "name") ?? "").toLowerCase() === "description") return attr(tag, "content");
  }
  return null;
}

/** Inner HTML of the first <main>; falls back to <body>. */
export function extractMain(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
  if (m) return m[1];
  const b = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  return b ? b[1] : html;
}

/** Remove whole elements (non-nested-safe for same tag, good enough for nav/header/footer/script/style). */
export function stripElements(html, tags) {
  let out = html.replace(/<!--[\s\S]*?-->/g, "");
  for (const t of tags) {
    const re = new RegExp(`<${t}\\b[\\s\\S]*?<\\/${t}>`, "gi");
    let prev;
    do {
      prev = out;
      out = out.replace(re, " ");
    } while (out !== prev);
  }
  return out;
}

const dropMarkers = (h) => h.replace(/<mark\b[^>]*\bdata-pruefen\b[^>]*>[\s\S]*?<\/mark>/gi, " ");

/** Visible text of <main> without chrome and without [PRÜFEN] markers (they are editorial, not content). */
export function mainText(html) {
  return textOf(stripElements(dropMarkers(extractMain(html)), ["script", "style", "noscript", "template", "svg", "nav", "header", "footer"]));
}

export function countWords(text) {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function extractH1s(html) {
  return [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]));
}

/** First meaningful paragraph of <main>: [data-answer-first] if present, else the first <p> with ≥ 60 chars, else the first <p>. */
export function firstParagraph(html) {
  const main = stripElements(dropMarkers(extractMain(html)), ["script", "style", "nav", "header", "footer"]);
  const ps = [...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)].map((m) => ({ attrs: m[1], text: textOf(m[2]) })).filter((p) => p.text);
  const answer = ps.find((p) => /data-answer-first/i.test(p.attrs));
  if (answer) return answer.text;
  return (ps.find((p) => p.text.length >= 60) ?? ps[0])?.text ?? "";
}

export function extractAnchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({ href: attr(m[1], "href"), text: textOf(m[2]) })).filter((a) => a.href);
}

/**
 * Normalise an href to an internal path ("/foo/bar") or null when external / non-page.
 * `hosts` = hostnames treated as internal (base URL host + production host).
 */
export function internalPath(href, pageUrl, hosts) {
  if (!href || /^(mailto:|tel:|javascript:|data:|#)/i.test(href)) return null;
  let u;
  try {
    u = new URL(href, pageUrl);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || !hosts.includes(u.hostname)) return null;
  let p = decodeURI(u.pathname);
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p;
}

/** Links inside the "Quellen" block (h2#quellen … next </ol>/</ul>). */
export function extractSources(html) {
  const m = html.match(/id=["']quellen["'][\s\S]*?(<(ol|ul)\b[\s\S]*?<\/\2>)/i);
  if (!m) return [];
  return extractAnchors(m[1])
    .map((a) => a.href)
    .filter((h) => /^https?:\/\//i.test(h));
}

export function extractPruefen(html) {
  return [...html.matchAll(/<mark\b([^>]*\bdata-pruefen\b[^>]*)>([\s\S]*?)<\/mark>/gi)].map((m) => {
    const text = textOf(m[2]);
    const title = attr(m[1], "title");
    return title ? `${text} (${title})` : text;
  });
}

export function hasPraxisPlaceholder(html) {
  return /data-qa-placeholder\s*=\s*["']praxis["']/i.test(html);
}

export function extractDataWords(html) {
  const m = html.match(/data-words\s*=\s*["'](\d+)["']/i);
  return m ? Number(m[1]) : null;
}

export function extractJsonLdTypes(html) {
  const types = new Set();
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    if (n["@type"]) [].concat(n["@type"]).forEach((t) => types.add(String(t)));
    for (const v of Object.values(n)) if (v && typeof v === "object") walk(v);
  };
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(m[1]));
    } catch {
      types.add("(ungültiges JSON-LD)");
    }
  }
  return [...types];
}

const UMLAUTS = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
export const foldUmlauts = (s) => s.replace(/[äöüß]/g, (c) => UMLAUTS[c]);
const norm = (s) => s.toLowerCase().replace(/[‐-―-]/g, "-").replace(/\s+/g, " ").trim();

/**
 * Keyword presence: "ja" = phrase found (case-insensitive, raw or with umlauts folded on both sides),
 * "Wörter" = every keyword word found but not as a phrase, "nein" otherwise, "–" without keyword.
 */
export function keywordPresence(keyword, text) {
  if (!keyword) return "–";
  const k = norm(keyword);
  const t = norm(text ?? "");
  if (!t) return "nein";
  if (t.includes(k) || foldUmlauts(t).includes(foldUmlauts(k))) return "ja";
  const words = foldUmlauts(k).split(/[\s-]+/).filter(Boolean);
  const ft = foldUmlauts(t);
  return words.every((w) => ft.includes(w)) ? "Wörter" : "nein";
}

/** Minimal RFC 4180 CSV parser (quoted fields, "" escapes, CRLF). */
export function parseCsv(src) {
  const rows = [];
  let row = [];
  let field = "";
  let q = false;
  src = src.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.some((f) => f.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

/** "pillar" | "service" | "other" – from the keyword map's page_type, with URL-based fallback. */
export function pageKind(p, pageType = "") {
  if (/pillar/i.test(pageType) || /^\/ratgeber\/[^/]+$/.test(p)) return "pillar";
  if (/^service/i.test(pageType) || (!pageType && /^\/leistungen\//.test(p) && !/planungshilfen/.test(p))) return "service";
  return "other";
}

/** Analyse one HTML document. */
export function analysePage(html, pageUrl, hosts) {
  const title = extractTitle(html);
  const description = extractMetaDescription(html);
  const h1s = extractH1s(html);
  const main = extractMain(html);
  const mainNoChrome = stripElements(main, ["nav", "header", "footer"]);
  const mainLinks = [...new Set(extractAnchors(mainNoChrome).map((a) => internalPath(a.href, pageUrl, hosts)).filter(Boolean))];
  const allLinks = [...new Set(extractAnchors(html).map((a) => internalPath(a.href, pageUrl, hosts)).filter(Boolean))];
  return {
    title,
    description,
    h1s,
    words: countWords(mainText(html)),
    dataWords: extractDataWords(html),
    firstParagraph: firstParagraph(html),
    mainLinks,
    allLinks,
    sources: [...new Set(extractSources(html))],
    pruefen: extractPruefen(html),
    praxis: hasPraxisPlaceholder(html),
    jsonLd: extractJsonLdTypes(html),
  };
}

/* ------------------------------------------------------------------ */
/* Crawl                                                               */
/* ------------------------------------------------------------------ */

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k], k);
      }
    }),
  );
  return out;
}

async function fetchText(url) {
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "axtner-content-qa" } });
    return { status: res.status, html: await res.text(), finalUrl: res.url };
  } catch (e) {
    return { status: 0, html: "", error: String(e?.message ?? e) };
  }
}

async function checkStatus(url) {
  try {
    let res = await fetch(url, { method: "HEAD", redirect: "follow" });
    if (res.status === 405 || res.status === 501) res = await fetch(url, { redirect: "follow" });
    return res.status;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const yn = (b) => (b ? "ja" : "nein");

export function flagsFor(r) {
  const f = [];
  if (r.status !== 200) f.push(`HTTP ${r.status}`);
  const tl = r.title?.length ?? 0;
  if (tl < 30 || tl > 65) f.push(`Title ${tl}`);
  const dl = r.description?.length ?? 0;
  if (dl < 120 || dl > 165) f.push(`Description ${dl}`);
  if (r.h1s.length !== 1) f.push(`H1 ×${r.h1s.length}`);
  if (r.kind === "service" && r.words < 300) f.push(`Wörter < 300`);
  if (r.kind === "pillar" && r.words < 1200) f.push(`Wörter < 1200`);
  if (r.inLinks === 0 && r.path !== "/") f.push("Waise");
  if (r.brokenLinks.length) f.push(`${r.brokenLinks.length} Link(s) → 404`);
  return f;
}

const ABWEICHUNGEN = [
  "Notdienst-Aussage und Wartungsvertrag-Erinnerung entfernt (nicht verifiziert).",
  "`budgetRules` in `src/content/catalog.ts` sind Platzhalterwerte.",
  "Fachprüfer ist Platzhalter.",
  "KfW 455-B: Mittel für 2026 ausgeschöpft, laut KfW derzeit keine Anträge möglich (gelesen am 16.12.2026). 2027 erneut prüfen.",
  "Alle Preisfakten sind `null`, bis Axtner-Daten vorliegen.",
  "BEG und GModG: an Richtlinie, KfW-Merkblatt 458 und Gesetzestext geprüft (16.12.2026). Zum 01.02.2027 (Klimabonus, Kostenobergrenze) und im 1. Quartal 2027 (Wärmepumpen) anpassen.",
];

export function renderReport({ base, generatedAt, results, facts, programs }) {
  const L = [];
  const flagged = results.filter((r) => r.flags.length);
  L.push("# Content-QA – Welle 1", "");
  L.push(`Erzeugt: ${generatedAt} · Basis-URL: ${base} · Seiten: ${results.length} · mit Auffälligkeiten: ${flagged.length}`, "");
  L.push(
    "Regeln: Title 30–65 Zeichen · Description 120–165 · genau eine H1 · Leistungsseiten ≥ 300 Wörter, Ratgeber-Pillars ≥ 1200 · mindestens ein interner Link aus dem Hauptbereich einer anderen Seite · keine internen Links auf 404.",
    "",
    "Keyword: **ja** = Phrase gefunden (Groß/Klein egal, auch mit ä→ae usw.), **Wörter** = alle Wörter vorhanden, aber nicht als Phrase.",
    "",
  );

  L.push("## Übersicht", "");
  L.push("| URL | HTTP | Title | Desc. | H1 | Wörter | KW Title/H1/P1 | Links aus/ein | Quellen | PRÜFEN | Praxis-Platzh. | Flags |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of results) {
    L.push(
      `| ${cell(r.path)} | ${r.status} | ${r.title?.length ?? 0} | ${r.description?.length ?? 0} | ${r.h1s.length} | ${r.words} | ${r.kw.title}/${r.kw.h1}/${r.kw.p1} | ${r.mainLinks.length}/${r.inLinks} | ${r.sources.length} | ${r.pruefen.length} | ${yn(r.praxis)} | ${cell(r.flags.join(", ") || "–")} |`,
    );
  }
  L.push("");

  L.push("## Details je URL", "");
  for (const r of results) {
    L.push(`### ${r.path}`, "");
    L.push(`- HTTP: ${r.status}${r.error ? ` (${r.error})` : ""}`);
    L.push(`- Seitentyp: ${r.kind}${r.pageType ? ` (Keyword-Map: ${r.pageType})` : ""}`);
    L.push(`- Title (${r.title?.length ?? 0}): ${r.title ?? "–"}`);
    L.push(`- Description (${r.description?.length ?? 0}): ${r.description ?? "–"}`);
    L.push(`- H1 (${r.h1s.length}): ${r.h1s.map((h) => `„${h}“`).join(" · ") || "–"}`);
    L.push(`- Wörter im Hauptbereich: ${r.words}${r.dataWords != null ? ` (data-words: ${r.dataWords})` : ""}`);
    L.push(`- Primär-Keyword: ${r.keyword ? `„${r.keyword}“ – Title: ${r.kw.title}, H1: ${r.kw.h1}, erster Absatz: ${r.kw.p1}` : "– (nicht in keyword-map.csv)"}`);
    L.push(`- Interne Links aus dem Hauptbereich (${r.mainLinks.length}): ${r.mainLinks.join(", ") || "–"}`);
    L.push(`- Interne Links hierher (${r.inLinks}): ${r.inFrom.join(", ") || "–"}`);
    L.push(`- Quellen (#quellen): ${r.sources.length}`);
    L.push(`- [PRÜFEN]-Marker (${r.pruefen.length})${r.pruefen.length ? ":" : ""}`);
    for (const [t, n] of tally(r.pruefen)) L.push(`  - ${t}${n > 1 ? ` ×${n}` : ""}`);
    L.push(`- Praxis-Platzhalter: ${yn(r.praxis)}`);
    L.push(`- JSON-LD @type: ${r.jsonLd.join(", ") || "–"}`);
    if (r.brokenLinks.length) L.push(`- Links auf Fehlerseiten: ${r.brokenLinks.map((b) => `${b.path} (${b.status})`).join(", ")}`);
    L.push(`- Flags: ${r.flags.join(", ") || "keine"}`, "");
  }

  L.push("## Alle [PRÜFEN]-Marker", "");
  const markers = new Map();
  for (const r of results) for (const t of new Set(r.pruefen)) markers.set(t, [...(markers.get(t) ?? []), r.path]);
  if (!markers.size) L.push("Keine.", "");
  else {
    L.push("| Marker | Seiten |", "|---|---|");
    for (const [t, pages] of [...markers].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "de")))
      L.push(`| ${cell(t)} | ${cell(pages.join(", "))} |`);
    L.push("");
  }

  L.push("## Ungeprüfte Fakten", "", "### Fakten (`src/content/seed/facts.json`, verified = false)", "");
  const unverified = Object.entries(facts).filter(([, f]) => !f.verified);
  if (!unverified.length) L.push("Keine.", "");
  else {
    L.push("| ID | Bezeichnung | Wert | Quelle | Stand |", "|---|---|---|---|---|");
    for (const [id, f] of unverified)
      L.push(`| ${cell(id)} | ${cell(f.label)} | ${cell(f.value ?? "null")} | ${f.source?.url ? `[${cell(f.source.title ?? f.source.url)}](${f.source.url})` : cell(f.source?.title ?? "–")} | ${cell(f.stand ?? "–")} |`);
    L.push("");
  }
  L.push("### Förderprogramme (`src/content/seed/funding-programs.json`, lastVerified = null)", "");
  const unp = programs.filter((p) => p.lastVerified == null);
  if (!unp.length) L.push("Keine.", "");
  else {
    L.push("| ID | Programm | Anbieter | Quelle |", "|---|---|---|---|");
    for (const p of unp) L.push(`| ${cell(p.id)} | ${cell(p.name)} | ${cell(p.provider)} | ${p.sourceUrl ? `<${p.sourceUrl}>` : "–"} |`);
    L.push("");
  }

  L.push("## Quellen zum Prüfen", "", "Externe Quellen aus den #quellen-Blöcken (nicht abgerufen).", "");
  const sources = new Map();
  for (const r of results) for (const s of r.sources) sources.set(s, [...(sources.get(s) ?? []), r.path]);
  if (!sources.size) L.push("Keine.", "");
  else {
    for (const [s, pages] of [...sources].sort((a, b) => a[0].localeCompare(b[0]))) L.push(`- [ ] <${s}> – ${pages.join(", ")}`);
    L.push("");
  }

  L.push("## Abweichungen", "");
  for (const a of ABWEICHUNGEN) L.push(`- ${a}`);
  L.push("");
  return L.join("\n");
}

function tally(list) {
  const m = new Map();
  for (const x of list) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

function parseArgs(argv) {
  const opts = { base: "http://localhost:3000", out: path.join(ROOT, "docs/seo/qa/wave-1.md"), concurrency: 6 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = path.resolve(argv[++i]);
    else if (a === "--concurrency") opts.concurrency = Math.max(1, Number(argv[++i]) || 6);
    else if (a === "-h" || a === "--help") opts.help = true;
    else if (!a.startsWith("-")) opts.base = a;
  }
  opts.base = opts.base.replace(/\/+$/, "");
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log("Usage: node scripts/content-qa.mjs [baseUrl=http://localhost:3000] [--out docs/seo/qa/wave-1.md] [--concurrency 6]");
    return;
  }
  const base = new URL(opts.base);

  const sm = await fetchText(`${opts.base}/sitemap.xml`);
  if (sm.status !== 200) throw new Error(`sitemap.xml: HTTP ${sm.status}${sm.error ? ` (${sm.error})` : ""} – läuft der Server unter ${opts.base}?`);
  const locs = [...sm.html.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1]));
  const prodHosts = [...new Set(locs.map((l) => new URL(l).hostname))];
  const hosts = [base.hostname, ...prodHosts];
  const paths = [...new Set(locs.map((l) => internalPath(l, opts.base, hosts)).filter(Boolean))];
  console.log(`${paths.length} URLs aus sitemap.xml, crawle ${opts.base} …`);

  const kmap = new Map(parseCsv(await readFile(path.join(ROOT, "docs/seo/keyword-map.csv"), "utf8")).map((r) => [r.url.replace(/(.)\/+$/, "$1"), r]));
  const facts = JSON.parse(await readFile(path.join(ROOT, "src/content/seed/facts.json"), "utf8"));
  const programs = JSON.parse(await readFile(path.join(ROOT, "src/content/seed/funding-programs.json"), "utf8"));

  const results = await pool(paths, opts.concurrency, async (p) => {
    const url = opts.base + p;
    const { status, html, error } = await fetchText(url);
    const a = analysePage(html, url, hosts);
    const row = kmap.get(p);
    const keyword = row?.primary_keyword || null;
    process.stdout.write(".");
    return {
      path: p,
      status,
      error,
      ...a,
      pageType: row?.page_type ?? "",
      kind: pageKind(p, row?.page_type ?? ""),
      keyword,
      kw: { title: keywordPresence(keyword, a.title), h1: keywordPresence(keyword, a.h1s.join(" ")), p1: keywordPresence(keyword, a.firstParagraph) },
    };
  });
  process.stdout.write("\n");

  // In-links (main-area links only, self-links ignored).
  const inFrom = new Map(paths.map((p) => [p, new Set()]));
  for (const r of results) for (const l of r.mainLinks) if (l !== r.path) (inFrom.get(l) ?? inFrom.set(l, new Set()).get(l)).add(r.path);

  // Status of every unique internal href (whole page), each checked once.
  const crawled = new Map(results.map((r) => [r.path, r.status]));
  const toCheck = [...new Set(results.flatMap((r) => r.allLinks))].filter((l) => !crawled.has(l));
  console.log(`Prüfe ${toCheck.length} weitere interne Linkziele …`);
  const checked = await pool(toCheck, opts.concurrency, (l) => checkStatus(opts.base + l.split("/").map(encodeURIComponent).join("/")));
  toCheck.forEach((l, i) => crawled.set(l, checked[i]));

  for (const r of results) {
    r.inFrom = [...(inFrom.get(r.path) ?? [])].sort();
    r.inLinks = r.inFrom.length;
    r.brokenLinks = r.allLinks.map((l) => ({ path: l, status: crawled.get(l) })).filter((b) => b.status === 404 || b.status === 0 || b.status >= 500);
    r.flags = flagsFor(r);
  }

  const report = renderReport({ base: opts.base, generatedAt: new Date().toISOString().slice(0, 16).replace("T", " "), results, facts, programs });
  await mkdir(path.dirname(opts.out), { recursive: true });
  await writeFile(opts.out, report, "utf8");
  const flagged = results.filter((r) => r.flags.length).length;
  console.log(`Bericht: ${path.relative(ROOT, opts.out)} · ${results.length} Seiten · ${flagged} mit Auffälligkeiten`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((e) => {
    console.error(e.message ?? e);
    process.exit(1);
  });
}
