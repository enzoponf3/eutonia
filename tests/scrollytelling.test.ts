import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

function read_source(path: string): string {
  return readFileSync(join(ROOT, path), "utf8");
}

describe("scrollytelling module", () => {
  const source = read_source("src/lib/scrollytelling.ts");

  it("registers ScrollTrigger and ScrollToPlugin once", () => {
    expect(source).toContain("gsap.registerPlugin(ScrollTrigger)");
    expect(source).toContain("gsap.registerPlugin(ScrollToPlugin)");
  });

  it("runs animations inside gsap.matchMedia", () => {
    expect(source).toContain("gsap.matchMedia()");
    expect(source).toContain("always: ALWAYS_QUERY");
    expect(source).toContain("isDesktop: DESKTOP_QUERY");
    expect(source).toContain("isMobile: MOBILE_QUERY");
    expect(source).toContain("reduceMotion: REDUCED_MOTION_QUERY");
  });

  it("respects the reduced motion preference", () => {
    expect(source).toContain("(prefers-reduced-motion: reduce)");
    expect(source).toContain("if (reduce_motion)");
  });

  it("animates each full-screen panel on entrance", () => {
    expect(source).toContain("[data-scrolly-panel]");
    expect(source).toContain("build_panel_timeline");
    expect(source).toContain("gsap.timeline");
    expect(source).toContain('"[data-scrolly-enter]"');
    expect(source).toContain('"[data-statement-word]"');
    expect(source).toContain("stagger");
  });

  it("triggers each non-hero panel entrance once the panel is fully visible", () => {
    expect(source).toContain('const PANEL_TRIGGER_START = "top 5%"');
    expect(source).toContain('const PANEL_TOGGLE_ACTIONS = "play none none reverse"');
    expect(source).toContain("toggleActions: PANEL_TOGGLE_ACTIONS");
    expect(source).toContain("invalidateOnRefresh: true");
    expect(source).toContain("data-scrolly-hero");
  });

  it("sequences chapter entrances image, then eyebrow, title and text", () => {
    expect(source).toContain(
      'const ENTER_SEQUENCE = ["image", "eyebrow", "title", "text"] as const;',
    );
    expect(source).toContain("ENTER_SEQUENCE.forEach");
    expect(source).toContain("ENTER_DURATION[step]");
  });

  it("enables slow GSAP scroll snapping between the panels", () => {
    expect(source).toContain('const SNAP_CLASS = "scrolly-snap"');
    expect(source).toContain("const SNAP_DURATION = { min: 0.9, max: 1.5 }");
    expect(source).toContain('const SNAP_EASE = "power2.inOut"');
    expect(source).toContain("compute_snap_target");
    expect(source).toContain("duration: SNAP_DURATION");
    expect(source).toContain("scrollTo:");
    expect(source).toContain(
      "document.documentElement.classList.add(SNAP_CLASS)",
    );
    expect(source).toContain(
      "document.documentElement.classList.remove(SNAP_CLASS)",
    );
  });

  it("no longer pins the hero", () => {
    expect(source).not.toContain("pin: true");
  });

  it("refreshes after load and font metrics", () => {
    expect(source).toContain('window.addEventListener("load", on_load');
    expect(source).toContain("document.fonts?.ready.then");
    expect(source).toContain("ScrollTrigger.refresh()");
  });

  it("cleans up the match media context", () => {
    expect(source).toContain("mm.revert()");
    expect(source).toContain("scrolly-ready");
  });

  it("never ships production markers", () => {
    expect(source).not.toContain("markers: true");
  });
});

describe("scrollytelling dependency", () => {
  it("declares gsap in package.json", () => {
    const pkg = JSON.parse(read_source("package.json")) as {
      dependencies?: Record<string, string>;
    };
    expect(pkg.dependencies?.gsap).toBeTruthy();
  });
});
