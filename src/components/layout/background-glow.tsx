import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Animated brand lights behind the whole page instead of flat black:
 * a warm orange light follows the mouse on PC and the finger on mobile
 * (pointermove covers both), two breathing glows drift with scroll, and
 * three small lights orbit on CSS paths. Transform/opacity only, radial
 * gradients instead of blur filters, fully static for reduced motion.
 */
export function BackgroundGlow() {
  const reduced = useReducedMotion();
  // Phones get the same identity, statically: two viewport-sized radial
  // layers breathing on infinite scale/opacity loops (plus a spring-driven
  // pointer light) cost a full-screen composite every frame on a weak GPU.
  // On small screens the glows keep their colour and scroll drift
  // (transform only, driven by scroll) but stop breathing, and the
  // pointer light + its listener are dropped entirely.
  const [smallScreen, setSmallScreen] = useState(false);
  // SSR and the first client render are always calm (static glows, no
  // pointer light): the server cannot know the viewport or motion
  // preference, so animating in SSR markup flipped state right after
  // hydration on phones/reduced-motion (visible flash + mismatch).
  // Animation arms after mount only where it is actually wanted.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 768px)");
    const update = () => setSmallScreen(query.matches);
    update();
    setMounted(true);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const calm = !mounted || reduced || smallScreen;
  // Pause infinite decorative animations while their element is off
  // screen (evidence figures, marquees, hero scene): identity motion
  // resumes untouched when scrolled back into view.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("anim-offscreen", !e.isIntersecting)),
      { rootMargin: "80px" },
    );
    const scan = () =>
      document
        .querySelectorAll(".evidence-figure,.marquee-track,.welcome3d,.hero-detective-figure,.hdr-tape-track")
        .forEach((el) => io.observe(el));
    // Same hydration guard as the root observer: do not mutate SSR
    // classNames until the lazy route tree has hydrated.
    let idle = 0;
    let timer = 0;
    // The MutationObserver below must not scan before that first idle
    // scan either: hydration itself mutates the DOM, and observing
    // then toggles .anim-offscreen on not-yet-hydrated lazy sections
    // (service-slider evidence figures) — the same mismatch.
    let armed = false;
    const arm = () => { armed = true; scan(); };
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(arm, { timeout: 1500 });
    } else {
      timer = window.setTimeout(arm, 350);
    }
    let queued = false;
    const mo = new MutationObserver(() => {
      if (!armed || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; scan(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (idle) window.cancelIdleCallback?.(idle);
      if (timer) window.clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", reduced ? "-6%" : "34%"]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.08, 0.2, 1], [0.62, 0.5, 0.34, 0.26]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], ["0%", reduced ? "0%" : "6%", "0%"]);
  const px = useMotionValue(-400);
  const py = useMotionValue(-400);
  const lightX = useSpring(px, { stiffness: 55, damping: 18, mass: 0.6 });
  const lightY = useSpring(py, { stiffness: 55, damping: 18, mass: 0.6 });
  useEffect(() => {
    if (calm) return;
    px.set(window.innerWidth * 0.72);
    py.set(window.innerHeight * 0.28);
    const onPointer = (e: PointerEvent) => { if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return; px.set(e.clientX); py.set(e.clientY); };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [calm, px, py]);
  return (
    <motion.div aria-hidden className="tv-bg" style={{ opacity: mounted && reduced ? 0.4 : glowOpacity }}>
      <motion.div className="tv-bg-glow" style={{ y, x, ...(calm ? null : { willChange: "transform, opacity" as const }) }}
        animate={calm ? { scale: 1, opacity: 0.85 } : { scale: [1, 1.14, 1], opacity: [0.75, 1, 0.75] }}
        transition={calm ? { duration: 0 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="tv-bg-glow tv-bg-glow-b" style={{ y, ...(calm ? null : { willChange: "transform, opacity" as const }) }}
        animate={calm ? { scale: 1, opacity: 0.65 } : { scale: [1.1, 0.95, 1.1], opacity: [0.55, 0.85, 0.55] }}
        transition={calm ? { duration: 0 } : { duration: 9, repeat: Infinity, ease: "easeInOut", delay: -3 }} />
      <span className="tv-light tv-light-a" />
      <span className="tv-light tv-light-b" />
      <span className="tv-light tv-light-c" />
      <span className="tv-beam" />
      {!calm ? (
        <motion.div className="tv-pointer-light" style={{ x: lightX, y: lightY }} />
      ) : null}
    </motion.div>
  );
}
