import type { TileLook } from "@/lib/tiles/layout";

﻿import type { RichNode } from "./content-schema";

/**
 * Data types for the frontend. They mirror the planned Frappe DocTypes
 * (app `axtner_web`, see docs/Axtner-Website-Planner-Prompt.md) so the mock
 * adapter can later be swapped for a Frappe adapter without touching pages.
 */

export type ImageRef = {
  /** Path below /public, e.g. "/images/home-hero.webp" */
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Link = { label: string; href: string };

/* ───────── Website Settings Axtner (Single) ───────── */
export type OpeningHours = { days: string; hours: string; dayOfWeek: string[]; opens?: string; closes?: string };

export type SiteSettings = {
  companyName: string;
  owner: string;
  tagline: string;
  street: string;
  zip: string;
  city: string;
  phone: string;
  phoneHref: string;
  email: string;
  openingHours: OpeningHours[];
  geo: { lat: number; lng: number };
  socials: { instagram?: string };
  foundedYear: number;
  defaultOgImage: string;
  showrooms: Showroom[];
  legal: LegalInfo;
};

/** Impressum data (§ 5 DDG, § 2 DL-InfoV, § 18 Abs. 2 MStV) and Datenschutz contacts. */
export type LegalInfo = {
  registerCourt: string;
  registerNumber: string;
  vatId: string;
  /** Zuständige Kammer / Aufsichtsbehörde for a Handwerksbetrieb */
  chamber: { name: string; address: string; phone: string; email: string; url: string };
  /** Verantwortlich für journalistisch-redaktionelle Inhalte (§ 18 Abs. 2 MStV) */
  contentResponsible: string;
  /** Datenschutzbeauftragte/r (name + contact) – empty if none is appointed */
  dataProtectionOfficer: string;
  /** Hosting provider of the website, as named in the Datenschutzerklärung */
  hostingProvider: string;
};

export type Showroom = { name: string; city: string; url?: string };

/* ───────── Navigation ───────── */
export type NavItem = {
  label: string;
  href: string;
  description?: string;
  children?: NavItem[];
};

/* ───────── Service Page (content blocks) ───────── */
export type FaqItem = { question: string; answer: string };

export type Block =
  | { type: "intro"; heading: string; subheading?: string; paragraphs: string[]; image?: ImageRef }
  | {
      type: "textImage";
      heading: string;
      subheading?: string;
      paragraphs: string[];
      bullets?: string[];
      image?: ImageRef;
      reverse?: boolean;
      cta?: Link;
    }
  | { type: "features"; heading: string; intro?: string; items: { title: string; text: string; icon?: IconName; image?: ImageRef }[] }
  | { type: "steps"; heading: string; intro?: string; items: { title: string; text: string }[] }
  | { type: "tiles"; heading: string; intro?: string; items: { title: string; text: string; href: string; image?: ImageRef }[] }
  | { type: "faq"; heading: string; items: FaqItem[] }
  | { type: "brands"; heading: string; brands: { name: string; url: string }[] }
  | { type: "cta"; heading: string; text: string; primary: Link; secondary?: Link; image?: ImageRef }
  /** Photo cards (mosaic: the first card large); cards with href link to it, unpublished targets stay unlinked. */
  | { type: "photoCards"; eyebrow?: string; heading: string; intro?: string; items: { title: string; text: string; image: ImageRef; href?: string }[] }
  /** A slim "next step" band in the middle of a page: one sentence, one action, the phone. */
  | { type: "band"; text: string; link: Link }
  /** Objections customers really raise ("Mein Haus ist zu alt für eine Wärmepumpe"), each answered with facts from the page and an optional link to the proof. */
  | { type: "einwaende"; eyebrow?: string; heading: string; intro?: string; items: { einwand: string; antwort: string; link?: Link }[] }
  | { type: "gallery"; heading: string; intro?: string; items: { title: string; text?: string; image: ImageRef }[] }
  | { type: "productList"; heading: string; intro?: string; items: { title: string; url?: string }[] }
  | { type: "stats"; items: { value: number; prefix?: string; suffix?: string; label: string }[] }
  | { type: "story"; variant: "bad" | "heizung" | "haustechnik" }
  /** Service enquiry (#anfrage): the page's own short questions as chips, then contact details; phone and hours beside it. */
  | {
      type: "anfrage";
      heading: string;
      intro?: string;
      /** topic sent with the lead, e.g. "Badmodernisierung" */
      thema: string;
      /** submit button label, e.g. "Beratung anfragen" */
      submit: string;
      fragen: { id: string; label: string; options: string[]; required?: boolean }[];
      /** "So geht es weiter": what happens after sending, 2–4 short lines */
      danach?: string[];
      accent?: "wasser" | "kupfer" | "schiefer";
    }
  /** Process as a photo story: sticky photo stage on desktop, one photo card per step on phones. */
  | { type: "ablauf"; eyebrow: string; heading: string; intro: string; accent?: "wasser" | "kupfer" | "schiefer"; layout?: "buehne" | "zeitleiste" | "wechsel"; steps: { title: string; text: string; points: string[]; image: ImageRef }[] }
  | { type: "form"; form: "service" | "contact" | "samsung" | "jobs" | "heizung-wizard" | "bad-wizard"; heading?: string; intro?: string }
  | { type: "planningTools"; heading: string; exclude?: string[] }
  | { type: "subsidy"; heading: string; items: { value: string; label: string }[] }
  /** Long-form section: text, tables (Richtwert), checklists, steps, "Aus unserer Praxis" (see content-schema RichNode). */
  | { type: "prose"; heading?: string; id?: string; intro?: string; nodes: RichNode[]; tone?: "paper" | "stone" }
  /** Förderung box linking to the matching /foerderung page; programmes from funding-programs.json. */
  | { type: "foerderBox"; heading: string; text: string; programs?: string[]; primary: Link; secondary?: Link }
  /** Related Ratgeber/service links with descriptive anchors; unpublished targets are left out. */
  | { type: "related"; heading: string; items: { label: string; href: string; text?: string }[] };

export type IconName =
  | "drop"
  | "flame"
  | "sun"
  | "leaf"
  | "shield"
  | "wrench"
  | "clock"
  | "euro"
  | "home"
  | "spark"
  | "check"
  | "users"
  | "wind"
  | "bath";

export type ServicePage = {
  /** Full path without leading slash, e.g. "leistungen/bad/badmodernisierung" */
  slug: string;
  title: string;
  description: string;
  navLabel: string;
  hero: {
    eyebrow?: string;
    heading: string;
    text?: string;
    image?: ImageRef;
    ctas?: Link[];
    /** Three or four short proof points under the hero text ("Ein Ansprechpartner für alle Gewerke"). Facts only. */
    points?: string[];
  };
  /** "Kurz beantwortet" right under the hero: the answer in two sentences and three key figures, all taken from the page. With it the page also gets the chapter list. */
  answer?: {
    /** The customer's own question, shown as the heading of the box ("Was kostet …?", "Lohnt sich …?"). */
    question?: string;
    text: string;
    facts: { value: string; label: string }[];
  };
  blocks: Block[];
  ogImage?: string;
  noindex?: boolean;
};

/* ───────── News Article ───────── */
export type NewsArticle = {
  slug: string;
  title: string;
  /** Optional shorter <title> (max. 65 chars incl. " | Axtner") when `title` is too long */
  seoTitle?: string;
  /** Teaser title used in sliders/cards (audit H3 on home) */
  cardTitle: string;
  h1: string;
  description: string;
  excerpt: string;
  publishedOn: string;
  category: "Bad" | "Heizung" | "Küche" | "Haustechnik";
  brand?: string;
  cover: ImageRef;
  body: ArticleNode[];
  manufacturerLinks: Link[];
};

export type ArticleNode =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] };

