/**
 * One DocType per website form, laid out like the form itself: same fields, same steps, the wizard questions as
 * labels and the German answer labels as Select options. Option lists come from the website's own
 * src/lib/validation/forms.ts, so the website and Frappe cannot drift apart.
 *
 * Also produces `forms.json` for the API (website key → DocType field, answer value → label).
 */
import { anredeOptions, badSteps, CONSENT_TEXT, experienceOptions, heizungSteps, startOptions } from "../../src/lib/validation/forms.ts";

const f = (fieldname, fieldtype, label, extra = {}) => ({ fieldname, fieldtype, label, ...extra });
const sec = (fieldname, label, extra = {}) => f(fieldname, "Section Break", label, extra);
const col = (fieldname) => ({ fieldname, fieldtype: "Column Break" });

const PERMS = [
  { role: "System Manager", read: 1, write: 1, create: 1, delete: 1, report: 1, export: 1, print: 1, email: 1, share: 1 },
  { role: "Axtner Vertrieb", read: 1, write: 1, create: 1, report: 1, export: 1, print: 1, email: 1 },
];

/** A Select built from the website's option list; `map` (value → label) is used by the API. */
function choice(key, label, options, extra = {}) {
  const opts = options.filter((o) => o.value !== "");
  return { key, field: f(key, "Select", label, { options: ["", ...opts.map((o) => o.label)].join("\n"), ...extra }), map: Object.fromEntries(opts.map((o) => [o.value, o.label])) };
}
const text = (key, fieldtype, label, extra = {}) => ({ key, field: f(key, fieldtype, label, extra) });

/* fields as on the website (key = website field name) */
const anrede = () => choice("anrede", "Anrede", anredeOptions);
const vorname = (reqd = 0) => text("vorname", "Data", "Vorname", { reqd, in_list_view: 1 });
const nachname = () => text("nachname", "Data", "Nachname", { reqd: 1, in_list_view: 1 });
const email = (reqd = 1) => text("email", "Data", "E-Mail", { reqd, options: "Email", in_list_view: 1 });
const telefon = (reqd = 0) => text("telefon", "Data", "Telefon", { reqd, options: "Phone" });
const plz = (reqd = 0) => text("plz", "Data", "PLZ", { reqd, length: 5, in_standard_filter: 1 });
const ort = (label = "Ort") => text("ort", "Data", label);
const nachricht = () => text("nachricht", "Text", "Nachricht");
const step = (key, steps, extra = {}) => choice(key, steps[key].question, steps[key].options, { reqd: 1, ...extra });

