import type { ReactNode } from "react";
import { AnimatedHeading } from "./motion-extras";

// Section heading block: eyebrow + title + lead. The title owns the
// section-heading motion alone — no Reveal wrapper around it (that was
// the double-motion defect). Eyebrow and lead are static by rule.
export function SectionShell({
  id,
  eyebrow,
  title,
  sub,
  children,
  className = "",
  level = 2,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  sub?: string;
  children: ReactNode;
  className?: string;
  level?: 1 | 2;
}) {
  return (
    <section id={id} className={`section-shell relative py-4 sm:py-8 lg:py-10 ${className}`}>
      <div className="container-site">
        <div className="mb-4 md:mb-7">
          <div className="mb-3 flex items-center gap-4 md:mb-5">
            <span aria-hidden className="eyebrow-line h-px w-10 shrink-0 bg-primary" />
            <p className="eyebrow">{eyebrow}</p>
          </div>
          <AnimatedHeading
            as={level === 1 ? "h1" : "h2"}
            text={title}
            className={`max-w-5xl ${level === 1 ? "type-display" : "type-title"}`}
          />
          {sub ? (
            <p className="type-lead mt-3 max-w-2xl text-muted-foreground md:mt-6">{sub}</p>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
