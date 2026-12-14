import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef } from "react";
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
  const inView = useInView(ref, { amount: 0.15 });
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-9, 9]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -7, reduced ? 0 : 7]);
  const layerY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 18, reduced ? 0 : -18]);
  const chips = ar ? ["الهوية", "المحتوى", "النمو"] : ["Identity", "Content", "Growth"];
  // Touch devices: gentle autonomous 3D drift so the scene moves on its
  // own; a finger drag overrides it via onPointer below.
  useEffect(() => {
    if (reduced || !inView || typeof window === "undefined") return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const controls = [
      animate(px, [0.5, 0.72, 0.5, 0.28, 0.5], {
        duration: 10,
        repeat: Infinity,
        ease: "easeInOut",
      }),
      animate(py, [0.5, 0.34, 0.55, 0.66, 0.5], {
        duration: 12,
        repeat: Infinity,
        ease: "easeInOut",
      }),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [reduced, inView, px, py]);
  const onPointer = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!Number.isFinite(e.clientX) || !rect.width) return;
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };
  return (
    <div
      ref={ref}
      role="img"
      aria-label={
        ar
          ? "مشهد ثلاثي الأبعاد متحرك: مرحبًا بكم في Trio Vibe"
          : "Animated 3D scene: Welcome to Trio Vibe"
      }
      data-stage={stage}
      className={`welcome3d${inView ? "" : " welcome3d-paused"}`}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          px.set(0.5);
          py.set(0.5);
        }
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
            <p className="welcome3d-kicker">WELCOME TO</p>
            <img
              src={LOGO_DATA_URI}
              alt="Trio Vibe"
              width="480"
              height="142"
              fetchPriority="high"
              decoding="sync"
              className="welcome3d-logo"
            />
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
            <span aria-hidden className="welcome3d-sheen" />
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
