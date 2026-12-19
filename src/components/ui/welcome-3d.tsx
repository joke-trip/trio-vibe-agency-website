import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";

/**
 * Animated 3D welcome scene replacing the static hero image: layered glass
 * card with the real TRIOVIBE logo, orbiting orange rings, floating service
 * chips and a rising growth chart. Pointer (mouse + touch drag) tilts the
 * scene, page scroll adds rotation/parallax, and it floats on its own so
 * mobile feels alive without input. Transform/opacity only; fully static
 * for reduced motion.
 */
export function Welcome3D({ lang, stage = 0 }: { lang: Lang; stage?: number }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Start alive on first paint (hero is above the fold): assuming visible
  // until the observer says otherwise avoids the frozen-then-jumps start.
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // No visible pause control (owner, 2026-12-19): the scene is static
  // under prefers-reduced-motion and its CSS animation pauses while
  // offscreen (welcome3d-paused below); touch drag tilts and springs
  // back on release, so it never fights the finger.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const rotateX = useSpring(useTransform(py, [0, 1], [4.5, -4.5]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -2, reduced ? 0 : 2]);
  const layerY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 6, reduced ? 0 : -6]);
  const sheenX = useTransform(px, [0, 1], ["-45%", "45%"]);
  const chips = ar ? ["الهوية", "المحتوى", "النمو"] : ["Identity", "Content", "Growth"];
  const pointerDown = useRef(false);
  const paused = !inView;
  const release = () => {
    pointerDown.current = false;
    // Spring back to centre — touch must never leave the hologram stuck tilted.
    animate(px, 0.5, { type: "spring", stiffness: 90, damping: 14 });
    animate(py, 0.5, { type: "spring", stiffness: 90, damping: 14 });
  };
  const onPointer = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" && !pointerDown.current) return; // never fight vertical scroll
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!Number.isFinite(e.clientX) || !rect.width) return;
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };
  return (
    <div
      ref={ref}
      data-stage={stage}
      className={`welcome3d${paused ? " welcome3d-paused" : ""}`}
      onPointerMove={onPointer}
      onPointerDown={(e) => {
        pointerDown.current = true;
        onPointer(e);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") release();
      }}
    >
      <motion.div
        className="welcome3d-scene"
        style={reduced ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="welcome3d-scroll"
          style={reduced ? {} : { rotateZ: scrollRotate, y: layerY, transformStyle: "preserve-3d" }}
        >
          <span aria-hidden className="welcome3d-floor" />
          <span aria-hidden className="welcome3d-ring welcome3d-ring-a" />
          <span aria-hidden className="welcome3d-ring welcome3d-ring-b" />
          <span aria-hidden className="welcome3d-orbit">
            <i />
          </span>
          <div className="welcome3d-card" dir="ltr">
            <p
              className={`welcome3d-kicker${ar ? " welcome3d-kicker-ar" : ""}`}
              dir={ar ? "rtl" : "ltr"}
            >
              {ar ? "أهلًا بيك في" : "WELCOME TO"}
            </p>
            <span
              className="welcome3d-logo-wrap"
              role="img"
              aria-label="Trio Vibe — you imagine, we creat"
            >
              <img
                src={LOGO_DATA_URI}
                alt=""
                aria-hidden
                width="3328"
                height="891"
                fetchPriority="high"
                decoding="sync"
                className="welcome3d-logo"
              />
            </span>
            <p className="welcome3d-tag">
              {ar
                ? "هوية · محتوى · نمو يقاس بالأرقام"
                : "Identity · Content · Growth you can measure"}
            </p>
            <span aria-hidden className="welcome3d-chart">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            {/* Sheen sits behind the card content (z-index in styles.css)
                so it never washes over the inner logo. */}
            <motion.span
              aria-hidden
              className="welcome3d-sheen"
              {...(reduced
                ? {}
                : {
                    style: { x: sheenX },
                    initial: false,
                    animate: { opacity: 0.32 },
                    transition: { duration: 0.35 },
                  })}
            />
          </div>
          {chips.map((chip, i) => (
            <span
              key={chip}
              aria-hidden
              className={`welcome3d-chip welcome3d-chip-${i}${i === stage ? " is-active" : ""}`}
            >
              {chip}
            </span>
          ))}
          <span aria-hidden className="welcome3d-dot welcome3d-dot-a" />
          <span aria-hidden className="welcome3d-dot welcome3d-dot-b" />
          <span aria-hidden className="welcome3d-dot welcome3d-dot-c" />
        </motion.div>
      </motion.div>
    </div>
  );
}