/* ───────── Job Opening ───────── */
export type JobOpening = {
  /** Full path without leading slash (kept from the old site) */
  slug: string;
  title: string;
  description: string;
  intro: string;
  tasks: string[];
  profile: string[];
  benefits: string[];
  employmentType: "FULL_TIME" | "PART_TIME";
  datePosted: string;
};

/* ───────── Products (ERPNext Item + Planner Catalog Item) ───────── */
export type RoomType = "bad" | "wc" | "kueche" | "wohnen" | "schlafen" | "flur" | "kinder" | "abstell" | "balkon";
export type Style = "modern" | "natuerlich" | "klassisch" | "abwechslungsreich";
export type MountType = "floor" | "wall" | "ceiling" | "corner";

export type CatalogCategory =
  | "badewanne"
  | "dusche"
  | "waschtisch"
  | "armatur"
  | "badmoebel"
  | "spiegel"
  | "wc"
  | "bidet"
  | "heizkoerper"
  | "accessoire"
  | "moebel"
  | "kueche"
  | "licht"
  | "deko";

export type PrimitiveShape =
  | "bathtub"
  | "shower"
  | "basin"
  | "vanity"
  | "mirror"
  | "toilet"
  | "bidet"
  | "radiator"
  | "cabinet"
  | "box"
  | "bed"
  | "sofa"
  | "table"
  | "chair"
  | "plant"
  | "rug"
  | "lamp-ceiling"
  | "lamp-pendant"
  | "lamp-wall"
  | "spot"
  | "picture"
  | "shelf"
  | "kitchen-base"
  | "kitchen-wall"
  | "bathtub-freestanding"
  | "shower-tray"
  | "shower-column"
  | "tap"
  | "tap-wall"
  | "tap-floor"
  | "accessory"
  | "flush-plate";

