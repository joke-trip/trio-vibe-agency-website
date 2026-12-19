import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { HeroDetective } from "@/components/ui/hero-detective";
import type { MotionValue } from "motion/react";

/**
 * Animated 3D welcome scene replacing the static hero image: layered glass
 * card with the real TRIOVIBE logo and floating service chips
 * (hologram rings/floor/chart/dots removed 2026-12-19, ember bg). Pointer (mouse + touch drag) tilts the
 * scene, page scroll adds rotation/parallax, and it floats on its own so
 * mobile feels alive without input. Transform/opacity only; fully static
 * for reduced motion.
 */
export function Welcome3D({
  lang,
  stage = 0,
  progress,
  children,
  footer,
  headline,
}: {
  lang: Lang;
  stage?: number;
  progress?: MotionValue<number>;
  children?: ReactNode;
  footer?: ReactNode;
  headline?: ReactNode;
}) {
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
          <div className="welcome3d-card welcome3d-paper" dir="ltr">
            {/* Premium editorial front page inside the transparent glass
                card (owner 2026-12-19): same card shape/tilt/float,
                masthead logo, gang-identity headline, trio merged in
                the photo area, cigar smoke crossing the card edge. */}
            <div className="paper-meta" dir={ar ? "rtl" : "ltr"}>
              <span className="paper-meta-side">{ar ? "العدد ٠١" : "ISSUE Nº 01"}</span>
              <span className="paper-meta-center">
                {ar ? "مصر · السعودية · الإمارات" : "EGYPT · SAUDI · UAE"}
              </span>
              <span className="paper-meta-side paper-meta-edition">
                {ar ? "طبعة العصابة" : "THE GANG EDITION"}
              </span>
            </div>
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
            <div className="paper-rule" aria-hidden />
            {/* Newspaper index tabs (owner 2026-12-19): identity /
                content / growth live inside the front page as an
                index strip, consistent desktop and mobile — the old
                floating edge chips are gone. */}
            <div className="paper-index" dir={ar ? "rtl" : "ltr"} aria-hidden>
              {chips.map((chip, i) => (
                <span
                  key={chip}
                  className={`paper-index-tab${i === stage ? " is-active" : ""}`}
                >
                  <bdi dir="ltr" className="paper-index-num">
                    {`0${i + 1}`}
                  </bdi>
                  {chip}
                </span>
              ))}
            </div>
            <div className="paper-grid" dir={ar ? "rtl" : "ltr"}>
              <div className="paper-lede">
                <p className="paper-kicker" dir={ar ? "rtl" : "ltr"}>
                  {ar ? "أهلًا بيك في العصابة" : "WELCOME TO THE GANG"}
                </p>
                {headline}
              </div>
              <div className="paper-photo">
                <span className="paper-columns paper-columns-start" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                {progress ? <HeroDetective lang={lang} progress={progress} /> : null}
                <span className="paper-wanted" aria-hidden>
                  <span className="paper-wanted-top">{ar ? "ملف العصابة" : "GANG FILE"}</span>
                  <span className="paper-wanted-word">WANTED</span>
                  <span className="paper-wanted-sub">
                    {ar ? "مطلوبون للنمو" : "WANTED FOR GROWTH"}
                  </span>
                </span>
                <span className="paper-columns paper-columns-end" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="paper-story">{children}</div>
            </div>
            {footer}
            <div className="paper-folio" dir={ar ? "rtl" : "ltr"}>
              <span className="paper-caption">
                {ar
                  ? "العصابة في مقرّها — بعد منتصف الليل"
                  : "The gang at headquarters — after midnight"}
              </span>
              <span className="paper-barcode" aria-hidden>
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="paper-folio-site" dir="ltr">
                triovibe.agency
              </span>
            </div>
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
        </motion.div>
      </motion.div>
    </div>
  );
}