/** Sections: [label, [fields…], {columns: index where the second column starts}] */
const FORMS = [
  {
    source: "kontakt",
    name: "Axtner Kontaktanfrage",
    label: "Kontaktanfragen",
    icon: "mail",
    prefix: "KON",
    pipeline: "kontakt",
    description: "Kontaktformular der Website (/kontakt, Klima-Planer).",
    sections: [
      ["Ihre Daten", [anrede(), vorname(1), nachname(), email(), telefon()], 3],
      ["Adresse", [text("strasse", "Data", "Straße"), text("hausnummer", "Data", "Hausnummer"), plz(), ort()], 2],
      ["Ihre Nachricht", [text("betreff", "Data", "Betreff", { in_list_view: 1 }), nachricht()]],
    ],
  },
  {
    source: "wartung",
    name: "Axtner Wartungsanfrage",
    label: "Wartung & Service",
    icon: "wrench",
    prefix: "WAR",
    pipeline: "wartung",
    description: "Formular „Wartung & Service“.",
    sections: [
      ["Ihre Daten", [anrede(), vorname(1), nachname(), email(), telefon()], 3],
      ["Adresse", [text("strasse", "Data", "Straße"), text("hausnummer", "Data", "Hausnummer"), plz(), ort()], 2],
      ["Ihr Anliegen", [text("betreff", "Data", "Betreff", { in_list_view: 1 }), nachricht()]],
    ],
  },
  {
    source: "samsung",
    name: "Axtner Samsung Anfrage",
    label: "Samsung-Klimaanlage",
    icon: "snowflake",
    prefix: "SAM",
    description: "Anfrage Samsung-Klimaanlage (/samsung-klimaanlage).",
    sections: [["Ihre Daten", [vorname(), nachname(), email(), telefon(), plz()], 2]],
  },
  {
    source: "heizung-assistent",
    name: "Axtner Heizungsanfrage",
    label: "Heizungsanfragen",
    icon: "flame",
    prefix: "HZG",
    description: "Heizungsanfrage-Assistent: drei Fragen, dann die Kontaktdaten.",
    sections: [
      ["Ihr Vorhaben", [step("eigentum", heizungSteps), step("gebaeudetyp", heizungSteps, { in_list_view: 1 }), step("zeitraum", heizungSteps)]],
      ["Kontaktdaten", [anrede(), vorname(1), nachname(), email(), telefon(1), text("strasse", "Data", "Straße"), plz(), text("stadt", "Data", "Stadt")], 5],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
  {
    source: "bad-assistent",
    name: "Axtner Bad Budget Anfrage",
    label: "Bad-Budgetkalkulator",
    icon: "bath",
    prefix: "BAD",
    description: "Bad-Budgetkalkulator: sechs Fragen, Kostenrahmen, dann die Kontaktdaten.",
    sections: [
      ["Ihr Bad", [step("eigentum", badSteps), step("vorhaben", badSteps), step("anzahl", badSteps), step("budget", badSteps, { in_list_view: 1 }), step("groesse", badSteps), step("zeitraum", badSteps)], 3],
      ["Geschätzter Kostenrahmen", [text("price_min", "Currency", "Von", { options: "EUR", read_only: 1 }), text("price_max", "Currency", "Bis", { options: "EUR", read_only: 1 })], 1],
      ["Kontaktdaten", [anrede(), vorname(1), nachname(), email(), telefon(1), text("strasse", "Data", "Straße"), plz(), text("stadt", "Data", "Stadt")], 5],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
  {
    source: "leistung",
    name: "Axtner Leistungsanfrage",
    label: "Anfragen von Leistungsseiten",
    icon: "message-square",
    prefix: "LST",
    description: "Anfrageformular auf den Leistungsseiten (#anfrage): die Kurzfragen der Seite und die Kontaktdaten.",
    sections: [
      ["Ihr Thema", [text("thema", "Data", "Thema", { reqd: 1, in_list_view: 1 }), text("antworten", "Table", "Ihre Angaben", { options: "Axtner Lead Answer" })]],
      ["Ihre Daten", [vorname(1), nachname(), email(), telefon(), plz(), ort(), choice("rueckmeldung", "Rückmeldung gewünscht", ["E-Mail", "Rückruf vormittags", "Rückruf nachmittags"].map((v) => ({ value: v, label: v })))], 4],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
  {
    source: "home",
    name: "Axtner Kurzanfrage",
    label: "Kurzanfragen (Startseite)",
    icon: "inbox",
    prefix: "KUR",
    description: "Kurzes Kontaktformular am Ende der Startseite.",
    sections: [
      ["Ihre Daten", [text("full_name", "Data", "Name", { reqd: 1, in_list_view: 1 }), text("kontakt", "Data", "E-Mail oder Telefon", { reqd: 1, in_list_view: 1 }), plz(1)], 2],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
  {
    source: "planner",
    name: "Axtner Planer Anfrage",
    label: "3D-Planer-Anfragen",
    icon: "cuboid",
    prefix: "PLN",
    description: "Kontaktschritt im 3D-Planer, verknüpft mit der gespeicherten Planung.",
    sections: [
      ["Ihre Planung", [text("room_plan", "Link", "Planung", { options: "Axtner Room Plan", in_list_view: 1 }), text("schaetzung", "Currency", "Geschätzter Preis", { options: "EUR", read_only: 1 }), text("zusammenfassung", "Text", "Zusammenfassung (Räume und Produkte)", { read_only: 1 })], 2],
      ["Ihre Daten", [text("full_name", "Data", "Name", { reqd: 1, in_list_view: 1 }), email(), telefon(), plz()], 2],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
  {
    source: "jobs",
    name: "Axtner Job Application",
    label: "Bewerbungen",
    icon: "briefcase",
    prefix: "BEW",
    pipeline: "bewerbung",
    description: "Bewerbungsformular auf den Stellenseiten.",
    sections: [
      [
        "Ihre Bewerbung",
        [
          text("job_opening", "Link", "Ausschreibung", { options: "Axtner Job Opening", in_list_view: 1 }),
          text("bewerbung_als", "Data", "Bewerbung als", { reqd: 1, in_list_view: 1 }),
          text("ausbildung_als", "Data", "Abgeschlossene Ausbildung als", { reqd: 1 }),
          choice("erfahrung", "Berufserfahrung", experienceOptions, { reqd: 1 }),
          choice("startdatum", "Möglicher Start", startOptions, { reqd: 1 }),
          text("lebenslauf", "Attach", "Lebenslauf / Unterlagen"),
        ],
        3,
      ],
      ["Ihre Daten", [vorname(), nachname(), email(), telefon(), plz()], 2],
      ["Ihre Nachricht", [nachricht()]],
    ],
  },
];

/**
 * Stages per kind of form. The last two are the outcomes (won, lost); everything before them is open.
 * Kontakt has no pipeline, only "Offen / Erledigt".
 */
export const PIPELINES = {
  vertrieb: { stages: ["Neu", "Kontaktiert", "Termin vereinbart", "Angebot erstellt", "Auftrag erhalten", "Verloren"], won: "Auftrag erhalten", lost: "Verloren" },
  wartung: { stages: ["Neu", "Kontaktiert", "Termin vereinbart", "Durchgeführt", "Abgeschlossen", "Abgesagt"], won: "Abgeschlossen", lost: "Abgesagt" },
  bewerbung: { stages: ["Neu", "Gesichtet", "Gespräch vereinbart", "Probearbeiten", "Zusage", "Absage"], won: "Zusage", lost: "Absage" },
  kontakt: { stages: ["Offen", "Erledigt"], won: "Erledigt", lost: null },
};
const pipelineOf = (form) => PIPELINES[form.pipeline ?? "vertrieb"];

function toDoctype(form) {
  const p = form.prefix.toLowerCase();
  const pipe = pipelineOf(form);
  const hasPlz = form.sections.some(([, fields]) => fields.some((x) => x.key === "plz"));
  const fields = [
    sec(`${p}_head`, "Bearbeitung"),
    f("status", "Select", "Status", { options: pipe.stages.join("\n"), default: pipe.stages[0], in_list_view: 1, in_standard_filter: 1 }),
    f("assigned_to_user", "Link", "Zuständig", { options: "User", in_standard_filter: 1 }),
    ...(form.pipeline === "kontakt"
      ? []
      : [
          f("next_contact_on", "Date", "Nächster Schritt am", { in_list_view: 1, description: "Wann melden wir uns wieder? Erscheint auf der Übersicht unter „Heute fällig“." }),
          f("next_step", "Data", "Nächster Schritt", { description: "z. B. Termin vor Ort bestätigen" }),
        ]),
    ...(form.pipeline ?? "vertrieb") === "vertrieb" ? [f("quote_amount", "Currency", "Angebotssumme", { options: "EUR", depends_on: "eval:['Angebot erstellt','Auftrag erhalten','Verloren'].includes(doc.status)" })] : [],
    ...(pipe.lost ? [f("lost_reason", "Small Text", "Grund", { depends_on: `eval:doc.status=='${pipe.lost}'`, mandatory_depends_on: `eval:doc.status=='${pipe.lost}'` })] : []),
    col(`${p}_head_col`),
    ...(hasPlz ? [f("outside_service_area", "Check", "Außerhalb des Einzugsgebiets", { read_only: 1, in_standard_filter: 1 })] : []),
    f("landing_page", "Data", "Gesendet von Seite", { read_only: 1 }),
    f("lead_title", "Data", "Titel", { read_only: 1, hidden: 1 }),
    f("first_response_on", "Datetime", "Erste Reaktion am", { read_only: 1, description: "Automatisch, wenn der Status zum ersten Mal weitergesetzt wird" }),
    f("closed_on", "Datetime", "Abgeschlossen am", { read_only: 1 }),
    sec(`${p}_notes`, "Notizen und Verlauf", { collapsible: 1 }),
    f("notizen", "Text Editor", "Interne Notizen"),
    f("status_log", "Table", "Statusverlauf", { options: "Axtner Lead Status Log", read_only: 1 }),
  ];
  form.sections.forEach(([label, list, split], i) => {
    fields.push(sec(`${p}_s${i + 1}`, label, { collapsible: 1 }));
    list.forEach((x, j) => {
      if (split !== undefined && j === split) fields.push(col(`${p}_s${i + 1}_col`));
      fields.push(x.field);
    });
  });
  fields.push(
    sec(`${p}_consent`, "Einwilligung", { collapsible: 1 }),
    f("datenschutz", "Check", "Datenschutzerklärung zugestimmt", { reqd: 1, read_only: 1 }),
    f("consent_timestamp", "Datetime", "Zeitpunkt der Zustimmung", { read_only: 1 }),
    col(`${p}_consent_col`),
    f("consent_text_version", "Data", "Version des Einwilligungstexts", { read_only: 1 }),
    f("consent_text", "Small Text", "Einwilligungstext", { read_only: 1, default: CONSENT_TEXT }),
    sec(`${p}_origin`, "Herkunft", { collapsible: 1 }),
    f("utm_source", "Data", "utm_source", { read_only: 1 }),
    f("utm_medium", "Data", "utm_medium", { read_only: 1 }),
    f("utm_campaign", "Data", "utm_campaign", { read_only: 1 }),
    col(`${p}_origin_col`),
    f("answers_json", "JSON", "Alle Angaben, wie gesendet", { read_only: 1 }),
  );
  return {
    name: form.name,
    module: "Axtner Leads",
    autoname: `${form.prefix}-.YYYY.-.#####`, // naming series: one counter per form (format:… would share one)
    title_field: "lead_title",
    sort_field: "creation",
    description: form.description,
    permissions: PERMS,
    track_changes: 1,
    base: "AxtnerLead",
    fields,
  };
}

export const formDoctypes = FORMS.map(toDoctype);
/** Readable name + icon per form DocType (Desk menu, overview page) */
export const formMeta = FORMS.map((form) => ({ doctype: form.name, label: form.label, icon: form.icon, source: form.source }));

/** Status history row (child table of every form DocType) */
export const statusLogTable = {
  name: "Axtner Lead Status Log",
  module: "Axtner Leads",
  fields: [
    f("status", "Data", "Status", { in_list_view: 1, read_only: 1 }),
    f("changed_on", "Datetime", "Am", { in_list_view: 1, read_only: 1 }),
    f("changed_by", "Link", "Von", { options: "User", in_list_view: 1, read_only: 1 }),
  ],
};

/** For the API: source → DocType, field per website key, answer value → label for Select fields. */
export const formsConfig = Object.fromEntries(
  FORMS.map((form) => [
    form.source,
    {
      doctype: form.name,
      label: form.label,
      icon: form.icon,
      pipeline: pipelineOf(form),
      fields: Object.fromEntries(form.sections.flatMap(([, list]) => list).filter((x) => x.field.fieldtype !== "Table" && !x.field.read_only).map((x) => [x.key === "full_name" ? "name" : x.key, { field: x.key, ...(x.map ? { labels: x.map } : {}) }])),
    },
  ]),
);
