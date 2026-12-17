import { useEffect, useRef } from "react";
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (ref.current)
        ref.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    // Spotlight glow follows the pointer over cards. Writing the inherited
    // --glow-x/--glow-y variables on every pointermove forces style
    // recalculation across the card subtree many times per frame, so keep
    // only the latest point and write once per animation frame.
    let glowFrame = 0;
    let glowPoint: { x: number; y: number; target: EventTarget | null } | null = null;
    const writeGlow = () => {
      glowFrame = 0;
      const point = glowPoint;
      glowPoint = null;
      if (!point || !(point.target instanceof HTMLElement)) return;
      const el = point.target.closest<HTMLElement>(".spotlight, article");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--glow-x", `${point.x - r.left}px`);
      el.style.setProperty("--glow-y", `${point.y - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      glowPoint = { x: e.clientX, y: e.clientY, target: e.target };
      if (!glowFrame) glowFrame = requestAnimationFrame(writeGlow);
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glowFrame);
    };
  }, []);
  return <div ref={ref} aria-hidden className="scroll-progress" />;
}
