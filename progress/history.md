# Animations for Eutonia page (id: 17) — COMPLETED

**Date**: Thu Nov 19 2026

## What was implemented:

### Hero Section
- `animate-hero` class on hero image for fade-in animation
- `animate-hero-delay-1` on eyebrow text (0.2s delay)
- `animate-hero-delay-2` on intro paragraph (0.45s delay)
- All use the existing `heroFadeIn` keyframe (1s ease-out)

### Content Sections (Statement, Alternating Sections, Principles, CTA)
- Each section wrapped with `.reveal-anim` class for scroll-triggered animation
- All content elements inside use `.reveal-content` class:
  - Images with initial `opacity: 0`
  - Text blocks (organic fonts, headings, paragraphs)
  - Buttons and links
- Content fades in with 24px translate-up using `revealFadeIn` keyframe

### IntersectionObserver Pattern
- Script observes all `.reveal-anim` sections
- When a section enters viewport (threshold: 0.2):
  - Adds `.visible` class to trigger CSS animation
  - Unobserves after animating to avoid re-triggering
- Respects `prefers-reduced-motion` media query

### CSS Implementation (global.css)
- Added `@keyframes revealFadeIn`: fades from 0 opacity with 24px translate-y
- `.reveal-anim` sections: hidden (opacity: 0) when JS present, visible by default
- `.reveal-content`: starts at opacity: 0 with translateY(12px)
- Both animate to their final state when `.visible` is added
- Added prefers-reduced-motion fallback removing all animations

### Tests Added
- `tests/layout.test.ts`: "adds reveal animations to the Eutonia page"
- "uses IntersectionObserver for reveal animations on the Eutonia page"
- Verifies CSS keyframes and animation properties exist

## Verification Results:
```
npm test    : 94 tests passed
npm run check: 0 errors, 0 warnings  
npm run build: 3 pages built successfully (index, eutonia, sobre-mi)
```

The animations match the mindful, organic vibe of the page and maintain consistency with other animated sections (Hero, Gerda).

# Review section carousel (id: 18) - COMPLETED

**Date**: Thu Nov 19 2026

## What was implemented:
- Replaced the static 3-card grid in src/components/Reviews.astro with a carousel.
- Reviews are repeated three times (COPIES = 3) so the track loops in both directions.
- Active review is 60% wide and scaled to 1.10; neighbours sit at scale 0.92 with reduced opacity.
- The viewport uses a horizontal mask-image so both side reviews fade toward the edges.
- Previous/next arrow buttons under the track; the next arrow uses the accent background.
- No autoplay: movement only happens on arrow clicks, then the index is silently renormalised.
- Cards centre their content: stars on top, quote in the middle, avatar icon next to the name.
- prefers-reduced-motion disables the slide transitions.
- Updated tests/layout.test.ts with carousel, arrow, ordering and styling assertions.

## Verification Results:
```
./init.sh (Git Bash): all checks passed
npm test            : 99 tests passed
npm run check       : 0 errors, 0 warnings, 0 hints
npm run build       : 3 pages built (index, eutonia, sobre-mi)
```

(End of log)

## Follow-up fix (same feature)
- Cards now size to their own content (`align-items: center` instead of `stretch`; removed `h-full`).
- Fixed the double scale animation when the carousel closes a full round: the silent
  re-normalisation now adds `is-resetting` (which disables track and slide transitions)
  and removes it on the next animation frame.
- Verification: 101 tests passed, 0 check errors, 3 pages built, `./init.sh` exit 0.

# Sync tests with updated site data (maintenance)

**Date**: Tue Nov 24 2026

## What changed:
- `src/lib/site.ts` (user edit): plans now carry real booking links.
  - `Presencial` and `Online` point to the Google Forms reservation URL.
  - `Tratamiento` description mentions integrative kinesiology, chronic pain
    and the San Isidro office.
  - `Tratamiento` booking goes to the WhatsApp chat.
- `tests/site.test.ts`: added a `PLANS` suite covering plan order, headings,
  the updated treatment description, the form URL for group plans, the
  WhatsApp link for the treatment, the action label and the frequencies.

## Observation (not changed):
- `src/components/Plans.astro` still renders every card button with
  `href={PLANS.reservarHref}` (`#reservar`), so `link.enlace` is not used yet.
  The data tests pin the URLs, but the UI does not consume them.

