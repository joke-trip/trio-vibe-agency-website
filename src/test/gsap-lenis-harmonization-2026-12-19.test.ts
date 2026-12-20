import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { driveLenis, loadGsapEngine, registerScrollReveal } from "@/lib/gsap";
import { MOTION } from "@/lib/motion";
import type Lenis from "lenis";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");

describe("design tokens harmonization 2026-12-19", () => {
  it("spacing, radius, leading, motion and section-rhythm scales live in :root", () => {
    for (const token of [
      "--space-1: 0.25rem",
      "--space-4: 1rem",
      "--space-16: 4rem",
      "--radius-sm: calc(var(--radius) - 4px)",
      "--radius-3xl: calc(var(--radius) + 16px)",
      "--radius-pill: 999px",
      "--type-display-leading: 1.12",
      "--type-body-leading: 1.65",
      "--motion-menu: 0.24s",
      "--motion-carousel: 0.5s",
      "--motion-ambient: 5.5s",
      "--motion-stagger-cap: 0.18s",
      "--motion-distance-reveal: 16px",
      "--motion-parallax-glow: 48px",
      "--section-head-gap-md: 1.75rem",
      "--container-max: 80rem",
      "--header-clearance: 7.5rem",
    ]) {
      expect(css).toContain(token);
    }
  });

  it("one easing family: --ease-out = MOTION.ease.out, aliases never diverge", () => {
    expect(css).toContain("--ease-out: cubic-bezier(0.16, 1, 0.3, 1)");
    expect(css).toContain("--ease-smooth: var(--ease-out)");
    expect(css).toContain("--ease-premium: var(--ease-out)");
    // 2026-12-20 exception: the home section block reveal below the
    // hero (home-reveal.tsx) uses the portfolio ease, scoped to
    // [data-home-reveal] only; every other surface keeps --ease-out.
    const homeEaseUses = css.match(/cubic-bezier\(0\.22, 1, 0\.36, 1\)/g)?.length ?? 0;
    expect(homeEaseUses).toBeGreaterThan(0);
    expect(css.split("[data-home-reveal")[0]).not.toContain("cubic-bezier(0.22, 1, 0.36, 1)");
    expect(MOTION.ease.css).toBe("cubic-bezier(0.16, 1, 0.3, 1)");
    expect(MOTION.ease.gsap).toBe("tv-out");
  });

  it("reveal/hero distances and stagger resolve through motion tokens", () => {
    expect(css).toContain("transform: translateY(var(--motion-distance-reveal))");
    expect(css).toContain("--tv-reveal-delay: calc(var(--motion-stagger) * 2)");
    expect(css).toContain("translate: 0 var(--tv-parallax-y, 0px)");
  });

  it("Lenis driving disables native smooth scroll only while active", () => {
    expect(css).toContain("html.lenis {");
    expect(css).toContain(".lenis.lenis-smooth {");
  });
});

describe("GSAP ScrollTrigger + Lenis engine", () => {
  it("gsap is lazy: no static gsap import in entry-path modules", () => {
    for (const path of [
      "src/lib/gsap.ts",
      "src/components/ui/reveal.tsx",
      "src/components/ui/motion-extras.tsx",
      "src/components/ui/scroll-choreography.tsx",
      "src/routes/__root.tsx",
    ]) {
      const source = read(path);
      expect(source, path).not.toMatch(/^import .* from "gsap/m);
    }
    const engine = read("src/lib/gsap.ts");
    expect(engine).toContain('import("gsap")');
    expect(engine).toContain('import("gsap/ScrollTrigger")');
    expect(engine).toContain("gsap.ticker.add");
    expect(engine).toContain("lagSmoothing(0)");
    expect(engine).toContain('lenis.on("scroll", engine.ScrollTrigger.update)');
    expect(engine).toContain("once: true");
    expect(engine).toContain("ignoreMobileResize: true");
  });

  it("Reveal and AnimatedHeading register for takeover, observer fallback intact", () => {
    const reveal = read("src/components/ui/reveal.tsx");
    expect(reveal).toContain("registerScrollReveal");
    expect(reveal).toContain("IntersectionObserver");
    const heading = read("src/components/ui/motion-extras.tsx");
    expect(heading).toContain("registerScrollReveal");
    expect(heading).toContain("initial={false}");
    const root = read("src/routes/__root.tsx");
    expect(root).toContain("driveLenis(lenis)");
    expect(root).toContain("<ScrollChoreography />");
    // Navigation safeguards unchanged.
    expect(root).toContain('router.subscribe("onBeforeLoad", stopLenisInertia)');
    expect(root).toContain('router.subscribe("onRendered", stopLenisInertia)');
  });

  it("driveLenis falls back to rAF before the engine loads and cleans up", () => {
    const raf = vi.fn();
    const stop = driveLenis({ raf, on: vi.fn(() => () => undefined) } as unknown as Lenis);
    expect(typeof stop).toBe("function");
    stop();
  });

  it("engine loads, registers tv-out, and completes already-past reveals at once", async () => {
    await expect(loadGsapEngine()).resolves.toBe(true);
    const el = document.createElement("div");
    document.body.appendChild(el);
    const show = vi.fn();
    const onTakeover = vi.fn();
    // jsdom rects sit at top 0: already past the start line, so the
    // jump-past guard shows it complete instead of arming a trigger.
    const unregister = registerScrollReveal({
      el,
      show,
      viewportFactor: MOTION.trigger.revealViewport,
      fraction: MOTION.trigger.revealFraction,
      onTakeover,
    });
    expect(onTakeover).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenCalledTimes(1);
    expect(() => unregister()).not.toThrow();
    el.remove();
  });
});
