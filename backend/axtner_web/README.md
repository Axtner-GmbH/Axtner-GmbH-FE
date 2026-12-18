# axtner_web

Frappe-v16-App für die Website von Axtner GmbH: alle Inhalte (Leistungsseiten, Ratgeber, News, Jobs, Förderprogramme, Fakten),
alle Formulare (Anfragen, Bewerbungen) und die Daten des 3D-Planers (Produkte, Materialien, Stilpakete, Vorlagen, Planungen).

- Module: Axtner Content, Axtner Leads, Axtner Planner
- Inhalte importieren: `bench --site <site> execute axtner_web.setup.import_content.run` (mit `--kwargs "{'force': True}"` überschreiben)
- API für Next.js: `/api/method/axtner_web.api.<methode>` (z. B. `get_page?slug=…`, `submit_lead`)
- DocTypes werden aus `backend/tools/doctypes.mjs` erzeugt (`node backend/tools/build-doctypes.mjs`), Inhalte mit `npx tsx scripts/export-frappe-seed.ts`.
