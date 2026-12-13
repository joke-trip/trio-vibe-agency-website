import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";

/**
 * Interactive mafia/detective hero scene replacing the old 12x ROAS badge.
 * The pointing detective holds a pistol; as the visitor scrolls through the
 * hero he steps in, recoils and fires — muzzle flash, tracer bullet and a
 * target that lights up on the welcome card. Tap/click (or Enter) fires
 * again. Transform/opacity only; fully static for reduced motion.
 * Mobile: compact figure tucked over the card corner. Desktop: large
 * figure stepping in from the side. The scene mirrors in RTL so the gun
 * always points into the card, never off-screen.
 */
export function HeroDetective({ lang, progress }: { lang: Lang; progress: MotionValue<number> }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [firing, setFiring] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scroll choreography: step in -> aim -> fire (flash) -> bullet -> target.
  const x = useSpring(useTransform(progress, [0, 0.45, 1], reduced ? [0, 0, 0] : [-26, 0, 14]), { stiffness: 90, damping: 18 });
  const y = useTransform(progress, [0, 1], reduced ? [0, 0] : [16, -20]);
  const rotate = useTransform(progress, [0, 0.3, 0.38, 0.5, 1], reduced ? [0, 0, 0, 0, 0] : [2.5, 0, -2.2, 0.6, -1]);
  const flashOpacity = useTransform(progress, [0.3, 0.36, 0.44], reduced ? [0, 0, 0] : [0, 1, 0]);
  const flashScale = useTransform(progress, [0.3, 0.38, 0.46], reduced ? [1, 1, 1] : [0.4, 1.25, 0.7]);
  const bulletX = useTransform(progress, [0.36, 0.62], reduced ? [0, 0] : [0, 1]);
  const bulletOpacity = useTransform(progress, [0.34, 0.4, 0.6, 0.68], reduced ? [0, 0, 0, 0] : [0, 1, 1, 0]);
  const targetScale = useTransform(progress, [0.55, 0.66, 0.8], reduced ? [1, 1, 1] : [0.7, 1.18, 1]);
  const targetOpacity = useTransform(progress, [0.2, 0.55, 0.66], reduced ? [0.85, 0.85, 0.85] : [0.25, 0.55, 1]);
  const threadScale = useTransform(progress, [0.36, 0.66], reduced ? [1, 1] : [0, 1]);

  const fire = () => {
    if (reduced) return;
    setFiring((n) => n + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFiring(0), 700);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <motion.button
      type="button"
      onClick={fire}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") fire(); }}
      aria-label={ar ? "المحقق يصيب الهدف — اضغط ليطلق مرة أخرى" : "The detective hits the target — press to fire again"}
      style={{ x, y, rotate, willChange: "transform" }}
      className="hero-detective group absolute -bottom-8 start-0 z-10 w-32 cursor-pointer select-none sm:w-40 lg:-start-24 lg:-bottom-14 lg:w-72"
    >
      {/* Mirrored in RTL so the pistol points into the welcome card. */}
      <span className="hero-detective-scene relative block rtl:-scale-x-100">
        <img
          src="/brand/detective-pointing.svg"
          alt=""
          width={640}
          height={839}
          draggable={false}
          loading="eager"
          decoding="async"
          className="pointer-events-none h-auto w-full drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)]"
        />
        {/* Pistol in the pointing hand */}
        <svg aria-hidden viewBox="0 0 120 64" className="hero-detective-gun pointer-events-none absolute">
          <path d="M6 22h78l4-6h18v10H92l-3 8H58l-4 24H34l6-24H18l-4 8H6z" fill="#0d0a07" stroke="oklch(72.3% .181 48.5/.85)" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="100" y="14" width="14" height="7" rx="2" fill="#241a10" stroke="oklch(81.2% .135 62)" strokeWidth="1.6" />
          <circle cx="52" cy="30" r="4" fill="oklch(72.3% .181 48.5)" />
        </svg>
        {/* Muzzle flash: scroll-driven outer, tap-fired inner */}
        <motion.span aria-hidden style={{ opacity: flashOpacity, scale: flashScale }} className="hero-detective-flash pointer-events-none absolute">
          <span className="hero-detective-flash-star" />
        </motion.span>
        {firing > 0 ? (
          <span key={firing} aria-hidden className="hero-detective-flash hero-detective-flash-tap pointer-events-none absolute">
            <span className="hero-detective-flash-star" />
          </span>
        ) : null}
        {/* Red evidence thread + tracer bullet toward the target */}
        <motion.span aria-hidden style={{ scaleX: threadScale }} className="hero-detective-thread pointer-events-none absolute" />
        <motion.span aria-hidden style={{ opacity: bulletOpacity }} className="hero-detective-bullet-track pointer-events-none absolute">
          <motion.span style={{ scaleX: bulletX }} className="hero-detective-bullet" />
          {firing > 0 ? <span key={`b${firing}`} className="hero-detective-bullet hero-detective-bullet-tap" /> : null}
        </motion.span>
        {/* Target pinned on the card edge */}
        <motion.span aria-hidden style={{ scale: targetScale, opacity: targetOpacity }} className="hero-detective-target pointer-events-none absolute">
          <i /><i /><b />
        </motion.span>
      </span>
      <span className="absolute bottom-2 start-2 -rotate-3 rounded-md border border-primary/50 bg-black/75 whitespace-nowrap px-2.5 py-1 text-[11px] font-bold sm:text-xs text-primary backdrop-blur-sm lg:bottom-6 lg:start-4">
        {ar ? "ملف القضية: نموّك" : "Case file: your growth"}
      </span>
    </motion.button>
  );
}
