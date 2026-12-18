import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Impressum + Datenschutz links for full-screen tools without the site footer (3D planer).
 * § 5 DDG requires the Impressum to be reachable directly from every page.
 */
export function LegalLinks({ className }: { className?: string }) {
  const link = "underline-offset-4 hover:underline focus-visible:underline";
  return (
    <nav aria-label="Rechtliches" className={cn("flex gap-4 text-xs text-schiefer", className)}>
      <Link href="/impressum" className={link}>
        Impressum
      </Link>
      <Link href="/datenschutz" className={link}>
        Datenschutz
      </Link>
    </nav>
  );
}