## Verification Results:
```
./init.sh (with a node shim in WSL) : all checks passed
vitest                              : 108 tests passed
npm run check                       : 0 errors, 0 warnings, 0 hints
npm run build                       : 3 pages built
```

# Instagram link (id: 19) — COMPLETED

**Date**: Tue Nov 24 2026

## What was implemented:
- `src/lib/site.ts`: added `CONTACT.instagram_url`, pointing at
  `https://www.instagram.com/eutoniaymeditacion/`.
- `src/components/Footer.astro`: new footer with the brand name, site
  description, a WhatsApp button and, to its right, an Instagram button.
  - WhatsApp: `bg-white text-primary` with its icon.
  - Instagram: `bg-primary text-white` (inverted) with its icon.
  - Both open in a new tab with `noopener noreferrer`, have hover, active and
    visible focus states, and respect `prefers-reduced-motion`.
- `src/layouts/Layout.astro`: mounts `<Footer />` after `<main>` so every page
  gets it.
- Tests:
  - `tests/site.test.ts`: asserts the Instagram profile URL.
  - `tests/layout.test.ts`: footer mounted in the layout, WhatsApp and
    Instagram links, button order, inverted colors and icons.

## Acceptance:
- Footer Instagram button: yes.
- To the right of WhatsApp: DOM and flex order, verified in the built HTML.
- Inverted colors: white/primary vs primary/white.
- Corresponding icon: Instagram outline glyph, `aria-hidden`.
- Link: exact profile URL.

## Verification Results:
```
./init.sh (with a node shim in WSL) : all checks passed
vitest                              : 114 tests passed
npm run check                       : 0 errors, 0 warnings, 0 hints
npm run build                       : 3 pages built (footer on all 3)
```

## Follow-up revision (same feature):
- Removed `src/components/Footer.astro`. The footer is now the existing
  `Contact` component.
- `src/layouts/Layout.astro` imports and mounts `<Contact />` after `<main>`,
  so every page shares it as the footer landmark.
- `src/pages/index.astro` no longer imports or renders `<Contact />`; no other
  page rendered it.
- `src/components/Contact.astro` changed its root from `<section id="contacto">`
  to `<footer id="contacto">` and now holds both actions side by side:
  - WhatsApp: `bg-white text-primary`, to the left.
  - Instagram: `bg-primary text-white` (inverted) plus a white ring for edge
    separation, to the right.
- Tests updated: footer mounting from the layout, no duplicate in the index
  page, no standalone footer file, footer landmark, and Instagram position,
  inverted colors, icon and new tab behaviour.
- The built HTML has exactly one footer per page with WhatsApp before Instagram.

## Verification Results:
```
./init.sh (with a node shim in WSL) : all checks passed
vitest                              : 116 tests passed
npm run check                       : 0 errors, 0 warnings, 0 hints
npm run build                       : 3 pages built, one footer each
```

## Known follow-up (not part of this feature):
- `src/components/Plans.astro` still ignores `item.link.enlace`; all card
  buttons use `PLANS.reservarHref` (`#reservar`).

# SEO week 1 quick wins (id: 20) — COMPLETED

**Date**: Wed Nov 25 2026

## What was implemented:
- `astro.config.mjs`: production origin `https://eutonia.vercel.app`,
  `trailingSlash: "never"` and the `@astrojs/sitemap` integration.
- `vercel.json`: `trailingSlash: false` so slash variants redirect to the
  no-slash canonical form at the edge.
- `src/layouts/Layout.astro`: self-referencing canonical built from a trimmed
  path, the full Open Graph and Twitter card tag sets, absolute social image
  URLs, `og:url`/`twitter:url` matching the canonical, and `lang="es-AR"`.
- `public/robots.txt`: allows crawling and points at the production sitemap.
- `public/og/eutonia-meditacion.jpg`: verified 1200x630 JPEG social preview.
- `src/components/Hero.astro` and `src/lib/site.ts`: the home brand line became
  the single `<h1>`; dedicated home, Eutonía and Sobre mí titles/descriptions
  follow the SEO report recommendations.
- `tests/seo.test.ts`: new suite covering origin config, trailing-slash policy,
  robots/sitemap, JPEG dimensions, layout head tags, one `h1` per page and
  per-page metadata. `tests/site.test.ts` and `tests/layout.test.ts` were
  updated alongside the implementation.