export type Product = {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: CatalogCategory;
  categoryLabel: string;
  roomTypes: RoomType[];
  styles: Style[];
  price: number;
  description: string;
  /** Dimensions in mm */
  width: number;
  depth: number;
  height: number;
  mount: MountType;
  /** Height of the bottom edge above floor for wall items (mm) */
  elevation?: number;
  shape: PrimitiveShape;
  variants: { id: string; label: string; color: string }[];
  /** Required free space in front (mm) */
  clearance?: number;
  light?: { lumen: number; kelvin: number };
  placeholder: boolean;
  glb?: string;
  /** Day of the last change in Frappe (YYYY-MM-DD), for the sitemap */
  updatedOn?: string;
  /** Product photo (cut-out on white), shown in the catalogue, planner and product page */
  image?: { src: string; alt: string };
  /** Further photos (file name + _2, _3 …) */
  gallery?: { src: string; alt: string }[];
  /** Dimensions are typical values for the product group, not the manufacturer's exact data */
  approxDimensions?: boolean;
  /** Kept only so older plans still render; not listed in the catalogue */
  hidden?: boolean;
  /** Product type within the category, e.g. "Aufsatzschalen" (filter on /produkte) */
  productType?: string;
  /** Feature lines from Axtner's product data */
  features?: string[];
  /** Dimensions as stated in the product data, e.g. "165x600x470 mm" */
  manufacturerDims?: string;
  manufacturerNumber?: string;
  /** Real product data (description, article number) is available: the product page may be indexed */
  hasProductData?: boolean;
};

export type ProductFilters = {
  room?: RoomType;
  brand?: string;
  style?: Style;
  category?: CatalogCategory;
  maxPrice?: number;
  q?: string;
};

/* ───────── Planner Material ───────── */
export type PlannerMaterial = {
  id: string;
  name: string;
  type: "tile" | "wood" | "stone" | "paint" | "wallpaper";
  color: string;
  /** Second colour used for procedural patterns */
  accent?: string;
  roughness: number;
  metalness?: number;
  /** One tile (or plank) in metres: width × height on a wall, width × depth on the floor */
  tileSize?: [number, number];
  /** Shape, photo, joint and laying patterns; missing = plain rectangular tiles */
  look?: TileLook;
  /** 0 = price on request */
  pricePerM2: number;
  /** Not offered any more; older plans still show it */
  hidden?: boolean;
  /** Product photo for the swatch */
  image?: string;
  brand?: string;
};

/* ───────── Planner Style Package ───────── */
export type PlacementRule = "longest-wall" | "next-to-window" | "centered" | "corner" | "opposite-door" | "any-wall";
export type StylePackage = {
  id: string;
  name: string;
  style: Style;
  roomType: RoomType;
  items: { productSlug: string; rule: PlacementRule; variant?: string }[];
  floorMaterial: string;
  wallMaterial: string;
};

/* ───────── Planner Template ───────── */
export type PlannerTemplate = {
  id: string;
  name: string;
  mode: "bad" | "wohnung";
  description: string;
  area: number;
  /** Builds a plan from the template (serialisable JSON in Frappe) */
  planJson: unknown;
};

/* ───────── Budget Rule ───────── */
export type BudgetRule = {
  size: "bis-8" | "8-15" | "ueber-15";
  standard: "basis" | "komfort" | "premium";
  scope: "sanierung" | "neubau";
  min: number;
  max: number;
};
