import type { Metadata } from "next";
import type { FaqItem, JobOpening, NewsArticle, Product, ServicePage, SiteSettings } from "@/lib/data/types";
import { absoluteUrl } from "@/lib/utils";

/**
 * Page metadata: absolute title, description, canonical, OG image (default fallback, finding 7),
 * noindex only where asked (legal pages, finding 0).
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  noindex,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const ogImage = image ?? "/opengraph-image";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    // a page's openGraph replaces the one of the root layout as a whole: locale and site name are repeated here
    openGraph: { title, description, url: path, type, locale: "de_DE", siteName: "Axtner GmbH, Heizung & Bad", images: [{ url: ogImage, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

/* ───────── JSON-LD builders ───────── */

/** Where Axtner works on site (the real service area; also on the service pages). */
const SERVICE_AREA = ["Bad Wörishofen", "Unterallgäu", "Kaufbeuren", "Memmingen", "Mindelheim"];
const BUSINESS_ID = absoluteUrl("/#business");

export function localBusinessLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["HVACBusiness", "Plumber"],
    "@id": BUSINESS_ID,
    name: s.companyName,
    url: absoluteUrl("/"),
    telephone: s.phone,
    email: s.email,
    image: absoluteUrl("/opengraph-image"),
    foundingDate: String(s.foundedYear),
    founder: undefined,
    employee: { "@type": "Person", name: s.owner, jobTitle: "Geschäftsführer" },
    address: {
      "@type": "PostalAddress",
      ...(s.street ? { streetAddress: s.street } : {}),
      postalCode: s.zip,
      addressLocality: s.city,
      addressRegion: "Bayern",
      addressCountry: "DE",
    },
    geo: { "@type": "GeoCoordinates", latitude: s.geo.lat, longitude: s.geo.lng },
    openingHoursSpecification: s.openingHours
      .filter((o) => o.opens)
      .map((o) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: o.dayOfWeek, opens: o.opens, closes: o.closes })),
    areaServed: SERVICE_AREA,
    sameAs: [s.socials.instagram].filter(Boolean),
  };
}

/** One service page = one Service, offered by the business on the homepage, in the real service area only. */
export function serviceLd(page: ServicePage, s: SiteSettings) {
  const name = page.navLabel || page.hero.heading;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType: name,
    description: page.description,
    url: absoluteUrl(`/${page.slug}`),
    ...(page.hero.image ? { image: absoluteUrl(page.hero.image.src) } : {}),
    provider: { "@type": ["HVACBusiness", "Plumber"], "@id": BUSINESS_ID, name: s.companyName, url: absoluteUrl("/") },
    areaServed: SERVICE_AREA.map((n) => ({ "@type": "AdministrativeArea", name: n })),
  };
}

/** A free tool that runs in the browser: the calculators and the 3D planner. */
export function webAppLd({ name, description, path, category = "UtilitiesApplication" }: { name: string; description: string; path: string; category?: string }, s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: "de-DE",
    applicationCategory: category,
    operatingSystem: "Alle (im Webbrowser)",
    browserRequirements: "Erfordert JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
    provider: { "@type": "Organization", name: s.companyName, url: absoluteUrl("/") },
  };
}

export function breadcrumbLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.href) })),
  };
}

export function faqLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function newsLd(a: NewsArticle, s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.h1,
    description: a.description,
    datePublished: a.publishedOn,
    dateModified: a.publishedOn,
    image: [absoluteUrl(a.cover.src)],
    mainEntityOfPage: absoluteUrl(`/news/${a.slug}`),
    author: { "@type": "Organization", name: s.companyName, url: absoluteUrl("/") },
    publisher: { "@type": "Organization", name: s.companyName, logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
  };
}

export function jobLd(j: JobOpening, s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: `<p>${j.intro}</p><h3>Aufgaben</h3><ul>${j.tasks.map((t) => `<li>${t}</li>`).join("")}</ul><h3>Profil</h3><ul>${j.profile
      .map((t) => `<li>${t}</li>`)
      .join("")}</ul><h3>Wir bieten</h3><ul>${j.benefits.map((t) => `<li>${t}</li>`).join("")}</ul>`,
    datePosted: j.datePosted,
    employmentType: j.employmentType,
    industry: "Sanitär-, Heizungs- und Klimatechnik",
    occupationalCategory: j.title.replace(/\s*\(m\/w\/d\)/, ""),
    // baseSalary and validThrough only when Axtner supplies them (brief: salary range if Axtner gives one).
    directApply: true,
    hiringOrganization: { "@type": "Organization", name: s.companyName, sameAs: absoluteUrl("/") },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", postalCode: s.zip, addressLocality: s.city, addressRegion: "Bayern", addressCountry: "DE", ...(s.street ? { streetAddress: s.street } : {}) },
    },
  };
}

export function productLd(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    ...(p.sku ? { sku: p.sku } : {}),
    description: p.description,
    category: p.categoryLabel,
    brand: { "@type": "Brand", name: p.brand },
    width: { "@type": "QuantitativeValue", value: p.width, unitCode: "MMT" },
    depth: { "@type": "QuantitativeValue", value: p.depth, unitCode: "MMT" },
    height: { "@type": "QuantitativeValue", value: p.height, unitCode: "MMT" },
    ...(p.image ? { image: absoluteUrl(p.image.src) } : {}),
    // Offer only with a real price (brief: Product + Offer only with a real price)
    ...(p.price > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "EUR",
            price: p.price,
            availability: "https://schema.org/InStock",
            url: absoluteUrl(`/produkte/${p.slug}`),
          },
        }
      : {}),
  };
}
