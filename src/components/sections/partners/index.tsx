import { useState } from "react";
import type { Lang } from "@/lib/content.types";
import { BRAND_GROUPS } from "@/lib/brand-groups";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Reveal } from "@/components/ui/reveal";

// Moving partners slider: every company from the work archive with its
// transparent, colour-unified logo, linking to that company's section on
// its sector page. Pauses on hover, touch and keyboard focus; the marquee
// animation is disabled under prefers-reduced-motion (see styles.css),
// where the row stays manually scrollable.
export function Partners({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [touchPaused, setTouchPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const brands = BRAND_GROUPS;
  return (
    <section id="partners" aria-label={ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"} className="relative overflow-hidden py-6 sm:py-10">
      <div className="container-site">
        <Reveal>
          <p className="eyebrow">{ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"}</p>
          <h2 className="mt-3 font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
            {ar ? "أعمال هذه العلامات موجودة في الأرشيف حسب القطاع." : "Work for these brands is in the archive, grouped by sector."}
          </h2>
        </Reveal>
      </div>
      <div
        className="marquee-viewport partners-viewport relative mt-6 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onTouchStart={() => setTouchPaused(true)}
        onTouchEnd={() => setTouchPaused(false)}
        onTouchCancel={() => setTouchPaused(false)}
      >
        <div className={`marquee-track flex items-center gap-10 px-5 sm:gap-14 ${touchPaused || hoverPaused ? "is-paused" : ""}`} style={{ animationDuration: "70s" }}>
          {[...brands, ...brands].map((brand, index) => {
            const duplicate = index >= brands.length;
            const name = ar ? brand.name_ar : brand.name_en;
            return (
              <a
                key={`${brand.slug}-${index}`}
                href={`/${lang}/work/${brand.sectorSlug}#brand-${brand.slug}`}
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
                aria-label={ar ? `أعمال ${name}` : `${name} work`}
                className="group flex w-36 shrink-0 flex-col items-center gap-2 rounded-2xl px-3 py-3 transition-colors hover:bg-card/60 focus-visible:bg-card/60 sm:w-44"
              >
                <BrandLogo brand={brand} lang={lang} />
                <span className="max-w-full truncate text-center text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">{name}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
