@AGENTS.md

# Project brief
The full project brief is in @docs/Axtner-Website-Planner-Prompt.md.
The source of truth for pages, URLs, forms, wizards and SEO findings is `docs/Axtner-GmbH-Website-Dokumentation.pdf` (read it with the Read tool, in page ranges).

## Scope override (from the user)
- Build the **frontend only** for now: Next.js + Tailwind and the frontend libraries named in the brief.
- No Frappe backend yet. All data goes through a typed data layer (`src/lib/data/`) backed by local mock/seed data, shaped like the planned Frappe API so it can be swapped later.
- Installed Next.js is 16.x, not 15 as the brief says: follow the docs in `node_modules/next/dist/docs/`.
- Keep `docs/` out of `public/`: everything in `public/` is publicly downloadable.
