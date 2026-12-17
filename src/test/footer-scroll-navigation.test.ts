import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type Lenis from "lenis";
import { scrollRestorationKey } from "@/router";
import { registerLenis, scrollToElement, stopLenisInertia } from "@/lib/smooth-scroll";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

// Regression: an English footer link to a previously visited page
// sometimes landed at that page's footer (Services) instead of the top.
// Root cause was not the restoration key — a fresh push already gets a
// new __TSR_key with no cached position. It was Lenis: a wheel glide
// still running at click time ignores the router's native instant
// scrollTo(0) and keeps gliding toward the previous page's target,
// clamped to the new page's height (its footer). Whether it happened
// depended on whether the glide had settled before the click.
describe("footer push starts at the top (Lenis inertia vs scroll restoration)", () => {
  afterEach(() => registerLenis(null));

  it("stops Lenis inertia on navigation, and is a no-op without Lenis", () => {
    const reset = vi.fn();
    registerLenis({ reset, scrollTo: vi.fn() } as unknown as Lenis);
    stopLenisInertia();
    expect(reset).toHaveBeenCalledTimes(1);

    // Coarse-pointer / reduced-motion visitors never load Lenis; the
    // navigation hook must stay harmless there (native scroll only).
    registerLenis(null);
    expect(() => stopLenisInertia()).not.toThrow();
  });

  it("wires the stop to both router navigation boundaries in the root", () => {
    const root = read("../routes/__root.tsx");
    // onBeforeLoad freezes the old page at the clicked position (what
    // back/forward later restores); onRendered covers a glide started
    // while the new page was loading, after the router's own scroll.
    expect(root).toContain('router.subscribe("onBeforeLoad", stopLenisInertia)');
    expect(root).toContain('router.subscribe("onRendered", stopLenisInertia)');
    expect(root).toContain("offBeforeLoad()");
    expect(root).toContain("offRendered()");
    const helper = read("../lib/smooth-scroll.ts");
    expect(helper).toContain("lenis?.reset()");
  });

  it("keeps push at the top and back/forward on the entry position", () => {
    // Fresh push to a previously visited URL: new entry key, no cached
    // position, so restoration starts at the top.
    expect(scrollRestorationKey({ href: "/en/services", state: { __TSR_key: "push-2" } })).toBe(
      "push-2",
    );
    // Back/forward reuse the original entry key and restore its spot.
    expect(scrollRestorationKey({ href: "/en/services", state: { __TSR_key: "push-1" } })).toBe(
      "push-1",
    );
    // A hash push still keys on the entry, leaving the router's hash
    // scrollIntoView to land on the target.
    expect(
      scrollRestorationKey({ href: "/en/work/retail#brand-x", state: { __TSR_key: "push-3" } }),
    ).toBe("push-3");
    const router = read("../router.tsx");
    expect(router).toContain("getScrollRestorationKey: scrollRestorationKey");
    expect(router).toContain('scrollRestorationBehavior: "instant"');
  });

  it("does not break article TOC jumps, which bypass the router", () => {
    // TOC still jumps through Lenis itself; stopLenisInertia only runs
    // on router navigation events, which the TOC's native hash write
    // never emits.
    const scrollTo = vi.fn();
    registerLenis({ reset: vi.fn(), scrollTo } as unknown as Lenis);
    const target = document.createElement("h2");
    document.body.append(target);
    scrollToElement(target);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    target.remove();

    const article = read("../routes/$lang.insights.$slug.tsx");
    expect(article).toContain("scrollToElement(target)");
    expect(article).toContain("History.prototype.replaceState.call");
  });
});
