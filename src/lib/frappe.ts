import "server-only";

/**
 * Server-side client for Frappe (never imported by client components).
 * FRAPPE_URL (env) is the address of the Frappe server; without it the website uses the local content.
 * Every module of axtner_web has its own API user and token (backend: axtner_web/api_access.py), and so does
 * the heatmap app. The token of a call is picked from the method: FRAPPE_TOKEN_<MODUL>=api_key:api_secret.
 * Create or renew them: bench --site <site> execute axtner_web.setup.install.create_api_users
 */
export const frappeEnabled = () => Boolean(process.env.FRAPPE_URL);

export type FrappeModul = "inhalte" | "ratgeber" | "news" | "planer" | "anfragen" | "heatmap";

/** Which module (and so which token) each axtner_web.api method belongs to – the same table as api.py's @module_api. */
const MODUL_VON_METHODE: Record<string, FrappeModul> = {
  get_settings: "inhalte",
  get_page: "inhalte",
  get_paths: "inhalte",
  get_page_slugs: "inhalte",
  get_jobs: "inhalte",
  get_funding: "inhalte",
  get_facts: "inhalte",
  get_redirects: "inhalte",
  get_snippet: "inhalte",
  get_article: "ratgeber",
  get_articles: "ratgeber",
  get_glossary: "ratgeber",
  get_authors: "ratgeber",
  get_clusters: "ratgeber",
  get_news: "news",
  get_news_article: "news",
  get_products: "planer",
  get_product: "planer",
  get_planner_catalog: "planer",
  get_budget_rules: "planer",
  save_plan: "planer",
  load_plan: "planer",
  submit_lead: "anfragen",
  submit_application: "anfragen",
};

function modulVon(path: string): FrappeModul {
  if (path.startsWith("oekovolt_heatmap.")) return "heatmap";
  const m = MODUL_VON_METHODE[path.replace(/^axtner_web\.api\./, "")];
  if (!m) throw new FrappeError(`${path}: keinem Modul zugeordnet (MODUL_VON_METHODE in src/lib/frappe.ts)`, 500);
  return m;
}

function headers(path: string, json: boolean): HeadersInit {
  const modul = modulVon(path);
  const token = process.env[`FRAPPE_TOKEN_${modul.toUpperCase()}`];
  if (!token) throw new FrappeError(`${path}: FRAPPE_TOKEN_${modul.toUpperCase()} fehlt in der Umgebung`, 401);
  const h: Record<string, string> = { Accept: "application/json", Authorization: `token ${token}` };
  if (json) h["Content-Type"] = "application/json";
  if (process.env.FRAPPE_HOST) h.Host = process.env.FRAPPE_HOST; // site name when FRAPPE_URL is an IP
  return h;
}

export class FrappeError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly userMessage?: string,
  ) {
    super(message);
  }
}

async function unwrap<T>(res: Response, method: string): Promise<T> {
  const body = (await res.json().catch(() => ({}))) as { message?: T; _server_messages?: string; exc_type?: string };
  if (!res.ok) {
    let userMessage: string | undefined;
    try {
      const msgs = JSON.parse(body._server_messages ?? "[]") as string[];
      userMessage = msgs.map((m) => (JSON.parse(m) as { message?: string }).message).filter(Boolean)[0];
    } catch {}
    throw new FrappeError(`${method}: HTTP ${res.status} ${body.exc_type ?? ""}`.trim(), res.status, userMessage);
  }
  return body.message as T;
}

/**
 * How long one request may take before the server counts as unreachable (FRAPPE_TIMEOUT_MS, default 5 s).
 * `next build` asks for all pages at once and nobody is waiting for it: 30 s, so the pages are built with the real content.
 */
const timeoutMs = () => Number(process.env.FRAPPE_TIMEOUT_MS) || (process.env.NEXT_PHASE === "phase-production-build" ? 30_000 : 5000);
/** After a network error, timeout or 5xx, skip Frappe for this long so a page does not wait on every call. */
const PAUSE_MS = 30_000;
let pausedUntil = 0;

/** fetch with timeout; marks Frappe as down after a network error or a 5xx answer. */
async function call(method: string, init: RequestInit, url: string): Promise<Response> {
  if (Date.now() < pausedUntil) throw new FrappeError(`${method}: Frappe nicht erreichbar (pausiert)`, 503);
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeoutMs()) });
  } catch (e) {
    pausedUntil = Date.now() + PAUSE_MS;
    throw new FrappeError(`${method}: Frappe nicht erreichbar (${e instanceof Error ? e.message : String(e)})`, 503);
  }
  if (res.status >= 500) pausedUntil = Date.now() + PAUSE_MS;
  return res;
}

/** GET a whitelisted method; returns null for "not found". */
export async function frappeGet<T>(method: string, params: Record<string, string | number | undefined> = {}): Promise<T | null> {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]);
  const res = await call(method, { headers: headers(method, false) }, `${process.env.FRAPPE_URL}/api/method/axtner_web.api.${method}?${qs}`);
  if (res.status === 404) return null;
  return unwrap<T>(res, method);
}

export async function frappePost<T>(method: string, body: Record<string, unknown>): Promise<T> {
  return frappePostMethod<T>(`axtner_web.api.${method}`, body);
}

/** POST to a whitelisted method of any installed app, by its full path (e.g. "oekovolt_heatmap.heatmap.doctype.heatmap_zelle.api.erfassen"). */
export async function frappePostMethod<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await call(path, { method: "POST", headers: headers(path, true), body: JSON.stringify(body) }, `${process.env.FRAPPE_URL}/api/method/${path}`);
  return unwrap<T>(res, path);
}
