import { ArrowUpRight, Loader2 } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";

// Unified CTA (same family as Button): primary = orange gradient + red
// evidence pin + arrow disc, secondary = black glass + orange border.
// Both share one height (52px), hover lift/glow + arrow rotation, press
// scale .97, focus-visible orange outline. Loading swaps the arrow for a
// spinner (aria-busy, click blocked); disabled is opacity .55 and inert.
// Magnetic lean toward the cursor (spring, transform only) with an orange
// sheen sweep and a red thread along the bottom edge. Mouse pointers
// only; reduced-motion safe.
export function Cta({ href, children, secondary = false, onClick, download, className = "", loading = false, disabled = false }: {
  href: string; children: ReactNode; secondary?: boolean; onClick?: () => void; download?: string; className?: string;
  loading?: boolean; disabled?: boolean;
}) {
  const external = /^https?:/.test(href);
  const inert = loading || disabled;
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 16, mass: 0.35 });
  const y = useSpring(my, { stiffness: 180, damping: 16, mass: 0.35 });
  return (
    <motion.a
      ref={ref}
      href={inert ? undefined : href}
      onClick={inert ? (e) => e.preventDefault() : onClick}
      download={inert ? undefined : download}
      target={external && !inert ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}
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
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      whileTap={reduced || inert ? {} : { scale: 0.97 }}
      className={`group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3 font-display text-[0.95rem] font-bold ltr:tracking-[0.02em] will-change-transform transition-[box-shadow,border-color,background-color,opacity] duration-500 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${inert ? "cursor-not-allowed opacity-55" : "cursor-pointer"} ${secondary ? "border border-primary/45 bg-black/55 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_36px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md hover:border-primary/85 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_28px_-8px_oklch(72.3%_0.181_48.5/0.75)]" : "border border-orange-200/50 bg-[linear-gradient(120deg,oklch(84%_0.125_64),oklch(76%_0.17_52)_55%,oklch(69%_0.185_44))] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_40px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_22px_48px_-14px_oklch(72.3%_0.181_48.5/0.95)]"} ${className}`}
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange-soft/70 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none" />
      <span aria-hidden className="cta-pin" />
      <span aria-hidden className="absolute inset-x-6 bottom-0 h-px origin-left scale-x-0 bg-[linear-gradient(90deg,oklch(55%_0.21_25),oklch(72.3%_0.181_48.5),transparent)] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none" />
      <span className="relative">{children}</span>
      <span aria-hidden className={`relative grid size-7 shrink-0 place-items-center rounded-full transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${loading ? "" : "group-hover:rotate-45"} motion-reduce:transition-none ${secondary ? "bg-primary text-primary-foreground shadow-[0_0_16px_-2px_oklch(72.3%_0.181_48.5/0.9)]" : "bg-black/85 text-primary"}`}>
        {loading
          ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
          : <ArrowUpRight data-arrow className="size-4 rtl:-scale-x-100" />}
      </span>
    </motion.a>
  );
}
