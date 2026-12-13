import type { ReactNode } from "react";
import { Reveal } from "./reveal";

export function SectionShell({ id, eyebrow, title, sub, children, className = "" }: {
  id?: string; eyebrow: string; title: string; sub?: string; children: ReactNode; className?: string;
}) {
  return (
    <section id={id} className={`relative py-24 md:py-36 ${className}`}>
      <div className="container-site">
        <Reveal>
          <div className="mb-12 md:mb-20">
            <div className="mb-7 flex items-center gap-4">
              <span className="h-px w-10 bg-primary" />
              <p className="eyebrow">{eyebrow}</p>
            </div>
            <h2 className="max-w-5xl font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.035em]">{title}</h2>
            {sub ? <p className="mt-7 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">{sub}</p> : null}
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
