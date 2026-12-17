import { ArrowUpRight, Loader2 } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Link, useRouter } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";
import { parseInternalHref } from "@/components/ui/internal-href";

// Internal CTAs navigate client-side through TanStack Link (with intent
// preload); external/hash/download hrefs keep native anchor behaviour.
const MotionLink = motion.create(Link);

// Unified CTA (same family as .btn-*): primary = the shared brand
// gradient (--gradient-cta) + arrow disc, secondary = black glass +
// orange border. Large tier: 52px. Hover lift/glow + arrow rotation
// (mirrored in RTL), press scale .97, focus-visible orange outline.
// Loading swaps the arrow for a spinner (aria-busy, click blocked);
// disabled is opacity .55 and inert. Magnetic lean toward the cursor
// (spring, transform only) with an orange sheen sweep and an orange
// thread along the bottom edge. Mouse pointers only; reduced-motion
// safe.
export function Cta({
  href,
  children,
  secondary = false,
  onClick,
  download,
  className = "",
  loading = false,
  disabled = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  onClick?: () => void;
  download?: string;
  className?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const external = /^https?:/.test(href);
  const router = useRouter({ warn: false });
  const internal = router && !external && !download ? parseInternalHref(href) : null;
  const inert = loading || disabled;
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 16, mass: 0.35 });
  const y = useSpring(my, { stiffness: 180, damping: 16, mass: 0.35 });
  const Anchor = (internal ? MotionLink : motion.a) as typeof motion.a;
  const anchorProps: Record<string, unknown> = internal
    ? { ...internal, ...(inert ? { disabled: true } : {}) }
    : { href: inert ? undefined : href };
  return (
    <Anchor
      ref={ref}
      {...anchorProps}
      onClick={inert ? (e) => e.preventDefault() : onClick}
      download={inert ? undefined : download}
      target={external && !inert ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-busy={loading || undefined}
      aria-disabled={inert || undefined}
      data-loading={loading || undefined}
      tabIndex={inert ? -1 : undefined}
      style={reduced ? {} : { x, y }}
      onPointerMove={(e) => {
        if (reduced || inert || e.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 10);
        my.set(((e.clientY - rect.top) / rect.height - 0.5) * 6 - 2);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      whileTap={reduced || inert ? {} : { scale: 0.97 }}
      className={`group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3 font-display text-[0.95rem] font-bold ltr:tracking-[0.02em] will-change-transform transition-[border-color,background-color,opacity,box-shadow] duration-300 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${inert ? "cursor-not-allowed opacity-55" : "cursor-pointer"} ${secondary ? "border border-primary/45 bg-black/55 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_36px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md hover:border-primary/85 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_28px_-8px_oklch(72.3%_0.181_48.5/0.75)]" : "border border-[oklch(90%_0.06_70/0.55)] bg-[image:var(--gradient-cta)] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_40px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_22px_48px_-14px_oklch(72.3%_0.181_48.5/0.95)]"} ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left scale-x-0 bg-orange-soft/70 transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="absolute inset-x-6 bottom-0 h-px origin-left scale-x-0 bg-[linear-gradient(90deg,var(--brand-orange-deep),var(--primary),transparent)] transition-transform duration-[450ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none"
      />
      <span className="relative">{children}</span>
      <span
        aria-hidden
        className={`relative grid size-7 shrink-0 place-items-center rounded-full transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${loading ? "" : "group-hover:rotate-45 rtl:group-hover:-rotate-45"} motion-reduce:transition-none ${secondary ? "bg-primary text-primary-foreground shadow-[0_0_16px_-2px_oklch(72.3%_0.181_48.5/0.9)]" : "bg-black/85 text-primary"}`}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
        ) : (
          <ArrowUpRight data-arrow className="size-4 rtl:-scale-x-100" />
        )}
      </span>
    </Anchor>
  );
}
