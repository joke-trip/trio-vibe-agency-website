import type { ReactNode } from "react";
import { Reveal } from "./reveal";

export function SectionShell({ id, eyebrow, title, sub, children, className = "" }: {
  id?: string; eyebrow: string; title: string; sub?: string; children: ReactNode; className?: string;
}) {
  return (
    <section id={id} className={`relative py-14 sm:py-20 lg:py-28 ${className}`}>
      <div className="container-site">
        <Reveal>
          <div className="mb-8 md:mb-14">
            <div className="mb-5 flex items-center gap-4 md:mb-7">
              <span className="h-px w-10 shrink-0 bg-primary" />
              <p className="eyebrow">{eyebrow}</p>
            </div>
            <h2 className="max-w-5xl font-display text-[clamp(2.15rem,6vw,5rem)] leading-[1.08] rtl:leading-[1.4] ltr:tracking-[-0.035em]">{title}</h2>
            {sub ? <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground md:mt-6 md:text-base">{sub}</p> : null}
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
