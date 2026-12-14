import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";

// Magnetic CTA: the button leans toward the cursor (spring, transform only)
// with an orange sheen sweep. Mouse pointers only; reduced-motion safe.
export function Cta({ href, children, secondary = false, onClick, download, className = "" }: {
  href: string; children: ReactNode; secondary?: boolean; onClick?: () => void; download?: string; className?: string;
}) {
  const external = /^https?:/.test(href);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 16, mass: 0.35 });
  const y = useSpring(my, { stiffness: 180, damping: 16, mass: 0.35 });
  return (
    <motion.a
      ref={ref}
      href={href} onClick={onClick} download={download}
      target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}
      style={reduced ? {} : { x, y }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 10);
        my.set(((e.clientY - rect.top) / rect.height - 0.5) * 6 - 2);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      whileTap={reduced ? {} : { scale: 0.97 }}
      className={`group relative inline-flex min-h-[3.25rem] items-center justify-center gap-3 overflow-hidden rounded-full px-7 font-display text-[0.95rem] font-bold ltr:tracking-[0.02em] will-change-transform transition-[box-shadow,border-color,background-color] duration-500 ${secondary ? "border border-primary/45 bg-white/[0.04] text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_36px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md hover:border-primary/80 hover:shadow-[0_0_28px_-8px_oklch(72.3%_0.181_48.5/0.75)]" : "border border-orange-200/50 bg-[linear-gradient(120deg,oklch(81.2%_0.135_62),oklch(72.3%_0.181_48.5)_55%,oklch(64%_0.19_42))] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_40px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_22px_48px_-14px_oklch(72.3%_0.181_48.5/0.95)]"} ${className}`}
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange-soft/70 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right" />
      <span aria-hidden className="cta-pin" />
      <span className="relative">{children}</span>
      <span aria-hidden className={`relative grid size-7 shrink-0 place-items-center rounded-full transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 ${secondary ? "bg-primary text-primary-foreground shadow-[0_0_16px_-2px_oklch(72.3%_0.181_48.5/0.9)]" : "bg-black/85 text-primary"}`}>
        <ArrowUpRight className="size-4 rtl:-scale-x-100" />
      </span>
    </motion.a>
  );
}
