import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { scrollRestorationKey } from "@/router";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("iPhone review fixes 2026-12-17", () => {
  it("keys scroll restoration on the history entry, not the URL", () => {
    // Fresh push to a previously visited URL: new entry key, so no
    // cached position is restored and the page starts at the top.
    expect(scrollRestorationKey({ href: "/ar/services", state: { __TSR_key: "push-2" } })).toBe(
      "push-2",
    );
    // Back/forward reuse the entry key, restoring its position.
    expect(scrollRestorationKey({ href: "/ar/services", state: { __TSR_key: "push-1" } })).toBe(
      "push-1",
    );
    expect(scrollRestorationKey({ href: "/ar", state: {} })).toBe("/ar");
    const router = read("../router.tsx");
    expect(router).toContain("getScrollRestorationKey: scrollRestorationKey");
    expect(router).toContain('scrollRestorationBehavior: "instant"');
  });

  it("portals the lightbox above the fixed header", () => {
    const lightbox = read("../components/ui/lightbox.tsx");
    expect(lightbox).toContain("createPortal(");
    expect(lightbox).toContain("document.body");
    expect(lightbox).toContain("z-[120]");
  });

  it("opens calculator dropdowns in flow on phones", () => {
    const select = read("../components/ui/brand-select.tsx");
    expect(select).toContain("max-sm:static");
    expect(select).toContain("max-sm:min-w-0");
  });

  it("keeps the hologram band out of the reading column", () => {
    const css = read("../styles.css");
    expect(css).toContain(".tv-bg::after");
    expect(css).toContain(".tv-holo-ring,\n.tv-holo-orbit,\n.tv-holo-sheen");
    expect(css).toContain("ellipse 104% 82% at 50% 44%");
    expect(css).toContain("transparent 0 62%");
  });
});
