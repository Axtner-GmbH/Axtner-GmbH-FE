# Project rules (shared by Claude + Gemini)
- Project: new website + 3D bathroom/room planner for Axtner GmbH (Heizung & Bad, Bad Wörishofen, since 1975).
- Brief: `docs/Axtner-Website-Planner-Prompt.md` · Audit (source of truth for pages/URLs/forms): `docs/Axtner-GmbH-Website-Dokumentation.pdf` · Plan: `docs/PLAN.md`
- Stack: Next.js App Router, Tailwind, Frappe backend (current phase: frontend only, mock data in `src/content/`)
- All website text is German.
- Images live in `/public/images`, format `.webp`
- Brand style for images:
  - Mood: premium, architectural, warm, calm. Real, lived-in German homes, not showroom kitsch.
  - Colours: near-black `#070604`, red accent `#CB241E` (sparingly), white, warm neutrals (sand, greige, oak, stone).
  - Light: soft natural daylight or warm evening light (2700–3500 K), gentle shadows.
  - Look: photorealistic, editorial interior/architecture photography, shallow depth of field where it helps.
  - Never: text, logos, brand names or watermarks in the image; recognisable real people or celebrities; copies of real manufacturer products or of ELEMENTS / elements-show.de imagery.

## Roles
- Claude = lead: code, components, structure. Never generates images.
  When a component needs an image, add a request to `.ai/image-requests.md`
  and use the planned path in `next/image` right away.
- Gemini = images: process open requests in `.ai/image-requests.md`,
  save to the given path as `.webp` in the given ratio and minimum width, then mark the request `[x]`.
  Do not change code files.

## Image request format (in `.ai/image-requests.md`)
```
- [ ] *<id>* → /public/images/<file>.webp
  - Ratio: <w:h> · Min width: <px> · Used in: <file> <Component />
  - Alt (German): <alt text used in code>
  - Prompt: <description, following the brand style above>
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
