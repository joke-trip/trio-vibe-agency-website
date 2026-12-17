import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { BRAND_IMAGE_DIMS, brandSrcSet } from "./brand-image-dims";

type TagPlacement = "caption" | "overlay" | "responsive";
type TagAlign = "start" | "center" | "end";

// Generated mafia/detective brand characters, professionally cut out with
// rembg (isnet/human-seg) to transparent WebP in /public/brand. Interactive: tilts toward
// mouse or finger, drifts with scroll, floats gently. Decorative by default;
// pass `label` only when the character itself carries meaning.
//
// A visible tag is real copy, so it is never inside aria-hidden: with a
// tag and no label only the image stays decorative and the tag text is
// exposed to assistive tech (2026-12-17 review, P2). With a label the
// whole figure is one img role and the label must carry the meaning.
// Tag rule: a label's width is independent of the character's width. It is a
// caption in reserved flow by default, so a narrow character can never squeeze
// it into broken words or let it grow over neighbouring copy. `overlay` is
// only for large characters/short labels with a reserved gutter; `responsive`
// captions on phones and overlays once the character is wide enough.
export function BrandCharacter({
  src,
  label,
  tag,
  tagPlacement = "caption",
  tagAlign = "center",
  className = "",
  imgClassName = "",
  eager = false,
  sizes = "260px",
}: {
  src: string;
  label?: string;
  tag?: string;
  tagPlacement?: TagPlacement;
  tagAlign?: TagAlign;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  /** Rendered width for srcSet selection; pass the call site's real
   * display width (default is the largest used anywhere, 260px). */
  sizes?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.05 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), {
    stiffness: 140,
    damping: 16,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), {
    stiffness: 140,
    damping: 16,
  });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 10, reduced ? 0 : -10]);
  const onPointer = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };
  const captionAlign =
    tagAlign === "start" ? "self-start" : tagAlign === "end" ? "self-end" : "self-center";
  const overlayAlign = tagAlign === "end" ? "end-4" : "start-4";
  const tagClassName = [
    "z-10 w-max -rotate-3 whitespace-normal rounded-md border border-primary/60 bg-black/85 px-3 py-1.5 text-center text-[13px] font-bold leading-[1.45] text-primary backdrop-blur-sm [hyphens:none] [overflow-wrap:normal] [word-break:normal]",
    tagPlacement === "overlay"
      ? `absolute bottom-4 max-w-[min(12rem,calc(100vw-2rem))] ${overlayAlign}`
      : tagPlacement === "responsive"
        ? `relative mt-2 max-w-[7rem] ${captionAlign} sm:absolute sm:bottom-4 sm:start-4 sm:mt-0 sm:max-w-[min(12rem,calc(100vw-2rem))]`
        : `relative mt-2 max-w-[7rem] ${captionAlign} sm:max-w-[min(12rem,calc(100vw-2rem))]`,
  ].join(" ");
  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointer}
      onPointerLeave={reset}
      onPointerUp={reset}
      style={{ y, perspective: 900 }}
      className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} select-none ${className}`}
      {...(label ? { role: "img", "aria-label": label } : tag ? {} : { "aria-hidden": true })}
    >
      <motion.div
        className="relative flex flex-col items-center"
        {...(reduced
          ? {}
          : {
              style: { rotateX, rotateY, transformStyle: "preserve-3d" as const },
              animate: inView ? { y: [0, -4, 0] } : { y: 0 },
            })}
        transition={
          inView && !reduced
            ? { repeat: Infinity, duration: 5.5, ease: "easeInOut" }
            : { duration: 0.3, ease: "easeOut" }
        }
      >
        <img
          src={src}
          srcSet={brandSrcSet(src)}
          sizes={sizes}
          alt=""
          aria-hidden
          width={BRAND_IMAGE_DIMS[src]?.width ?? 760}
          height={BRAND_IMAGE_DIMS[src]?.height ?? 912}
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "low"}
          decoding="async"
          className={`pointer-events-none h-auto w-full object-contain drop-shadow-[0_24px_44px_rgba(0,0,0,0.65)] ${imgClassName}`}
        />
        {tag ? (
          <span data-brand-tag data-tag-placement={tagPlacement} className={tagClassName}>
            {tag}
          </span>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
