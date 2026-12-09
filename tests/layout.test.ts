import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

function read_source(path: string): string {
  return readFileSync(join(ROOT, path), "utf8");
}

describe("brand fonts", () => {
  it("ships the woff2 files with the site", () => {
    for (const file of [
      "cormorant-garamond.woff2",
      "cormorant-garamond-italic.woff2",
      "caveat.woff2",
    ]) {
      expect(existsSync(join(ROOT, "public/fonts", file))).toBe(true);
    }
  });

  it("declares local font faces for the formal and organic families", () => {
    const css = read_source("src/styles/global.css");
    expect(css).toContain('url("/fonts/cormorant-garamond.woff2")');
    expect(css).toContain('url("/fonts/cormorant-garamond-italic.woff2")');
    expect(css).toContain('url("/fonts/caveat.woff2")');
  });

  it("does not rely on external Google Fonts", () => {
    const layout = read_source("src/layouts/Layout.astro");
    expect(layout).not.toContain("fonts.googleapis.com");
    expect(layout).not.toContain("fonts.gstatic.com");
  });
});

describe("first section frame", () => {
  it("keeps the header over a full viewport hero", () => {
    const header = read_source("src/components/Header.astro");
    const hero = read_source("src/components/Hero.astro");
    expect(header).toContain("fixed");
    expect(header).toContain("top-0");
    expect(hero).toContain("min-h-[100dvh]");
    expect(hero).not.toContain("min-h-screen");
  });

  it("anchors the copy to the right side of the photo", () => {
    const hero = read_source("src/components/Hero.astro");
    expect(hero).toContain("justify-end");
    expect(hero).toContain("bg-gradient-to-l");
  });
});

describe("description section", () => {
  it("renders after the hero", () => {
    const page = read_source("src/pages/index.astro");
    expect(page.indexOf("<Hero")).toBeGreaterThan(-1);
    expect(page.indexOf("<Description")).toBeGreaterThan(page.indexOf("<Hero"));
  });

  it("lays the cards out in three columns", () => {
    const description = read_source("src/components/Description.astro");
    expect(description).toContain("md:grid-cols-3");
    expect(description).toContain("DESCRIPTION.items.map");
  });

  it("puts the icon beside the text on mobile and centered on desktop", () => {
    const description = read_source("src/components/Description.astro");
    expect(description).toContain("flex-row");
    expect(description).toContain("md:flex-col");
    expect(description).toContain("md:items-center");
  });
});

describe("gerda section", () => {
  it("renders after the description", () => {
    const page = read_source("src/pages/index.astro");
    expect(page.indexOf("<Gerda")).toBeGreaterThan(-1);
    expect(page.indexOf("<Gerda")).toBeGreaterThan(
      page.indexOf("<Description"),
    );
  });

  it("uses the photo and quote from the site content", () => {
    const gerda = read_source("src/components/Gerda.astro");
    expect(gerda).toContain("GERDA.image");
    expect(gerda).toContain("GERDA.quote");
    expect(gerda).toContain("GERDA.author");
  });

  it("groups the photo and quote with semantic quote markup", () => {
    const gerda = read_source("src/components/Gerda.astro");
    expect(gerda).toContain("<figure");
    expect(gerda).toContain("<blockquote");
    expect(gerda).toContain("<figcaption");
  });

  it("defers the off screen photo and reserves its space", () => {
    const gerda = read_source("src/components/Gerda.astro");
    expect(gerda).toContain('loading="lazy"');
    expect(gerda).toContain('width="330"');
    expect(gerda).toContain('height="330"');
  });
});

