import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { brandSrcSet } from "./brand-image-dims";

/**
 * Interactive mafia/detective hero scene.
 * Choreography (reviewed mobile + desktop): the figure never covers the
 * Welcome card. On phones he stands in the reserved strip below the card
 * and fires diagonally up at a target pinned on the card's lower edge;
 * on desktop he steps in from outside the card and fires horizontally at
 * a target on the card's side edge, clear of logo/tagline/chart.
 * The shot fires early in the scroll (while both figure and card are on
 * screen): recoil -> muzzle flash -> travelling tracer -> target hit ->
 * orange evidence thread that fades away. Tap/click/Enter (or mouse hover,
 * throttled) fires again with the same sequence. Transform/opacity only;
 * fully static for reduced motion. The scene mirrors in RTL so the gun
 * always aims into the card, never off-screen.
 */
export function HeroDetective({
  lang,
  progress,
  paused = false,
}: {
  lang: Lang;
  progress: MotionValue<number>;
  paused?: boolean;
}) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const still = reduced || paused;
  const [firing, setFiring] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFire = useRef(0);
  const recoilRef = useRef<HTMLSpanElement>(null);
  // Recoil pushes opposite the aim: aim is toward inline-end.
  const recoilDir = ar ? 1 : -1;

  // Gentle parallax as the hero scrolls away; the shot itself is early.
  const x = useSpring(useTransform(progress, [0, 1], still ? [0, 0] : [0, recoilDir * -10]), {
    stiffness: 90,
    damping: 20,
  });
  const y = useSpring(useTransform(progress, [0, 1], still ? [0, 0] : [0, -14]), {
    stiffness: 90,
    damping: 20,
  });
  // Recoil pivots at the gun hand, not the figure centre.
  const recoilX = useTransform(
    progress,
    [0.055, 0.075, 0.13],
    still ? [0, 0, 0] : [0, recoilDir * 7, 0],
  );
  const recoilRotate = useTransform(
    progress,
    [0.055, 0.075, 0.14],
    still ? [0, 0, 0] : [0, recoilDir * 2.2, 0],
  );
  const flashOpacity = useTransform(progress, [0.06, 0.075, 0.11], still ? [0, 0, 0] : [0, 1, 0]);
  const flashScale = useTransform(
    progress,
    [0.06, 0.08, 0.11],
    still ? [1, 1, 1] : [0.45, 1.15, 0.65],
  );
  const bulletTravel = useTransform(progress, [0.085, 0.16], still ? ["0%", "0%"] : ["0%", "355%"]);
  const bulletOpacity = useTransform(
    progress,
    [0.08, 0.095, 0.155, 0.175],
    still ? [0, 0, 0, 0] : [0, 1, 1, 0],
  );
  const threadScale = useTransform(progress, [0.09, 0.17], still ? [0, 0] : [0, 1]);
  const threadOpacity = useTransform(
    progress,
    [0.09, 0.17, 0.34, 0.5],
    still ? [0, 0, 0, 0] : [0, 0.65, 0.65, 0],
  );
  const targetScale = useTransform(
    progress,
    [0.14, 0.17, 0.24],
    still ? [1, 1, 1] : [0.82, 1.22, 1],
  );
  const targetOpacity = useTransform(
    progress,
    [0, 0.14, 0.17],
    still ? [0.9, 0.9, 0.9] : [0.45, 0.6, 1],
  );

  const fire = () => {
    if (still) return;
    const now = performance.now();
    if (now - lastFire.current < 900) return;
    lastFire.current = now;
    setFiring((n) => n + 1);
    // Interruptible recoil via WAAPI: retargets from the current pose.
    recoilRef.current?.animate(
      [
        { transform: "translateX(0) rotate(0deg)" },
        { transform: `translateX(${recoilDir * 7}px) rotate(${recoilDir * 2.2}deg)`, offset: 0.22 },
        { transform: "translateX(0) rotate(0deg)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.22,1,0.36,1)" },
    );
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFiring(0), 750);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <motion.button
      type="button"
      onClick={fire}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") fire();
      }}
      aria-label={
        ar
          ? "ملف القضية: نموّك — المحقق يصيب الهدف، اضغط ليطلق مرة أخرى"
          : "Case file: your growth — the detective hits the target, press to fire again"
      }
      style={{ x, y }}
      className={`hero-detective group absolute z-10 min-h-11 min-w-11 cursor-pointer select-none rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${paused ? " hero-detective-paused" : ""}`}
    >
      <span className="hero-detective-enter block">
        <motion.span
          ref={recoilRef}
          className="block origin-[72%_34%]"
          style={{ x: recoilX, rotate: recoilRotate }}
        >
          {/* Mirrored in RTL so the pistol aims into the welcome card. */}
          <span className="hero-detective-scene relative block rtl:-scale-x-100">
            <img
              src="https://media.triovibe.agency/site/v2/brand/detective-gun.webp"
              srcSet={brandSrcSet("https://media.triovibe.agency/site/v2/brand/detective-gun.webp")}
              sizes="(max-width: 640px) 80px, (max-width: 1023px) 176px, (max-width: 1279px) 196px, 248px"
              alt=""
              aria-hidden
              width={512}
              height={711}
              draggable={false}
              loading="eager"
              fetchPriority="low"
              decoding="async"
              className="hero-detective-figure pointer-events-none h-auto w-full drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)]"
            />
            {/* Orange evidence thread from muzzle to target (fades after the hit) */}
            <motion.span
              aria-hidden
              style={{ scaleX: threadScale, opacity: threadOpacity }}
              className="hero-detective-thread pointer-events-none absolute"
            />
            {firing > 0 ? (
              <span
                key={`t${firing}`}
                aria-hidden
                className="hero-detective-thread hero-detective-thread-tap pointer-events-none absolute"
              />
            ) : null}
            {/* Travelling tracer bullet */}
            <motion.span
              aria-hidden
              style={{ opacity: bulletOpacity }}
              className="hero-detective-bullet-track pointer-events-none absolute"
            >
              <motion.span style={{ x: bulletTravel }} className="hero-detective-bullet" />
              {firing > 0 ? (
                <span
                  key={`b${firing}`}
                  className="hero-detective-bullet hero-detective-bullet-tap"
                />
              ) : null}
            </motion.span>
            {/* Muzzle flash: scroll-driven outer, tap-fired inner */}
            <motion.span
              aria-hidden
              style={{ opacity: flashOpacity, scale: flashScale }}
              className="hero-detective-flash pointer-events-none absolute"
            >
              <span className="hero-detective-flash-star" />
            </motion.span>
            {firing > 0 ? (
              <span
                key={firing}
                aria-hidden
                className="hero-detective-flash hero-detective-flash-tap pointer-events-none absolute"
              >
                <span className="hero-detective-flash-star" />
              </span>
            ) : null}
            {/* Target pinned on the card edge, clear of its content */}
            <motion.span
              aria-hidden
              style={{ scale: targetScale, opacity: targetOpacity }}
              className="hero-detective-target pointer-events-none absolute"
            >
              <i />
              <i />
              <b />
              {firing > 0 ? <span key={`r${firing}`} className="hero-detective-impact" /> : null}
            </motion.span>
          </span>
        </motion.span>
      </span>
      <span
        aria-hidden
        className="hero-detective-label absolute bottom-1 start-1 block -rotate-2 whitespace-nowrap rounded-md border border-primary/50 bg-black/75 px-2 py-0.5 text-xs font-bold text-primary backdrop-blur-sm sm:text-xs lg:bottom-4 lg:start-5 lg:px-2.5 lg:py-1 lg:text-xs"
      >
        {ar ? "ملف القضية: نموّك" : "Case file: your growth"}
      </span>
    </motion.button>
  );
}
