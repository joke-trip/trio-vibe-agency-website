import { ArrowUpRight, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { parseInternalHref } from "@/components/ui/internal-href";

// Internal CTAs navigate client-side through TanStack Link (with intent
// preload); external/hash/download hrefs keep native anchor behaviour.
const MotionLink = motion.create(Link);

// Unified CTA (same family as .btn-*): primary = the shared brand
// gradient (--gradient-cta) + arrow disc, secondary = black glass +
// orange border. Large tier: 52px. Hover lift/glow + arrow rotation
// (mirrored in RTL), press scale .97, focus-visible orange outline.
// Loading swaps the arrow for a spinner (aria-busy, click blocked);
// disabled is opacity .55 and inert. One interactive response only
// (press scale + shadow, category 4); reduced-motion safe.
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
  const Anchor = (internal ? MotionLink : motion.a) as typeof motion.a;
  const anchorProps: Record<string, unknown> = internal
    ? { ...internal, ...(inert ? { disabled: true } : {}) }
    : { href: inert ? undefined : href };
  return (
    <Anchor
      {...anchorProps}
      onClick={inert ? (e) => e.preventDefault() : onClick}
      download={inert ? undefined : download}
      target={external && !inert ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-busy={loading || undefined}
      aria-disabled={inert || undefined}
      data-loading={loading || undefined}
      tabIndex={inert ? -1 : undefined}
      whileTap={reduced || inert ? {} : { scale: 0.97 }}
      className={`group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3 type-button-label ltr:tracking-[0.02em] transition-[border-color,background-color,opacity,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${inert ? "cursor-not-allowed opacity-55" : "cursor-pointer"} ${secondary ? "border border-primary/45 bg-black/55 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_36px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md hover:border-primary/85 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_28px_-8px_oklch(72.3%_0.181_48.5/0.75)]" : "border border-[oklch(90%_0.06_70/0.55)] bg-[image:var(--gradient-cta)] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_40px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_22px_48px_-14px_oklch(72.3%_0.181_48.5/0.95)]"} ${className}`}
    >
      <span className="relative">{children}</span>
      <span
        aria-hidden
        className={`relative grid size-7 shrink-0 place-items-center rounded-full ${secondary ? "bg-primary text-primary-foreground shadow-[0_0_16px_-2px_oklch(72.3%_0.181_48.5/0.9)]" : "bg-black/85 text-primary"}`}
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