describe("reviews section", () => {
  it("renders after the plans and before the location", () => {
    const page = read_source("src/pages/index.astro");
    expect(page.indexOf("<Reviews")).toBeGreaterThan(-1);
    expect(page.indexOf("<Reviews")).toBeGreaterThan(page.indexOf("<Plans"));
    expect(page.indexOf("<Reviews")).toBeLessThan(page.indexOf("<Location"));
  });

  it("renders the reviews inside a carousel track", () => {
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain("REVIEWS.items.map");
    expect(reviews).toContain("data-reviews-carousel");
    expect(reviews).toContain("data-reviews-track");
    expect(reviews).toContain("data-reviews-slide");
    expect(reviews).toContain("<ul");
    expect(reviews).toContain("<li");
    expect(reviews).toContain("slide.name");
    expect(reviews).toContain("slide.comment");
  });

  it("repeats the reviews so the carousel loops in both directions", () => {
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain("const COPIES = 3");
    expect(reviews).toContain("length: COPIES");
    expect(reviews).toContain("index += real_count");
    expect(reviews).toContain("index -= real_count");
  });

  it("moves only through the previous and next arrows", () => {
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain("data-reviews-prev");
    expect(reviews).toContain("data-reviews-next");
    expect(reviews).toContain('aria-label="Testimonio anterior"');
    expect(reviews).toContain('aria-label="Testimonio siguiente"');
    expect(reviews).not.toContain("setInterval");
    expect(reviews).not.toContain("autoplay");
  });

  it("places stars, comment and author centered in that order", () => {
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain("items-center justify-center");
    const stars = reviews.indexOf("data-reviews-stars");
    const comment = reviews.indexOf("data-reviews-comment");
    const author = reviews.indexOf("data-reviews-author");
    expect(stars).toBeGreaterThan(-1);
    expect(comment).toBeGreaterThan(stars);
    expect(author).toBeGreaterThan(comment);
  });

  it("gives the next arrow the accent background", () => {
    const reviews = read_source("src/components/Reviews.astro");
    const next = reviews.indexOf("data-reviews-next");
    const next_button = reviews.slice(next - 400, next + 600);
    expect(next_button).toContain("bg-accent");
  });

  it("scales the active review to 60% width and fades the sides", () => {
    const css = read_source("src/styles/global.css");
    expect(css).toContain("flex: 0 0 60%");
    expect(css).toContain("transform: scale(1.1)");
    expect(css).toContain("mask-image");
    expect(css).toContain(".reviews-slide.is-active");
  });

  it("lets every card size itself to its own content", () => {
    const css = read_source("src/styles/global.css");
    const reviews = read_source("src/components/Reviews.astro");
    expect(css).toContain("align-items: center");
    expect(reviews).not.toContain('class="flex h-full');
  });

  it("re-normalises the loop without replaying the scale animation", () => {
    const css = read_source("src/styles/global.css");
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain("is-resetting");
    expect(reviews).toContain("requestAnimationFrame");
    expect(css).toContain(".reviews-carousel.is-resetting");
  });

  it("shows a person icon and an accessible five star rating", () => {
    const reviews = read_source("src/components/Reviews.astro");
    expect(reviews).toContain('aria-hidden="true"');
    expect(reviews).toContain("Array.from({ length: 5 })");
    expect(reviews).toContain("star_index < slide.rating");
    expect(reviews).toContain("de 5 estrellas");
    expect(reviews).toContain("sr-only");
  });
});

describe("location section", () => {
  it("renders after the plans", () => {
    const page = read_source("src/pages/index.astro");
    expect(page.indexOf("<Location")).toBeGreaterThan(-1);
    expect(page.indexOf("<Location")).toBeGreaterThan(
      page.indexOf("<Plans"),
    );
  });

  it("shows the place and address beside the map", () => {
    const location = read_source("src/components/Location.astro");
    expect(location).toContain("LOCATION.place");
    expect(location).toContain("LOCATION.address");
    expect(location).toContain("md:grid-cols-2");
  });

  it("embeds an accessible, lazily loaded Google map", () => {
    const location = read_source("src/components/Location.astro");
    expect(location).toContain("<iframe");
    expect(location).toContain("LOCATION.map_url");
    expect(location).toContain("title={`Mapa de ${LOCATION.place}`}");
    expect(location).toContain('loading="lazy"');
    expect(location).toContain("allowfullscreen");
  });

  it("opens directions in a new tab", () => {
    const location = read_source("src/components/Location.astro");
    expect(location).toContain("LOCATION.directions_url");
    expect(location).toContain('target="_blank"');
    expect(location).toContain('rel="noopener noreferrer"');
  });
});

describe("plans section", () => {
  it("renders the place, the date and the plan link from the data", () => {
    const plans = read_source("src/components/Plans.astro");
    expect(plans).toContain("item.place");
    expect(plans).toContain("item.date");
    expect(plans).toContain("item.link.enlace");
  });
});

