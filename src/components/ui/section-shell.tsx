import type { ReactNode } from "react";
import { Reveal } from "./reveal";
import { AnimatedHeading } from "./motion-extras";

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
        <Reveal>
          <div className="mb-4 md:mb-7">
            <div className="mb-3 flex items-center gap-4 md:mb-5">
              <span aria-hidden className="eyebrow-line h-px w-10 shrink-0 bg-primary" />
              <p className="eyebrow">{eyebrow}</p>
            </div>
            <AnimatedHeading
              as={level === 1 ? "h1" : "h2"}
              text={title}
              className={`max-w-5xl font-display font-bold leading-[1.26] rtl:leading-[1.45] ${level === 1 ? "text-[clamp(2.1rem,4.6vw,3.4rem)]" : "text-[clamp(1.75rem,4.5vw,2.75rem)]"}`}
            />
            {sub ? (
              <p className="mt-3 max-w-2xl text-base leading-8 text-muted-foreground md:mt-6 md:text-lg">
                {sub}
              </p>
            ) : null}
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