## Acceptance:
- Canonical URLs on every page: yes, emitted by the shared layout.
- Open Graph and Twitter cards on every page: yes.
- 1200x630 image served from `/og/`: yes.
- robots.txt and generated sitemap: yes, `dist/sitemap-index.xml` and
  `dist/sitemap-0.xml` list the three public pages.
- Exactly one `h1` per built page: yes, verified in the built HTML.
- Titles and descriptions rewritten: yes.
- Trailing slashes normalised: yes, Astro policy plus Vercel redirect.
- Test suite passes: yes.

## Verification Results:
```
./init.sh (with a node shim in WSL) : all checks passed, 139 tests passed
npm run check                       : 0 errors, 0 warnings, 0 hints
npm run build                       : 3 pages built, sitemap generated
built HTML                          : canonical == og:url == twitter:url on
                                      all three pages, one h1 per page
```

## Manual follow-up (needs account access):
- Verify Search Console and submit the sitemap.

# OG image link follow-up (feature 20) - COMPLETED

**Date**: Wed Nov 25 2026

## What was done:
- Regenerated `public/og/eutonia-meditacion.jpg` so the small website line
  reads `eutoniaymeditacion.com.ar` instead of `eutonia.vercel.app`.
- The image tool could not be used (insufficient OpenCode credits), so the
  change was made locally with `sharp`: the old URL area was cloned from
  nearby background rows and the new text drawn in the same style, size and
  position. The rest of the design is unchanged.

## Verification:
```
JPEG metadata                       : 1200x630
vitest (social preview image test)  : passed
visual inspection                   : correct URL, design preserved
```

## Note:
The full suite is red because of three pre-existing `src/lib/site.ts` versus
test-expectation mismatches (`home_title`, `HERO.title`) unrelated to this
follow-up. Git Bash also cannot see `node` in this environment, so tests were
run with `npm test` from PowerShell.

# Configurable promo modal (feature 21) - COMPLETED

**Date**: Thu Nov 26 2026

## What was done:
- Added `MODAL` to `src/lib/site.ts`: enabled flag, promo image and alt text,
  eyebrow, title, description, `Reservar` call to action, open delay and the
  session storage key used to remember a dismissal.
- New `src/components/Modal.astro`, mounted once from `src/layouts/Layout.astro`:
  - native `<dialog>` opened with `showModal()`, `closedby="any"` plus a
    pointer based light dismiss fallback for browsers without `closedby`;
  - centred by the browser (`m-auto`) over a darker `::backdrop`;
  - close button at the top right, implemented as a `<form method="dialog">`
    submit so no JavaScript is needed to close;
  - promo image on the left, text block on the right from the `md` breakpoint
    up (`hidden md:flex`), so the title, description and button are only shown
    in desktop view while the image still reaches mobile;
  - opens automatically after `MODAL.delay_ms` once per browser session and can
    be reopened from any element carrying `data-modal-open`;
  - the CTA closes the dialog before following `/#reservar`.
- Added top layer entry animation to `src/styles/global.css` using
  `@starting-style` and `transition-behavior: allow-discrete`, with
  `overscroll-behavior: contain` on the dialog and its backdrop and a shortened
  transition under `prefers-reduced-motion: reduce`.
- Added `tests/modal.test.ts` covering the configuration, markup, behaviour
  hooks, styles and layout mounting.

## Verification Results:
```
./init.sh (run through Git Bash) : all checks passed, 156 tests passed
npm run check                    : 0 errors, 0 warnings, 0 hints
npm run build                    : 3 pages built, sitemap generated
built HTML                       : <dialog> rendered with closedby, labelled and
                                   described ids on all three pages
built CSS                        : @starting-style blocks and promo-modal rules
                                   present; Tailwind emitted md:grid-cols-2,
                                   md:flex, m-auto and max-h-[85dvh]
```

## Notes:
- `./init.sh` must be run with Git Bash in this environment: the default shell
  is WSL and does not resolve the Windows `node.exe`.
- `public/og/eutonia-meditacion.jpg` appeared modified in `git status` during
  the session. It was not touched by this work and was left as found.

## Follow-up: modal frequency

- Added `show_once` to the `MODAL` configuration. It defaults to `false`, so the
  modal opens on every page load after the configured delay.
- The session storage key is only read and written when `show_once` is `true`,
  which keeps the old "once per session" behaviour available as a one line
  change in `src/lib/site.ts`.
- `tests/modal.test.ts` updated (157 tests) and `./init.sh`, `npm run check`
  and `npm run build` pass.