describe("footer", () => {
  it("uses the Contact component as the footer from the layout", () => {
    const layout = read_source("src/layouts/Layout.astro");
    expect(layout).toContain("<Contact />");
    expect(layout).toContain(
      'import Contact from "../components/Contact.astro"',
    );
    expect(layout.indexOf("<Contact />")).toBeGreaterThan(
      layout.indexOf("<slot />"),
    );
  });

  it("is not duplicated in the index page", () => {
    const page = read_source("src/pages/index.astro");
    expect(page).not.toContain("<Contact");
    expect(page).not.toContain('components/Contact.astro');
  });

  it("does not ship a separate footer component", () => {
    expect(existsSync(join(ROOT, "src/components/Footer.astro"))).toBe(false);
  });

  it("keeps the footer landmark and the contact anchor", () => {
    const contact = read_source("src/components/Contact.astro");
    expect(contact).toContain('<footer id="contacto"');
    expect(contact).toContain("</footer>");
  });
});

describe("contact section", () => {
  it("shows the facilitator number and a WhatsApp action", () => {
    const contact = read_source("src/components/Contact.astro");
    expect(contact).toContain("CONTACT.phone");
    expect(contact).toContain("CONTACT.whatsapp_url");
  });

  it("opens the WhatsApp chat in a new tab", () => {
    const contact = read_source("src/components/Contact.astro");
    expect(contact).toContain("CONTACT.whatsapp_url");
    expect(contact).toContain('target="_blank"');
    expect(contact).toContain('rel="noopener noreferrer"');
  });

  it("shows the Instagram button after the WhatsApp button", () => {
    const contact = read_source("src/components/Contact.astro");
    expect(contact).toContain("CONTACT.instagram_url");
    expect(contact.indexOf("CONTACT.instagram_url")).toBeGreaterThan(
      contact.indexOf("CONTACT.whatsapp_url"),
    );
  });

  it("inverts the Instagram colors against the WhatsApp button", () => {
    const contact = read_source("src/components/Contact.astro");
    const anchors = contact.match(/<a[\s\S]*?<\/a>/g) ?? [];
    const whatsapp = anchors.find((anchor) =>
      anchor.includes("CONTACT.whatsapp_url"),
    );
    const instagram = anchors.find((anchor) =>
      anchor.includes("CONTACT.instagram_url"),
    );

    expect(whatsapp).toContain("bg-white");
    expect(whatsapp).toContain("text-primary");
    expect(instagram).toContain("bg-primary");
    expect(instagram).toContain("text-white");
  });

  it("gives each button its own icon", () => {
    const contact = read_source("src/components/Contact.astro");
    const anchors = contact.match(/<a[\s\S]*?<\/a>/g) ?? [];
    const whatsapp = anchors.find((anchor) =>
      anchor.includes("CONTACT.whatsapp_url"),
    );
    const instagram = anchors.find((anchor) =>
      anchor.includes("CONTACT.instagram_url"),
    );

    expect(whatsapp).toContain("<svg");
    expect(whatsapp).toContain("WhatsApp");
    expect(instagram).toContain("<svg");
    expect(instagram).toContain("Instagram");
    expect(instagram).toContain('aria-hidden="true"');
  });

  it("opens the Instagram profile in a new tab", () => {
    const contact = read_source("src/components/Contact.astro");
    const anchors = contact.match(/<a[\s\S]*?<\/a>/g) ?? [];
    const instagram = anchors.find((anchor) =>
      anchor.includes("CONTACT.instagram_url"),
    );

    expect(instagram).toContain('target="_blank"');
    expect(instagram).toContain('rel="noopener noreferrer"');
  });

  it("turns the header Contacto link into a styled WhatsApp link", () => {
    const header = read_source("src/components/Header.astro");
    expect(header).toContain("link.external");
    expect(header).toContain("border-secondary");
    expect(header).toContain('target={link.external ? "_blank" : undefined}');
    expect(header).toContain(
      'rel={link.external ? "noopener noreferrer" : undefined}',
    );
  });
});

