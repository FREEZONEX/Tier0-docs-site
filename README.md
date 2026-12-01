# Tier0 Docs

Documentation site for [Tier0](https://tier0.app) — the agentic industrial platform — built with [Astro Starlight](https://starlight.astro.build).

Human-friendly and agent-readable: every build emits a single `/llms.txt` (full docs) via [starlight-llms-txt](https://github.com/delucis/starlight-llms-txt).

## Quick start

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/ — must pass before committing
npm run preview   # preview the production build
```

Requires Node 22.12+ and npm 9.6.5+. Production PDF downloads also require Playwright Chromium and the Node server described below.

## PDF manuals

The export dialog generates a PDF on demand for the selected language and edition. It supports English (`en`), Simplified Chinese (`zh-cn`), Japanese (`ja`), Spanish (`es`), and Korean (`ko`). Only chapters whose `editions` include the selected edition are printed. Tabs with `syncKey="edition"` print only the matching tab. Cloud and Enterprise include their respective OpenAPI v2 appendices; Edge has no OpenAPI appendix.

Build and serve the site with the Node server so `/api/manual.pdf` can run Playwright and return the PDF directly:

```bash
npm install
npx playwright install chromium
npm run build
npm run serve  # PORT=4321 by default
```

Deploy the Node server behind the docs domain, or route `/api/manual.pdf` to it if another server handles static files. The server renders one PDF at a time, uses a temporary file, and deletes it after delivery. Rebuild and redeploy after documentation changes; no batch PDF export is needed. The optional `npm run pdf` command remains available for offline batch exports and requires a browser runtime.

`npm run dev` exposes the same endpoint and renders the current development pages, so a local preview can download a PDF after edits without building first.

## Structure

```
src/content/docs/                  # pages — URL mirrors the file path
├── index.mdx                      # wireframe landing
├── get-started/
│   ├── installation.mdx           # CLI via Skill/GitHub + edition tabs
│   └── choosing-version.mdx       # edition board + hw requirements + matrix
├── using-tier0/
│   ├── uns-concepts.mdx           # Metric/State/Action, VQT, storage (skeleton)
│   ├── connect-data.md            # modeling + SourceFlow
│   ├── working-with-uns-data.mdx  # MQTT / API / CLI (skeleton)
│   ├── build-apps.mdx             # containers as apps + Event Flow (skeleton)
│   └── agents.mdx                 # Tier0 Skill (skeleton)
└── best-practice/
    ├── uns-modeling.mdx           # topic explosion, payloads (skeleton)
    └── protocol-connections.mdx   # OPC UA/Modbus flows + JSON refs (skeleton)

astro.config.mjs                   # sidebar, plugins (mermaid, llms.txt), site URL
src/styles/custom.css              # the entire theme, sectioned by comments
src/components/PageTitle.astro     # renders edition badges from frontmatter
src/content.config.ts              # frontmatter schema (editions field)
```

**Skeleton pages** carry a `:::caution[TODO — 写作线索]` block with writing directions — search the repo for `写作线索` to list everything awaiting content.

## Adding a page

1. Create `src/content/docs/<section>/<slug>.md` (use `.mdx` only if you need components):

   ```yaml
   ---
   title: My Page
   description: One sentence — this feeds search and llms.txt.
   editions: [cloud, enterprise]   # use [edge, cloud, enterprise] for shared pages
   ---
   ```

2. Add it to the `sidebar` in `astro.config.mjs`.
3. `npm run build` — a broken internal link or bad frontmatter fails the build.

## Conventions

The complete, binding conventions live in [AGENTS.md](AGENTS.md) (symlinked as `CLAUDE.md`, so AI coding tools load them automatically). Headlines:

- **Editions are frontmatter metadata** — one docs tree, never per-edition trees.
- **Diagrams are Mermaid only** — no ASCII art; brand-highlight nodes with `classDef t0accent`.
- **Typography = Stripe rules** — system fonts, mono for code only, zero letter-spacing.
- **Colors = neutral gray + Tier0 lime, no blue anywhere.**
- **Tier0** with a zero; **FREEZONEX** all caps; answer-first writing.

## Before going live (open TODOs)

| Item | Where |
|---|---|
| Keep the docs domain and `/docs` proxy mapping aligned | `SITE_URL` and `BASE_PATH` in `astro.config.mjs` |
| Re-verify prices against tier0.app/pricing | `architecture/choosing-version.mdx` |
| Add CI running `npm run build` on PRs | — |
