import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { compute_snap_target } from "./scroll_progress";

gsap.registerPlugin(ScrollTrigger);
gsap.registerPlugin(ScrollToPlugin);

const ALWAYS_QUERY = "(min-width: 0px)";
const DESKTOP_QUERY = "(min-width: 768px)";
const MOBILE_QUERY = "(max-width: 767px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const SNAP_CLASS = "scrolly-snap";
const SNAP_DURATION = { min: 0.9, max: 1.5 };
// Non-zero so ScrollTrigger does not treat 0 as falsy and fall back to 0.1s.
const SNAP_DELAY = 0.01;
const SNAP_EASE = "power2.inOut";
const PROGRESS_SCROLL_DURATION = 0.2;

const PANEL_TRIGGER_START = "top 5%";
const PANEL_TRIGGER_END = "bottom 5%";
const PANEL_TOGGLE_ACTIONS = "play none none reverse";
const PANEL_EASE = "power3.out";

const ENTER_SEQUENCE = ["image", "eyebrow", "title", "text"] as const;

const ENTER_DURATION: Record<string, number> = {
  image: 0.9,
  eyebrow: 0.5,
  title: 0.6,
  text: 0.7,
};

export function init_scrollytelling(root: HTMLElement): () => void {
  if (root.dataset.scrollyInit === "true") {
    return () => {};
  }
  root.dataset.scrollyInit = "true";
  root.classList.add("scrolly-ready");

  const panels = Array.from(
    root.querySelectorAll<HTMLElement>("[data-scrolly-panel]"),
  );
  const steps = Array.from(
    root.querySelectorAll<HTMLElement>("[data-scrolly-step]"),
  );
  const progress_links = Array.from(
    root.querySelectorAll<HTMLElement>("[data-progress-link]"),
  );
  const principles = root.querySelector<HTMLElement>(
    "[data-scrolly-principles]",
  );
  const contacto = document.querySelector<HTMLElement>("#contacto");

  const get_snap_positions = (max_scroll: number): number[] => {
    if (max_scroll <= 0) {
      return [0];
    }
    const targets: HTMLElement[] = [...panels];
    if (contacto) {
      targets.push(contacto);
    }
    const positions = targets
      .map((target) =>
        Math.round(target.getBoundingClientRect().top + window.scrollY),
      )
      .map((y) => Math.min(max_scroll, Math.max(0, y)));
    return Array.from(new Set(positions)).sort((a, b) => a - b);
  };

  const set_active = (index: number) => {
    steps.forEach((step, step_index) => {
      const active = step_index === index;
      step.classList.toggle("is-active", active);
      if (active) {
        step.setAttribute("aria-current", "step");
      } else {
        step.removeAttribute("aria-current");
      }
    });

    progress_links.forEach((link, link_index) => {
      const active = link_index === index;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "step");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const mm = gsap.matchMedia();

  mm.add(
    {
      always: ALWAYS_QUERY,
      isDesktop: DESKTOP_QUERY,
      isMobile: MOBILE_QUERY,
      reduceMotion: REDUCED_MOTION_QUERY,
    },
    (context) => {
      const conditions = context.conditions ?? {};
      const reduce_motion = Boolean(conditions.reduceMotion);

      if (reduce_motion) {
        set_active(0);
        return;
      }

      document.documentElement.classList.add(SNAP_CLASS);

      const build_panel_timeline = (panel: HTMLElement) => {
        const is_hero = panel.hasAttribute("data-scrolly-hero");
        const visual = panel.querySelector<HTMLElement>(
          "[data-scrolly-visual]",
        );
        const staged = Array.from(
          panel.querySelectorAll<HTMLElement>("[data-enter-step]"),
        );
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>("[data-scrolly-enter]"),
        ).filter((item) => !item.hasAttribute("data-enter-step"));
        const words = Array.from(
          panel.querySelectorAll<HTMLElement>("[data-statement-word]"),
        );

        const timeline = gsap.timeline({
          defaults: { ease: PANEL_EASE },
          ...(is_hero
            ? {}
            : {
                scrollTrigger: {
                  trigger: panel,
                  start: PANEL_TRIGGER_START,
                  end: PANEL_TRIGGER_END,
                  toggleActions: PANEL_TOGGLE_ACTIONS,
                  invalidateOnRefresh: true,
                },
              }),
        });

        if (visual) {
          timeline.fromTo(
            visual,
            {
              autoAlpha: 0,
              scale: 0.94,
              clipPath: "inset(0% 0% 18% 0%)",
            },
            {
              autoAlpha: 1,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1,
            },
            0,
          );
        }

        if (staged.length > 0) {
          ENTER_SEQUENCE.forEach((step) => {
            const group = staged.filter(
              (item) => item.dataset.enterStep === step,
            );
            if (group.length === 0) return;

            timeline.fromTo(
              group,
              { autoAlpha: 0, y: 28 },
              {
                autoAlpha: 1,
                y: 0,
                duration: ENTER_DURATION[step] ?? 0.6,
                stagger: 0.08,
              },
            );
          });
        } else if (items.length > 0) {
          timeline.fromTo(
            items,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
            },
            visual ? 0.15 : 0,
          );
        }

        if (words.length > 0) {
          timeline.fromTo(
            words,
            { autoAlpha: 0.15, y: 16 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.06,
            },
            0,
          );
        }
      };

      panels.forEach((panel) => {
        build_panel_timeline(panel);
      });

      if (panels.length > 0) {
        ScrollTrigger.create({
          start: 0,
          end: () => ScrollTrigger.maxScroll(window),
          invalidateOnRefresh: true,
          snap: {
            snapTo: (value, self) => {
              const max_scroll = self?.end || ScrollTrigger.maxScroll(window);
              if (max_scroll <= 0) {
                return value;
              }
              const positions = get_snap_positions(max_scroll);
              const current_y = value * max_scroll;
              const target_y = compute_snap_target(
                current_y,
                positions,
                window.innerHeight,
                self?.direction ?? 0,
              );
              return target_y / max_scroll;
            },
            duration: SNAP_DURATION,
            delay: SNAP_DELAY,
            ease: SNAP_EASE,
            inertia: false,
          },
        });
      }

      const cleanups: Array<() => void> = [];
      progress_links.forEach((link) => {
        const on_click = (event: Event) => {
          const href = link.getAttribute("href");
          if (!href || !href.startsWith("#")) {
            return;
          }
          const target = document.querySelector<HTMLElement>(href);
          if (!target) {
            return;
          }
          event.preventDefault();
          const max_scroll = ScrollTrigger.maxScroll(window);
          const target_y = Math.min(
            max_scroll,
            Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY)),
          );
          gsap.to(window, {
            duration: PROGRESS_SCROLL_DURATION,
            ease: SNAP_EASE,
            scrollTo: { y: target_y, autoKill: true },
            overwrite: "auto",
          });
        };
        link.addEventListener("click", on_click);
        cleanups.push(() => link.removeEventListener("click", on_click));
      });

      if (steps.length > 0) {
        set_active(0);

        steps.forEach((step, index) => {
          ScrollTrigger.create({
            trigger: step,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
              if (self.isActive) {
                set_active(index);
              }
            },
          });
        });
      }

      if (principles && steps.length > 0) {
        ScrollTrigger.create({
          trigger: principles,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            if (self.isActive) {
              set_active(steps.length);
            }
          },
        });
      }

      return () => {
        cleanups.forEach((cleanup) => cleanup());
        document.documentElement.classList.remove(SNAP_CLASS);
      };
    },
    root,
  );

  const refresh = () => ScrollTrigger.refresh();

  const on_load = () => refresh();
  window.addEventListener("load", on_load, { once: true });
  document.fonts?.ready.then(() => refresh());
  requestAnimationFrame(refresh);

  return () => {
    window.removeEventListener("load", on_load);
    mm.revert();
    document.documentElement.classList.remove(SNAP_CLASS);
    root.classList.remove("scrolly-ready");
    delete root.dataset.scrollyInit;
  };
}