describe("eutonia page", () => {
  it("ships the page at its own route", () => {
    expect(existsSync(join(ROOT, "src/pages/eutonia.astro"))).toBe(true);
  });

  it("centers the full tree at the top of the page", () => {
    const page = read_source("src/pages/eutonia.astro");
    expect(page).toContain("EUTONIA.hero_image");
    expect(page).toContain("mx-auto h-auto w-full max-w-xl");
    expect(page).toContain("text-center");
    expect(page).toContain('fetchpriority="high"');
  });

  it("alternates images, sublines and abstract patterns", () => {
    const page = read_source("src/pages/eutonia.astro");
    expect(page).toContain("EUTONIA.sections.map");
    expect(page).toContain("section.image");
    expect(page).toContain('aria-hidden="true"');
    expect(page).toContain("font-organic");
    expect(page).toContain("md:order-1");
    expect(page).toContain("md:order-2");
  });

  it("closes with the principles and leaves the contact to the layout footer", () => {
    const page = read_source("src/pages/eutonia.astro");
    expect(page).toContain("EUTONIA.principles.items");
    expect(page).not.toContain("ACTIONS.primary.label");
    expect(page).not.toContain('href="/#reservar"');
    expect(page).not.toContain("CONTACT.whatsapp_url");
  });

  it("marks the current page in the header navigation", () => {
    const header = read_source("src/components/Header.astro");
    expect(header).toContain("active_label");
    expect(header).toContain('aria-current={active ? "page" : undefined}');
    expect(header).toContain('path.includes("/sobre-mi")');
  });
});

describe("about page", () => {
  it("ships the page at /sobre-mi", () => {
    expect(existsSync(join(ROOT, "src/pages/sobre-mi.astro"))).toBe(true);
  });

  it("puts the portrait at the top left and the bio at its right", () => {
    const page = read_source("src/pages/sobre-mi.astro");
    expect(page).toContain("ABOUT.image");
    expect(page).toContain("md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]");
    expect(page).toContain("items-start");
    expect(page).toContain("ABOUT.journey.paragraphs.map");
    expect(page).toContain('fetchpriority="high"');
  });

  it("mixes images, sublines, colors and abstract patterns", () => {
    const page = read_source("src/pages/sobre-mi.astro");
    expect(page).toContain("ABOUT.approach.image");
    expect(page).toContain("ABOUT.values.items.map");
    expect(page).toContain("font-organic");
    expect(page).toContain('aria-hidden="true"');
    expect(page).toContain("text-secondary");
    expect(page).toContain("text-primary");
  });

  it("ships the facilitator portrait asset", () => {
    expect(existsSync(join(ROOT, "public/photos/facilitator.svg"))).toBe(true);
  });

  it("closes with the values and leaves the contact to the layout footer", () => {
    const page = read_source("src/pages/sobre-mi.astro");
    expect(page).toContain("ABOUT.values.items.map");
    expect(page).not.toContain("ACTIONS.primary.label");
    expect(page).not.toContain('href="/#reservar"');
    expect(page).not.toContain("CONTACT.whatsapp_url");
  });
});

describe("fixed reserve action", () => {
  it("is mounted on every page from the layout", () => {
    const layout = read_source("src/layouts/Layout.astro");
    expect(layout).toContain("<FixedReserve />");
    expect(layout).toContain(
      'import FixedReserve from "../components/FixedReserve.astro"',
    );
  });

  it("links to the plans section", () => {
    const component = read_source("src/components/FixedReserve.astro");
    expect(component).toContain("ACTIONS.primary.href");
    expect(component).toContain("data-reserve-fab");
  });

  it("hides at the top and when the plans are fully visible", () => {
    const component = read_source("src/components/FixedReserve.astro");
    expect(component).toContain("window.scrollY <= 80");
    expect(component).toContain('getElementById("reservar")');
    expect(component).toContain("intersectionRatio >= 0.99");
    expect(component).toContain("classList.toggle");
    expect(component).toContain('"is-visible"');
  });

  it("respects reduced motion in the attention pulse", () => {
    const css = read_source("src/styles/global.css");
    expect(css).toContain("@keyframes reserveRing");
    expect(css).toContain(".reserve-pulse::after");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*\.reserve-pulse::after/,
    );
  });

  it("styles the nav Reservar like the fixed primary action", () => {
    const header = read_source("src/components/Header.astro");
    expect(header).toContain('const is_primary = link.label === "Reservar"');
    expect(header).toContain("bg-primary px-4 py-2");
  });
});

