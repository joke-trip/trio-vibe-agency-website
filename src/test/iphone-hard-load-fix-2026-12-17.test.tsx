import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Lightbox } from "@/components/ui/lightbox";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Real-iPhone acceptance defects after a3e1b77: a frozen 0% preloader on
// hard load/reload/Back, the lightbox top bar sharing the header strip,
// a translucent menu ghost after navigation, and an empty Arabic Contact
// H1 area on first paint. Browser timing is verified in Chromium
// emulation; these guard the wiring.
const compactSource = (source: string) =>
  source
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();:,]) ?/g, "$1")
    .replace(/ \./g, ".");
const read = (path: string) => compactSource(readFileSync(`src/${path}`, "utf8"));

describe("preloader can never block a hard load", () => {
  it("ships a hydration-independent fail-safe with a hard deadline", () => {
    const root = read("routes/__root.tsx");
    expect(root).toContain("setTimeout(hide,950)");
    expect(root).toContain("e.persisted");
    expect(root).toContain("l.remove()");
    expect(root).toContain("pointer-events:none!important");
  });

  it("main stylesheet does not restart or extend the inline intro", () => {
    const css = readFileSync("src/styles.css", "utf8");
    expect(css).toContain("animation: tvLoaderOut 0.15s cubic-bezier(0.22, 1, 0.36, 1) 0.3s");
    expect(css).not.toContain("animation: tvLoaderOut 0.2s");
  });
});

describe("page titles are visible from first paint", () => {
  it("h1 words do not ship hidden; h2 keeps the reveal", () => {
    const { container } = render(<AnimatedHeading as="h1" text="أخبرنا بما ستبنيه بعد ذلك." />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toBeTruthy();
    for (const word of container.querySelectorAll("h1 span span")) {
      expect((word as HTMLElement).style.opacity).not.toBe("0.001");
      expect((word as HTMLElement).style.opacity).not.toBe("0");
    }
    const source = read("components/ui/motion-extras.tsx");
    expect(source).toContain("initial={false}");
    expect(source).toContain("rect.top < window.innerHeight * 0.92");
  });
});

describe("lightbox covers the header strip on phones", () => {
  it("is opaque and its top bar sits below the header safe area", () => {
    render(
      <Lightbox
        items={[{ id: "1", src: "https://example.com/1.webp", alt_en: "One", alt_ar: "واحد" }]}
        index={0}
        lang="ar"
        onClose={vi.fn()}
        onIndex={vi.fn()}
      />,
    );
    const dialog = document.body.querySelector("[data-lightbox]");
    expect(dialog?.className).toContain("bg-[#050403]");
    expect(dialog?.className).not.toContain("bg-black/92");
    expect(dialog?.className).toContain("pt-[calc(5.75rem+env(safe-area-inset-top))]");
    expect(dialog?.className).toContain("z-[120]");
  });
});

describe("mobile menu leaves no ghost overlay", () => {
  it("exit ends hidden and display-none, quickly, with stable keys", () => {
    const header = read("components/layout/site-header.tsx");
    expect(header).toContain('key="mobile-menu-backdrop"');
    expect(header).toContain('key="mobile-menu-drawer"');
    expect(header).toContain('visibility:"hidden"');
    expect(header).toContain('transitionEnd:{display:"none"}');
    expect(header).toContain('autoComplete="off"');
  });
});
