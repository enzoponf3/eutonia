# Eutonía y meditación

Website for **Eutonía y meditación**, a eutony and meditation practice in
Buenos Aires. The site introduces the discipline, presents the facilitator and
the available plans, and turns curiosity into bookings.

Live site: [eutoniaymeditacion.com.ar](https://eutoniaymeditacion.com.ar)

## What's inside

- **Three pages**: home (`/`), the discipline (`/eutonia`) and the facilitator
  (`/sobre-mi`).
- **Conversion-first home**: hero, practice explanation, Gerda Alexander quote,
  plans, testimonials carousel, location map and contact.
- **Reservar everywhere**: a floating primary action that links to the plans
  section, with WhatsApp and Instagram as secondary contact channels.
- **Scroll narrative**: the Eutonía page uses GSAP ScrollTrigger with
  progressive enhancement, proximity snapping and a chapter progress rail.
- **SEO ready**: canonical URLs, Open Graph/Twitter cards, generated sitemap,
  `robots.txt` and one `h1` per page.

## Stack

| Layer      | Tool                                                        |
| ---------- | ----------------------------------------------------------- |
| Framework  | [Astro](https://astro.build)                                |
| Styling    | [Tailwind CSS](https://tailwindcss.com) v4 via the Vite plugin |
| Animation  | [GSAP](https://gsap.com) + ScrollTrigger                    |
| Testing    | [Vitest](https://vitest.dev)                                |
| Deployment | [Vercel](https://vercel.com)                                |

Requires **Node.js 22+** and npm.

## Getting started

```bash
# Clone
git clone git@github.com:enzoponf3/eutonia.git
cd eutonia

# Install dependencies
npm install

# Start the dev server at http://localhost:4321
npm run dev
```

### Scripts

| Command                 | Description                              |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | Start the Astro dev server               |
| `npm run build`         | Build the production site to `dist/`     |
| `npm run preview`       | Preview the production build locally     |
| `npm run check`         | Run Astro's TypeScript/content checks    |
| `npm test`              | Run the full Vitest suite once           |
| `npm run test:watch`    | Run Vitest in watch mode                 |
| `npm run test:coverage` | Run tests with V8 coverage               |

### Quality gate

`./init.sh` is the environment gate. It checks the toolchain and required
files, installs dependencies when missing and runs the whole test suite. A
green run (exit code `0`) is required before closing any task.

```bash
./init.sh
```

## Project structure

```text
src/
  components/       Page sections (Header, Hero, Plans, Reviews, Contact…)
  layouts/          Layout.astro: head metadata, header, footer, fixed CTA
  lib/              Content and behavior
    site.ts         Single source of truth for all site copy and links
    theme.ts        Palette and font tokens
    scrollytelling.ts  GSAP scroll orchestration for /eutonia
    scroll_progress.ts Pure helpers for chapter/progress math
  pages/            index.astro, eutonia.astro, sobre-mi.astro
  styles/           global.css (Tailwind entry and theme)
public/             Photos, illustrations, fonts, social preview, robots.txt
tests/              Vitest suites
docs/               Architecture, conventions, verification and plans
progress/           Session notes (current.md) and history.md
feature_list.json   Task backlog with status per feature
```

## Editing content

Almost all copy, links, phone numbers, plans and reviews live in
[`src/lib/site.ts`](src/lib/site.ts). Update it there instead of editing the
components, which only render that data.

Colors and fonts are defined in [`src/lib/theme.ts`](src/lib/theme.ts) and wired
into Tailwind through `src/styles/global.css`. The primary color is `#5c5f3f`,
with `#3f5c5f` and `#5f3f5c` as secondary and accent.

## Development workflow

This repository is built to be worked on by humans and AI agents together:

1. Read [`AGENTS.md`](AGENTS.md) — the entry point and repository map.
2. Read `progress/current.md` for the last session state.
3. Pick **one** `pending` task from [`feature_list.json`](feature_list.json)
   and set it to `in_progress`.
4. Implement it, add or update tests, and verify with `./init.sh`.
5. Mark it `done`, move the session summary to `progress/history.md` and leave
   `progress/current.md` clean.

Design and quality references:

- [`docs/architecture.md`](docs/architecture.md) — quality standard
- [`docs/conventions.md`](docs/conventions.md) — style and naming
- [`docs/verification.md`](docs/verification.md) — how work is proven
- [`docs/seo-report.md`](docs/seo-report.md) — SEO plan and quick wins
- [`docs/scrollytelling.md`](docs/scrollytelling.md) — scroll narrative plan

## Deployment

The site is deployed on Vercel from the `main` branch. `trailingSlash` is
disabled both in `astro.config.mjs` and `vercel.json`, so every page has a single
canonical URL without a trailing slash.

To build and preview locally before shipping:

```bash
npm run build
npm run preview
```

## Credits

Initial structure and files inspired by a repository shared by the YouTuber
BettaTech. The practice content belongs to Lic. Andrea Bello.
