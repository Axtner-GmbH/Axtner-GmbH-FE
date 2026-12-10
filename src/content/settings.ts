import type { NavItem, SiteSettings } from "@/lib/data/types";

/**
 * Website Settings Axtner (Single DocType in Frappe later).
 * Values marked VERIFY are not in the audit and must be confirmed by Axtner.
 */
export const settings: SiteSettings = {
  companyName: "Axtner GmbH",
  owner: "Luca La Gaipa",
  tagline: "Heizung & Bad in Bad Wörishofen",
  street: "", // VERIFY: street address is not in the audit
  zip: "86825",
  city: "Bad Wörishofen",
  phone: "+49 8247 5830",
  phoneHref: "tel:+4982475830",
  email: "info@axtner-gmbh.de", // VERIFY: e-mail address is not in the audit
  openingHours: [
    { days: "Mo – Do", hours: "08:00 – 17:00 Uhr", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "08:00", closes: "17:00" },
    { days: "Fr", hours: "08:00 – 14:00 Uhr", dayOfWeek: ["Friday"], opens: "08:00", closes: "14:00" },
    { days: "Sa – So", hours: "geschlossen", dayOfWeek: ["Saturday", "Sunday"] },
  ],
  geo: { lat: 48.0066, lng: 10.5986 }, // VERIFY: town centre, replace with exact location
  socials: { instagram: "https://instagram.com/axtner_gmbh" },
  foundedYear: 1975,
  defaultOgImage: "/opengraph-image",
  showrooms: [
    { name: "ELEMENTS Ausstellung Kaufbeuren", city: "Kaufbeuren", url: "https://www.elements-show.de/Kaufbeuren" },
    { name: "ELEMENTS Ausstellung Memmingen", city: "Memmingen" },
  ],
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Leistungen",
    href: "/leistungen",
    children: [
      {
        label: "Bad",
        href: "/leistungen/bad",
        description: "Modernisierung, barrierefrei, Inspiration",
        children: [
          { label: "Badmodernisierung", href: "/leistungen/bad/badmodernisierung" },
          { label: "Barrierefreies Bad", href: "/leistungen/bad/barrierefreies-bad" },
          { label: "Badinspiration & Musterbäder", href: "/leistungen/bad/badinspiration-und-musterbaeder" },
        ],
      },
      {
        label: "Heizung",
        href: "/leistungen/heizung",
        description: "Modernisierung, regenerativ, Förderung, Service",
        children: [
          { label: "Heizungsmodernisierung", href: "/leistungen/heizung/heizungsmodernisierung" },
          { label: "Regenerativ heizen", href: "/leistungen/heizung/regenerativ-heizen" },
          { label: "Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
          { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
          { label: "Heizen mit Gas", href: "/leistungen/heizung/heizen-mit-gas" },
        ],
      },
      {
        label: "Haustechnik",
        href: "/leistungen/haustechnik",
        description: "Wasser, Gebäudemanagement, Photovoltaik",
        children: [
          { label: "Wasser / Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser" },
          { label: "Gebäudemanagement", href: "/leistungen/haustechnik/gebaeudemanagement" },
          { label: "Photovoltaik", href: "/leistungen/haustechnik/photovoltaik" },
        ],
      },
      {
        label: "Lüftung, Klima & Kälte",
        href: "/leistungen/lueftung-klima-und-kaeltetechnik",
        description: "Raumklima, Klimaanlagen",
        children: [{ label: "Samsung-Klimaanlage", href: "/samsung-klimaanlage" }],
      },
    ],
  },
  {
    label: "Über uns",
    href: "/ueber-uns",
    children: [
      { label: "Jobs", href: "/ueber-uns/jobs", description: "Arbeiten bei Axtner GmbH" },
      { label: "Partner", href: "/ueber-uns/partner", description: "Unsere Partner und Hersteller" },
      { label: "Aktuelles", href: "/ueber-uns/aktuelles", description: "Neuigkeiten, Trends & Inspiration" },
    ],
  },
  {
    label: "Planungshilfen",
    href: "/leistungen/planungshilfen",
    children: [
      { label: "3D Planer", href: "/leistungen/planungshilfen/3d-planer", description: "Bad und Wohnung in 3D planen" },
      { label: "Heizungsanfrage-Assistent", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", description: "In 3 Schritten zur Heizungsanfrage" },
      { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator", description: "Preisrahmen für Ihr neues Bad" },
      { label: "Virtueller Showroom", href: "/leistungen/planungshilfen/elements-plus", description: "Stile und Marken entdecken" },
    ],
  },
  {
    label: "Ratgeber",
    href: "/ratgeber",
    children: [
      { label: "Wärmepumpe", href: "/ratgeber/waermepumpe", description: "Technik, Kosten, Eignung im Altbau" },
      { label: "Heizung", href: "/ratgeber/heizung", description: "Heizungsarten, Gesetz, Heizungstausch" },
      { label: "Bad", href: "/ratgeber/bad", description: "Badsanierung planen, Kosten, Ablauf" },
      { label: "Haustechnik", href: "/ratgeber/haustechnik", description: "Trinkwasser, Lüftung, Warmwasser" },
      { label: "Förderung", href: "/foerderung", description: "KfW, BAFA, Pflegekasse, Steuerbonus" },
      { label: "Rechner", href: "/rechner", description: "Kosten, Förderung, Heizlast und Fliesen berechnen" },
    ],
  },
  { label: "Produkte", href: "/produkte" },
];

/** /agb is hidden until terms exist (audit finding 1). */
export const legalNav: NavItem[] = [
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "Kontakt", href: "/kontakt" },
];
