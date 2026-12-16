import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";

// Generated mafia/detective brand characters, professionally cut out with
// rembg (isnet/human-seg) to transparent WebP in /public/brand. Interactive: tilts toward
// mouse or finger, drifts with scroll, floats gently. Decorative by default;
// pass `label` only when the character itself carries meaning.
/** Intrinsic sizes of the /public/brand assets, so every <img> reserves
 * its real aspect ratio before load (no CLS, no distortion). */
export const BRAND_IMAGE_DIMS: Record<string, { width: number; height: number }> = {
  "https://media.triovibe.agency/site/v1/brand/briefcase-growth.svg": { width: 640, height: 461 },
  "https://media.triovibe.agency/site/v1/brand/bullet-target.svg": { width: 640, height: 773 },
  "https://media.triovibe.agency/site/v1/brand/chess-queen.svg": { width: 469, height: 1000 },
  "https://media.triovibe.agency/site/v1/brand/detective-hero.svg": { width: 640, height: 768 },
  "https://media.triovibe.agency/site/v1/brand/detective-pointing.svg": { width: 640, height: 839 },
  "https://media.triovibe.agency/site/v1/brand/detective-thinking.svg": { width: 741, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-board.svg": { width: 711, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-casefile.svg": { width: 611, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-chatbot.svg": { width: 442, height: 479 },
  "https://media.triovibe.agency/site/v1/brand/detective-gun.svg": { width: 512, height: 711 },
  "https://media.triovibe.agency/site/v1/brand/detective-phone.svg": { width: 715, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-walking.svg": { width: 524, height: 753 },
  "https://media.triovibe.agency/site/v1/brand/evidence-board.svg": { width: 620, height: 602 },
  "https://media.triovibe.agency/site/v1/brand/fingerprint-evidence.svg": { width: 480, height: 442 },
  "https://media.triovibe.agency/site/v1/brand/detective-approaching.svg": { width: 276, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-confident.svg": { width: 346, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-folder.svg": { width: 418, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-inspecting.svg": { width: 585, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-lapel.svg": { width: 274, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-leaving.svg": { width: 312, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-magnifier.svg": { width: 282, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-mobile.svg": { width: 310, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-notes.svg": { width: 497, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-presenting.svg": { width: 229, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/detective-stop.svg": { width: 274, height: 760 },
  "https://media.triovibe.agency/site/v1/brand/prop-briefcase.svg": { width: 472, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-camera.svg": { width: 590, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-envelope.svg": { width: 597, height: 433 },
  "https://media.triovibe.agency/site/v1/brand/prop-exhibit-tag.svg": { width: 779, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-fedora.svg": { width: 798, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-folder.svg": { width: 454, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-key.svg": { width: 834, height: 301 },
  "https://media.triovibe.agency/site/v1/brand/prop-magnifier.svg": { width: 571, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-map.svg": { width: 678, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-microphone.svg": { width: 256, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-stamp.svg": { width: 335, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-stopwatch.svg": { width: 323, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-telephone.svg": { width: 746, height: 480 },
  "https://media.triovibe.agency/site/v1/brand/prop-typewriter.svg": { width: 726, height: 480 },
};

export function BrandCharacter({ src, label, tag, className = "", imgClassName = "", eager = false }: {
  src: string; label?: string; tag?: string; className?: string; imgClassName?: string; eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.05 });
  const mx = useMotionValue(0); const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 16 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 16 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 10, reduced ? 0 : -10]);
  const onPointer = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); };
  return (
    <motion.div ref={ref} onPointerMove={onPointer} onPointerLeave={reset} onPointerUp={reset}
      style={{ y, perspective: 900 }} className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} select-none ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <motion.div {...(reduced ? {} : { style: { rotateX, rotateY, transformStyle: "preserve-3d" as const }, animate: inView ? { y: [0, -4, 0] } : { y: 0 } })}
        transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}>
        <img src={src} alt={label ?? "Trio Vibe brand artwork"} width={BRAND_IMAGE_DIMS[src]?.width ?? 760} height={BRAND_IMAGE_DIMS[src]?.height ?? 912} draggable={false} loading={eager ? "eager" : "lazy"} decoding="async"
          className={`pointer-events-none h-auto w-full object-contain drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)] ${imgClassName}`} />
        {tag ? (
          <span className="absolute bottom-3 start-3 -rotate-3 rounded-md border border-primary/50 bg-black/75 px-2.5 py-1 text-xs font-bold text-primary backdrop-blur-sm">
            {tag}
          </span>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