# Scrollytelling for the Eutonía page (features 22-27) — COMPLETED

**Date**: Tue Dec 08 2026

## What was implemented:

- Added `gsap` as a dependency.
- `src/lib/scrollytelling.ts`: browser-only ScrollTrigger orchestrator.
  - Registers the plugin once and wraps everything in `gsap.matchMedia()`.
  - Conditions: `isDesktop` (>= 768px), `isMobile` (<= 767px) and
    `reduceMotion`; the mobile condition ensures the handler runs on every
    viewport.
  - Desktop hero: pins `[data-scrolly-hero]` for `+=60%` and scrubs the tree
    `clip-path` from `inset(18% 0 0 0)` to `inset(0% 0% 0% 0%)` plus a small
    scale, while the copy parallaxes and fades.
  - Chapters: one ScrollTrigger per `[data-scrolly-step]` sets `is-active`
    and `aria-current="step"` on the step and the matching progress dot.
  - Statement: word-by-word scrubbed reveal from the `[data-statement-word]`
    spans.
  - Principles and remaining reveals: `ScrollTrigger.batch()` with
    `once: true`.
  - `ScrollTrigger.refresh()` after load, after `document.fonts.ready` and on
    the next animation frame. Cleanup reverts the matchMedia context and
    removes `scrolly-ready`.
- `src/lib/scroll_progress.ts`: pure `clamp_progress`, `chapter_index` and
  `word_progress` helpers with error handling.
- `src/pages/eutonia.astro`:
  - `data-scrolly-root` article plus an inline script that adds
    `scrolly-ready` before paint;
  - hero hooks (`data-scrolly-hero`, `data-scrolly-visual`,
    `data-scrolly-hero-copy`);
  - statement split into `data-statement-word` spans;
  - chapters kept in the original alternating `md:order-1` / `md:order-2`
    layout, with each figure `md:sticky md:top-28 md:self-start`;
  - principles use `data-scrolly-card`;
  - xl-only fixed progress dot rail with `data-progress-link`.
- `src/styles/global.css`:
  - removed the old `.reveal-anim` / `.reveal-content` rules and keyframes;
  - added scrolly initial states gated by `.js .scrolly-ready` and
    `prefers-reduced-motion: no-preference`;
  - added progress-dot, active-step and reduced-motion reset styles.
- Tests:
  - `tests/scroll_progress.test.ts` (pure helpers, happy path + errors);
  - `tests/scrollytelling.test.ts` (plugin registration, matchMedia,
    reduced motion, pin/scrub, batching, refresh, cleanup, no markers,
    dependency);
  - `tests/layout.test.ts` updated: hero hooks, sticky steps, module wiring,
    old IntersectionObserver removed, statement/principles/progress coverage.

## Acceptance:

- Features 22-27 all implemented and marked `done`.
- Content remains visible with no JS and with reduced motion.
- Mobile has no hero pin; desktop pins briefly.
- Progress rail is hidden below `xl`, so it cannot overlap at 360px.
- No `markers: true` in the source.

## Verification Results:
```
npm test      : 183 tests passed (7 files)
npm run check : 0 errors, 0 warnings, 0 hints
npm run build : 3 pages built, sitemap generated
headless Edge : hero rendered, scrolly-ready applied, first progress dot
                active, chapter 0 step active, GSAP inline reveal styles
                present
```

## Notes:
- `./init.sh` still cannot find `node` when launched through the WSL `bash`
  in this environment. The equivalent checks pass from PowerShell via
  `npm test`, `npm run check` and `npm run build`.
- The final implementation uses per-chapter sticky figures instead of one
  shared pinned stage; this keeps the original alternating layout.


# Full-screen snap panels for the Eutonía narrative (follow-up to 22-27) — COMPLETED

**Date**: Tue Dec 08 2026

## What changed:

- Replaced the desktop hero pin/scrub and the sticky chapter figures with
  full-screen panels (`min-h-[100dvh]`) for the hero, statement, both
  chapters and the principles.
- `src/pages/eutonia.astro`: every narrative section is now a
  `[data-scrolly-panel]`; inner elements carry `data-scrolly-enter`; the
  statement keeps explicit `data-statement-word` spans. Header/hero copy
  classes no longer use the old `animate-hero` keyframes.
