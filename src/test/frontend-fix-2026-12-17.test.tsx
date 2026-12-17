import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BrandCharacter } from "@/components/ui/brand-character";
import { Lightbox } from "@/components/ui/lightbox";
import { AboutPage } from "@/components/sections/about";

// Frontend UX/a11y/animation fixes from the 2026-12-17 comprehensive
// review. Behavioural where jsdom allows it; source assertions only for
// wiring that needs a real browser (scroll/focus interplay), which is
// verified separately in local Chromium emulation.
// Source assertions compare against whitespace-compacted source so
// Prettier formatting (line wraps, spacing around punctuation) does
// not break them; expectations below are written in the same compact
// form. Content is unchanged — only whitespace is normalized.
const compactSource = (source: string) =>
  source
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();:,]) ?/g, "$1")
    .replace(/ \./g, ".");
const read = (path: string) => compactSource(readFileSync(`src/${path}`, "utf8"));

describe("BrandCharacter tag reaches assistive tech", () => {
  it("exposes a visible tag when there is no label, image stays decorative", () => {
    const { container } = render(
      <BrandCharacter
        src="https://media.triovibe.agency/site/v2/brand/detective-notes.webp"
        tag="نقرأ السوق أولًا"
      />,
    );
    const tag = screen.getByText("نقرأ السوق أولًا");
    expect(tag.closest('[aria-hidden="true"]')).toBeNull();
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("fetchpriority", "low");
  });

  it("keeps a tagless character fully decorative and eager gets high priority", () => {
    const { container } = render(
      <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/chess-queen.webp" eager />,
    );
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toHaveAttribute("fetchpriority", "high");
  });
});

describe("Lightbox zoom controls and RTL arrows", () => {
  const items = [1, 2, 3].map((n) => ({
    id: String(n),
    src: `https://example.com/${n}.webp`,
    alt_en: `Image ${n}`,
    alt_ar: `صورة ${n}`,
    width: 800,
    height: 600,
  }));

  it("clips the zoomed image inside the figure and keeps controls above it", () => {
    render(<Lightbox items={items} index={0} lang="ar" onClose={vi.fn()} onIndex={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "تكبير الصورة" }));
    fireEvent.click(screen.getByRole("button", { name: "تكبير الصورة" }));
    // Portaled to <body> so the fixed header can never paint over it.
    const figure = document.body.querySelector("[data-lightbox] figure");
    expect(figure?.className).toContain("overflow-hidden");
    for (const name of [
      "إغلاق",
      "الصورة السابقة",
      "الصورة التالية",
      "تصغير الصورة",
      "تكبير الصورة",
    ]) {
      const button = screen.getByRole("button", { name });
      expect(button.closest(".z-10")).not.toBeNull();
    }
    expect(screen.getByText("صورة 1").closest(".z-10")).not.toBeNull();
  });

  it("Arabic ArrowLeft goes next and ArrowRight goes previous (button positions)", () => {
    const onIndex = vi.fn();
    render(<Lightbox items={items} index={1} lang="ar" onClose={vi.fn()} onIndex={onIndex} />);
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(onIndex).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(onIndex).toHaveBeenLastCalledWith(0);
    // Visible chevrons point the same way: previous = right, next = left.
    expect(
      screen
        .getByRole("button", { name: "الصورة السابقة" })
        .querySelector("svg")
        ?.getAttribute("class"),
    ).toContain("lucide-chevron-right");
    expect(
      screen
        .getByRole("button", { name: "الصورة التالية" })
        .querySelector("svg")
        ?.getAttribute("class"),
    ).toContain("lucide-chevron-left");
  });
});

describe("About evidence tabs follow APG", () => {
  it("roving tabindex, aria-controls/tabpanel, arrows move and select", async () => {
    render(<AboutPage lang="ar" />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("tabindex", "0");
    expect(tabs[1]).toHaveAttribute("tabindex", "-1");
    expect(tabs[0]).toHaveAttribute("aria-controls", "about-case-panel");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveAttribute("aria-labelledby", tabs[0]!.id);

    tabs[0]!.focus();
    fireEvent.keyDown(tabs[0]!, { key: "ArrowDown" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(tabs[1]);
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", tabs[1]!.id);

    fireEvent.keyDown(tabs[1]!, { key: "End" });
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[2]!, { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    // RTL horizontal arrows mirror: ArrowLeft = next.
    fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
  });
});

describe("wiring that needs a real browser (source assertions)", () => {
  it("dropdown scroll-close exempts keyboard focus inside the panel", () => {
    const header = read("components/layout/site-header.tsx");
    expect(header).toContain("event.target === document && !dropFocusRef.current");
    expect(header).toContain("aria-expanded={hasDrop ? dropActive && !dropClosed:undefined}");
    expect(header).toContain('aria-controls={hasDrop ? "hdr-sector-panel":undefined}');
    expect(header).toContain('"ArrowDown","ArrowUp","Home","End"');
  });

  it("remaining ambient motion is observed element-by-element and paused offscreen", () => {
    const glow = read("components/layout/background-glow.tsx");
    expect(glow).toContain(".marquee-track,.welcome3d");
    const styles = read("styles.css");
    expect(styles).toContain('[data-anim-offscreen="true"]');
  });

  it("contact: bidi-isolated parentheses, banner scroll margin, blur validation", () => {
    const form = read("components/sections/contact/contact-form.tsx");
    expect(form).toContain("[unicode-bidi:plaintext]");
    expect(form).toContain("const oneOfTag =(<bdi");
    expect(form).toContain('className="scroll-mt-32 empty:hidden"');
    expect(form).toContain("bannerRef.current?.scrollIntoView");
    expect(form).toContain("onBlur={validateFieldOnBlur}");
  });

  it("skip link exists on auth and the catch-all 404", () => {
    const auth = read("routes/auth.tsx");
    expect(auth.match(/className="skip-link"/g)).toHaveLength(2);
    expect(auth).toContain('id="main-content"');
    const notFound = read("routes/$.tsx");
    expect(notFound).toContain("notFoundComponent:NotFoundComponent");
    expect(notFound).toContain('className="skip-link"');
    expect(notFound).toContain('id="main-content"');
  });

  it("sector wall is full-bleed portrait by owner direction, no inset plate", () => {
    const sectors = read("components/sections/sectors/index.tsx");
    expect(sectors).toContain('aspectRatio="3 / 4"');
    expect(sectors).not.toContain("textSafe");
  });

  it("article TOC jumps go through Lenis, not native smooth scroll", () => {
    // A native smooth jump during a Lenis wheel animation is overridden
    // by Lenis: first click changed the hash without moving.
    const article = read("routes/$lang.insights.$slug.tsx");
    expect(article).toContain("scrollToElement(target)");
    expect(article).not.toContain("target.scrollIntoView");
    // Router-patched replaceState would react with its own
    // scrollIntoView and cancel the jump; write the hash natively.
    expect(article).toContain("History.prototype.replaceState.call");
    const root = read("routes/__root.tsx");
    expect(root).toContain("registerLenis(lenis)");
    expect(root).toContain("registerLenis(null)");
    const helper = read("lib/smooth-scroll.ts");
    expect(helper).toContain("lenis.scrollTo(top)");
  });
});
