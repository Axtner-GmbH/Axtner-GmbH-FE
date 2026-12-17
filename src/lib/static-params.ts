/**
 * With Cache Components Next.js stops the build when `generateStaticParams` returns an empty list. That happens as soon
 * as Frappe has no entry of a kind (no funding sub-page imported yet, every job closed). Then one address that no
 * content can have is returned instead; its page calls notFound() and nothing links to it.
 */
export const KEIN_EINTRAG = "kein-eintrag";

export function mindestensEins<T>(params: T[], ersatz: T): T[] {
  return params.length > 0 ? params : [ersatz];
}
