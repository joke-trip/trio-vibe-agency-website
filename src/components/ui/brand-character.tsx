import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { BRAND_IMAGE_DIMS } from "./brand-image-dims";

// Generated mafia/detective brand characters, professionally cut out with
// rembg (isnet/human-seg) to transparent WebP in /public/brand. Interactive: tilts toward
// mouse or finger, drifts with scroll, floats gently. Decorative by default;
// pass `label` only when the character itself carries meaning.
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
        <img src={src} alt="" aria-hidden width={BRAND_IMAGE_DIMS[src]?.width ?? 760} height={BRAND_IMAGE_DIMS[src]?.height ?? 912} draggable={false} loading={eager ? "eager" : "lazy"} decoding="async"
          className={`pointer-events-none h-auto w-full object-contain drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)] ${imgClassName}`} />
        {tag ? (
          <span className="absolute bottom-3 start-3 max-w-[calc(100%-1.5rem)] -rotate-3 whitespace-normal break-words rounded-md border border-primary/50 bg-black/75 px-2.5 py-1 text-center text-xs font-bold leading-tight text-primary backdrop-blur-sm">
            {tag}
          </span>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
