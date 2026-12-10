import type { Metadata, Viewport } from "next";
import { Albert_Sans, Literata } from "next/font/google";
import { ConsentManager } from "@/components/consent/ConsentManager";
import { WebVitals } from "@/components/consent/WebVitals";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

/* Type option C (docs/design/DESIGN-PLAN.md §2.2): Albert Sans for display/UI, Literata for long-form text.
   Self-hosted at build time by next/font – no request to Google at runtime. */
const albert = Albert_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-albert",
  display: "swap",
});
const literata = Literata({
  subsets: ["latin", "latin-ext"],
  variable: "--font-literata",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Axtner GmbH, Heizung & Bad in Bad Wörishofen",
    template: "%s",
  },
  description:
    "Axtner GmbH – Inh. Luca La Gaipa ist Ihr Spezialist für alles von Heizungsbau, Kundendienst/Wartung bis Badsanierung und Haustechnik in Bad Wörishofen",
  applicationName: "Axtner GmbH",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "Axtner GmbH, Heizung & Bad",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f8f7f4",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${albert.variable} ${literata.variable}`} suppressHydrationWarning>
      <body className="min-h-svh">
        {children}
        <ConsentManager />
        <WebVitals />
      </body>
    </html>
  );
}
