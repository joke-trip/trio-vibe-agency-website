import type { CSSProperties, ReactNode } from "react";

// Section/text entrance: smooth rise driven by CSS scroll-driven
// animation (view timeline) where supported. Content is visible by
// default — no JS, no IntersectionObserver, or an unsupported browser
// simply shows it, so nothing can stay hidden. Reduced motion: static.
// `delay` (seconds) is wired to --reveal-offset, which shifts the
// view-timeline entry range in styles.css (a time delay has no effect
// on a scroll-driven animation, so the range offset is the real delay).
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`reveal-anim ${className}`}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-offset": `${Math.min(delay * 60, 18)}%`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`stagger-anim ${className}`}>{children}</div>;
}

export function StaggerItem({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`reveal-anim stagger-item ${className}`}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-offset": `${Math.min(delay * 60, 18)}%`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
