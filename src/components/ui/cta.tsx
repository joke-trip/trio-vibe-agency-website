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
      className={`group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-full px-6 text-sm font-semibold ltr:tracking-[0.04em] will-change-transform ${secondary ? "border border-border bg-card/40 text-foreground" : "bg-primary text-primary-foreground shadow-[0_14px_34px_-14px_oklch(72.3%_0.181_48.5/0.65)]"} ${className}`}
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange-soft transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
      <span className="relative">{children}</span>
      <ArrowUpRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 rtl:-scale-x-100" />
    </motion.a>
  );
}