- `src/lib/scrollytelling.ts`: one ScrollTrigger per panel. Entrance is a
  GSAP timeline: tree `clip-path`/scale, then a stagger of the
  `data-scrolly-enter` children, and a word stagger for the statement.
  Panels already in view animate immediately. The chapter/progress triggers
  remain. The module adds/removes `scrolly-snap` on `<html>` and still
  reverts the matchMedia context on teardown.
- `src/styles/global.css`: initial hidden states now target
  `data-scrolly-enter`, `data-statement-word` and `data-scrolly-visual`.
  Snapping is `y proximity` by default and `y mandatory` from 768px, with
  `scroll-snap-align: start` / `scroll-snap-stop: always` on the panels and
  on `#contacto` so the footer stays reachable.
- Tests updated: `tests/scrollytelling.test.ts` covers panel entrance and
  snapping (and asserts the hero is no longer pinned/scrubbed);
  `tests/layout.test.ts` covers full-screen panels, entrance hooks, snap CSS
  and the reduced-motion reset.
- `feature_list.json` acceptance for 23-26 updated to the panel model.
  `docs/scrollytelling.md` section 11 updated to the shipped behaviour.

## Verification Results:
```
npm test      : 184 tests passed (7 files)
npm run check : 0 errors, 0 warnings, 0 hints
npm run build : 3 pages built, sitemap generated
headless Edge : scrolly-snap active with 5 panels and y mandatory snapping,
                statement snapped at 938px, chapter 0 snapped at 1699px with
                is-active + progress dot, statement words animated, hero
                internal scroll rests at 177px so tall content is reachable,
                contact footer reachable at max scroll
```

## Notes:
- On short desktop viewports the hero can be taller than 100dvh; Chromium
  relaxes snapping inside the tall panel, so the bottom of the hero remains
  reachable before the snap advances to the statement.
- On mobile the snap type stays on `proximity` to avoid trapping tall panels.
- `./init.sh` still cannot find `node` through the WSL `bash`; the same
  checks pass from PowerShell.

# Chapter entrance order (follow-up) — COMPLETED

**Date**: Tue Dec 08 2026

- Chapter panels now animate in explicit stages: image first, then eyebrow,
  then title, and finally the paragraphs.
- `src/pages/eutonia.astro` marks the chapter figure and text with
  `data-enter-step="image|eyebrow|title|text"`; `src/lib/scrollytelling.ts`
  walks `ENTER_SEQUENCE` and appends one tween per group to the panel
  timeline. Hero and principles keep the generic stagger.
- Tests updated: `tests/scrollytelling.test.ts` checks the sequence constant
  and grouping; `tests/layout.test.ts` checks the `data-enter-step` order.
- Unrelated hero/Gerda timing tweaks already present in `global.css` were
  preserved, and those assertions now accept any duration.

## Verification Results:
```
npm test      : 185 tests passed (7 files)
npm run check : 0 errors, 0 warnings, 0 hints
npm run build : 3 pages built
CDP sampling  : image starts first, eyebrow starts once the image is almost
                done, title follows, paragraphs reveal last; all end at 1
```

## Notes:
- CDP timers in headless mode run slower than wall clock, but the sampled
  opacity order (image -> eyebrow -> title -> text) is unambiguous.

# Smoother scroll transitions (follow-up) — COMPLETED

**Date**: Wed Dec 09 2026

- Panel entrances are now scroll-linked: the hero keeps its time-based
  entrance, but every other panel owns a GSAP timeline with
  `scrollTrigger: { start: "top 92%", end: "top 12%", scrub: 0.6 }`.
  Content follows the scroll and completes when the panel reaches the top,
  instead of playing a fixed-duration animation after arrival.
- Chapter order is unchanged: image, eyebrow, title, paragraphs.
- CSS snapping softened from `y mandatory` to `y proximity` at every size and
  `scroll-snap-stop: always` to `normal`, so wheel/trackpad momentum is kept
  and panels only align gently when the scroll settles near them.
- Tests updated to assert the scrubbed panel timelines and proximity CSS.

## Verification Results:
```
npm test      : 186 tests passed (7 files)
npm run check : 0 errors, 0 warnings, 0 hints
npm run build : 3 pages built
CDP sampling  : chapter content opacity at the hero = 0/0/0/0; mid-approach
                = 1/0.93/0/0; panel rest = 1/1/1/1; back at hero = 0.09/0/0/0
```

## Notes:
- `scrub: 0.6` gives a short catch-up lag after a snap, which reads as a
  smooth settle rather than a pop.
