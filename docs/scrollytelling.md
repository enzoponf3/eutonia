# Scrollytelling plan for the Eutonía route

> Analysis and implementation plan for turning `src/pages/eutonia.astro` into a
> scroll-driven narrative with GSAP + ScrollTrigger.
>
> Related features: `feature_list.json` ids **22–27**.

## 1. What the route does today

`src/pages/eutonia.astro` is a single data-driven `<article>`:

| Block | Lines | Current behavior |
|---|---|---|
| Hero | 8–33 | `full-tree.svg` image + eyebrow + `<h1>` + intro. CSS load animations (`animate-hero`, `-delay-1/2`). |
| Statement | 35–41 | Large organic line, revealed on scroll. |
| Chapters | 43–116 | `EUTONIA.sections.map` → 2 alternating image/text sections (`El nombre`, `El origen`), revealed on scroll. |
| Principles | 118–153 | 3 cards, revealed on scroll. |
| Script | 156–192 | `IntersectionObserver` at `threshold: 0.2`, adds `.visible`, unobserves, with a `prefers-reduced-motion` fallback. |

The content model lives in `src/lib/site.ts` (`EUTONIA.sections`,
`EUTONIA.principles`), so the page order is data-driven.

## 2. Observations and constraints

- **No GSAP installed.** Animations are one-shot CSS reveals, not scroll-linked.
  There is no pin, scrub, parallax, progress or chapter state.
- **The tests lock the current implementation.** `tests/layout.test.ts`
  (lines 512–519) asserts `new IntersectionObserver`, `{ threshold: 0.2 }` and
  the reduced-motion check inside `eutonia.astro`. A GSAP refactor must update
  those assertions, not only add new ones.
- **The tree is an `<img>` pointing at a 42 KB fill-path SVG.** DrawSVG only
  animates inline stroke paths, so a branch-by-branch draw is not possible
  without inlining or converting the SVG. The practical approach is to animate
  the **wrapper** with `clip-path` / `scale` / parallax.
- **Webfonts affect layout.** `Cormorant Garamond` and `Caveat` change text
  height, so `ScrollTrigger.refresh()` must run after `document.fonts.ready`.
- **Pinning interacts with the fixed header and `FixedReserve`.** Pins must
  account for the header offset and should keep `pinSpacing: true`.
- **Mobile is a priority.** Pinning and scrub are desktop-only; mobile keeps a
  light reveal and linear stacked content.

## 3. Recommended pattern

A **sticky stage + scrolling chapters** narrative, not horizontal scroll:

1. Desktop pins one visual column (tree + decorative rings) while chapter text
   scrolls beside it.
2. A scrubbed timeline moves the visual: tree reveal via `clipPath`/`scale`,
   decorative rings parallax.
3. Each `EUTONIA.sections` item becomes a `[data-scrolly-step]`; its active
   state is driven by ScrollTrigger.
4. The hero gets its own short pinned opening where the tree grows from the
   bottom.
5. The principles close the page with a batched/staggered reveal.
6. A subtle progress rail is optional.

This keeps the existing structure: content stays in `src/lib/site.ts`, the page
keeps the same section order, and Tailwind classes remain.

## 4. Files to add or change

```
src/lib/scrollytelling.ts     → browser-only GSAP orchestrator
src/lib/scroll_progress.ts    → pure, node-testable helpers (chapter math)
src/pages/eutonia.astro       → data-scrolly-* hooks + <script> import
src/styles/global.css         → sticky stage + reduced-motion / no-JS fallbacks
tests/scrollytelling.test.ts  → source-level GSAP assertions
tests/scroll_progress.test.ts → unit tests for pure helpers
tests/layout.test.ts          → update the old IntersectionObserver assertions
package.json                  → add gsap
```

## 5. Orchestrator shape

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function init_scrollytelling(root: HTMLElement = document.body) {
  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: "(min-width: 768px)",
      reduceMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      if (reduceMotion) return; // content stays in its final state

      if (isDesktop) {
        // pin the stage, scrub the tree reveal + chapter progress
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.querySelector("[data-scrolly-story]"),
            start: "top top",
            end: "+=250%",
            pin: "[data-scrolly-stage]",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to("[data-tree]", { clipPath: "inset(0% 0% 0% 0%)", ease: "none" })
          .to("[data-scrolly-ring]", { y: -80, rotation: 20, ease: "none" }, 0);
      }

      ScrollTrigger.batch("[data-scrolly-reveal]", {
        start: "top 80%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.12 }),
      });
    },
    root,
  );

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  document.fonts?.ready.then(refresh);

  return () => mm.revert();
}
```

## 6. GSAP rules to follow

- Register `ScrollTrigger` once.
- Create all animation inside `gsap.matchMedia()` so cleanup is automatic
  (`mm.revert()`), and never nest `gsap.context()` inside it.
- Do not animate the pinned element; animate its children.
- Never use `scrub` and `toggleActions` on the same trigger.
- No `markers: true` in the source.
- Use `ease: "none"` if a horizontal `containerAnimation` is ever added.
- Call `ScrollTrigger.refresh()` after fonts/images load; create triggers
  top-to-bottom or set `refreshPriority`.
- Keep `prefers-reduced-motion` and no-JS states fully visible.

## 7. Progressive enhancement

- Content is rendered server-side and visible by default.
- Hidden initial states go behind `.js` **and**
  `@media (prefers-reduced-motion: no-preference)`.
- GSAP only enhances; if the script fails, the page remains readable.

## 8. Feature breakdown

| Id | Name | Purpose |
|---|---|---|
| 22 | `scrollytelling-foundation` | Install GSAP, add the reusable orchestrator and pure helpers, wire tests. |
| 23 | `scrolly-hero` | Pinned/scrubbed tree opening + parallax copy. |
| 24 | `scrolly-chapters` | Sticky visual + scroll-activated chapter steps; retire the old IntersectionObserver. |
| 25 | `scrolly-statement-principles` | Statement reveal and batched principle-card entrance. |
| 26 | `scrolly-hardening` | Reduced motion, no-JS, mobile, refresh and CLS pass. |
| 27 | `scrolly-progress` | Optional chapter progress rail. |

Full acceptance criteria live in `feature_list.json`.

## 9. Suggested implementation order

1. **22 — foundation first.** Nothing visual ships until the module, cleanup and
   tests are solid.
2. **23 — hero.** Smallest, most visible scrollytelling win; validates the
   pin/scrub pipeline.
3. **24 — chapters.** The core of the narrative; retires the old reveal logic.
4. **25 — statement/principles.** Closes the story; reuses the same primitives.
5. **26 — hardening.** Final pass on mobile, reduced motion, refresh and CLS.
6. **27 — progress (optional).** Only if the narrative still feels disorienting
   after 24–25.

## 10. Risks to flag in each session

- **Test churn:** `layout.test.ts` asserts implementation details; expect to
  update the `animations` describe block.
- **Pin + fixed header:** use a `start` offset or `scroll-margin-top`; verify
  `FixedReserve` still hides at the top and over the plans.
- **Tree effect:** the SVG is a fill-path `<img>`; use a wrapper
  `clip-path`/`scale` reveal, or scope an inline-SVG conversion as its own
  follow-up feature.
- **Fonts:** `ScrollTrigger.refresh()` after `document.fonts.ready` is mandatory
  for correct trigger positions.
- **Cleanup:** use `gsap.matchMedia()` only; don't mix `gsap.context()` inside
  it. If Astro view transitions are added later, wire `mm.revert()` to
  `astro:before-swap`.