describe("animations", () => {
  it("fades the hero copy in when the page loads", () => {
    const hero = read_source("src/components/Hero.astro");
    expect(hero).toContain("animate-hero");
    expect(hero).toContain("animate-hero-delay-1");
    expect(hero).toContain("animate-hero-delay-2");

    const css = read_source("src/styles/global.css");
    expect(css).toContain("@keyframes heroFadeIn");
    expect(css).toMatch(/animation: heroFadeIn [\d.]+s ease-out both/);
  });

  it("animates the Gerda photo before revealing the text", () => {
    const gerda = read_source("src/components/Gerda.astro");
    expect(gerda).toContain("gerda-reveal");
    expect(gerda).toContain("gerda-img");
    expect(gerda).toContain("gerda-text");
    expect(gerda).toContain("gerda-caption");

    const css = read_source("src/styles/global.css");
    expect(css).toContain("@keyframes gerdaImageIn");
    expect(css).toContain("@keyframes gerdaTextAppear");
    expect(css).toMatch(
      /\.gerda-reveal\.visible \.gerda-img \{\s*animation: gerdaImageIn [\d.]+s/,
    );
    expect(css).toMatch(
      /\.gerda-reveal\.visible \.gerda-text \{\s*animation: gerdaTextAppear [\d.]+s ease-out [\d.]+s/,
    );
  });

  it("respects the reduced motion preference", () => {
    const css = read_source("src/styles/global.css");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*\.js \.gerda-reveal \.gerda-img/,
    );
  });

  it("opens the Eutonia page with a full-screen scroll hero", () => {
    const eutonia = read_source("src/pages/eutonia.astro");
    expect(eutonia).toContain("data-scrolly-hero");
    expect(eutonia).toContain("data-scrolly-panel");
    expect(eutonia).toContain("data-scrolly-visual");
    expect(eutonia).toContain("data-scrolly-hero-copy");
    expect(eutonia).toContain("data-scrolly-enter");
    expect(eutonia).toContain("min-h-[100dvh]");
  });

  it("renders each Eutonia chapter as a full-screen scroll panel", () => {
    const eutonia = read_source("src/pages/eutonia.astro");
    expect(eutonia).toContain("data-scrolly-chapters");
    expect(eutonia).toContain("data-scrolly-step");
    expect(eutonia).toContain("data-scrolly-panel");
    expect(eutonia).toContain("min-h-[100dvh]");
    expect(eutonia).toContain("data-scrolly-enter");
    expect(eutonia).toContain("md:order-1");
    expect(eutonia).toContain("md:order-2");
    expect(eutonia).not.toContain("md:sticky");

    const image = eutonia.indexOf('data-enter-step="image"');
    const eyebrow = eutonia.indexOf('data-enter-step="eyebrow"');
    const title = eutonia.indexOf('data-enter-step="title"');
    const text = eutonia.indexOf('data-enter-step="text"');
    expect(image).toBeGreaterThan(-1);
    expect(image).toBeLessThan(eyebrow);
    expect(eyebrow).toBeLessThan(title);
    expect(title).toBeLessThan(text);
  });

  it("wires GSAP scrollytelling from the Eutonia page", () => {
    const eutonia = read_source("src/pages/eutonia.astro");
    expect(eutonia).toContain(
      'import { init_scrollytelling } from "../lib/scrollytelling"',
    );
    expect(eutonia).toContain("init_scrollytelling(root)");
    expect(eutonia).toContain("data-scrolly-root");
  });

  it("retires the old IntersectionObserver reveal on the Eutonia page", () => {
    const eutonia = read_source("src/pages/eutonia.astro");
    expect(eutonia).not.toContain("new IntersectionObserver");
    expect(eutonia).not.toContain("revealTargets");
    expect(eutonia).not.toContain(".reveal-anim");
    expect(eutonia).not.toContain(".reveal-content");
  });

  it("choreographs the statement, principles and progress rail", () => {
    const eutonia = read_source("src/pages/eutonia.astro");
    expect(eutonia).toContain("data-scrolly-statement");
    expect(eutonia).toContain("data-statement-word");
    expect(eutonia).toContain("data-scrolly-enter");
    expect(eutonia).toContain("data-scrolly-principles");
    expect(eutonia).toContain("data-scrolly-progress");
    expect(eutonia).toContain("data-progress-link");
    expect(eutonia).toContain('aria-label="Progreso de la lectura"');
  });

  it("defines the scrollytelling styles, snapping and reduced motion fallbacks", () => {
    const css = read_source("src/styles/global.css");
    expect(css).toContain("[data-scrolly-enter]");
    expect(css).toContain("[data-statement-word]");
    expect(css).toContain(".scrolly-progress-dot");
    expect(css).toContain(".scrolly-progress-dot.is-active");
    expect(css).toContain(".scrolly-step.is-active .scrolly-eyebrow");
    expect(css).toContain("html.scrolly-snap");
    expect(css).toContain("scroll-behavior: auto");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*\[data-scrolly-enter\]/,
    );
  });
});
