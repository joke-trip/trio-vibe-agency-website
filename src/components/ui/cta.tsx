import { ArrowUpRight, Loader2 } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Link, useRouter } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";
import { parseInternalHref } from "@/components/ui/internal-href";

// Internal CTAs navigate client-side through TanStack Link (with intent
// preload); external/hash/download hrefs keep native anchor behaviour.
const MotionLink = motion.create(Link);

// Unified CTA (same family as Button): primary = orange gradient with
// a gold foil hairline, secondary = black leather + gold hairline
// border; the arrow sits in an orange wax-seal disc. Both share one
// height (52px) and pill shape, hover lift/ember glow + arrow
// rotation, press scale .97, focus-visible orange outline. Loading
// swaps the arrow for a spinner (aria-busy, click blocked); disabled
// is opacity .55 and inert. Magnetic lean toward the cursor (spring,
// transform only) with an orange sheen sweep. Mouse pointers only;
// reduced-motion safe.
export function Cta({ href, children, secondary = false, onClick, download, className = "", loading = false, disabled = false }: {
  href: string; children: ReactNode; secondary?: boolean; onClick?: () => void; download?: string; className?: string;
  loading?: boolean; disabled?: boolean;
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
      className={`group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3 font-display text-[0.95rem] font-bold ltr:tracking-[0.02em] will-change-transform transition-[border-color,background-color,opacity] duration-500 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${inert ? "cursor-not-allowed opacity-55" : "cursor-pointer"} ${secondary ? "border border-[oklch(81.2%_0.135_62/0.42)] bg-[linear-gradient(160deg,oklch(20%_0.02_48/0.72),oklch(11%_0.01_45/0.82))] text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_0_0_1px_rgb(0_0_0/0.35),0_16px_36px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md hover:border-[oklch(81.2%_0.135_62)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_28px_-8px_oklch(72.3%_0.181_48.5/0.75)]" : "border border-orange-200/50 bg-[linear-gradient(120deg,oklch(80%_0.14_60),oklch(72.3%_0.181_48.5)_55%,oklch(62%_0.18_42))] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_0_0_1px_oklch(92%_0.09_78/0.22),0_18px_40px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_oklch(92%_0.09_78/0.3),0_22px_48px_-14px_oklch(72.3%_0.181_48.5/0.95)]"} ${className}`}
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-orange-soft/70 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none" />
      <span className="relative">{children}</span>
      <span aria-hidden className={`relative grid size-7 shrink-0 place-items-center rounded-[48%_52%_55%_45%/52%_48%_52%_48%] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${loading ? "" : "group-hover:rotate-45"} motion-reduce:transition-none ${secondary ? "bg-[radial-gradient(120%_130%_at_38%_28%,oklch(70%_0.175_47),oklch(56%_0.175_40)_55%,oklch(42%_0.14_36))] text-[oklch(96%_0.02_70)] shadow-[inset_0_0_0_2px_rgb(0_0_0/0.22),inset_0_0_0_4px_oklch(92%_0.09_78/0.28),0_0_16px_-2px_oklch(72.3%_0.181_48.5/0.9)]" : "bg-black/85 text-[oklch(81.2%_0.135_62)] shadow-[inset_0_0_0_1px_oklch(81.2%_0.135_62/0.42)]"}`}>
        {loading
          ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
          : <ArrowUpRight data-arrow className="size-4 rtl:-scale-x-100" />}
      </span>
    </Anchor>
  );
}
